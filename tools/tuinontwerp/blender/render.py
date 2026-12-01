# Rendert een model uit de tuinontwerptool. Gebruik: [MOTOR=eevee] blender -b -P render.py -- model.glb info.json uit.png [breedte] [samples] [x z = 360-panorama, alleen met Cycles]
import bpy, sys, json, math, time
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
glb, infoPad, uit = a[0], a[1], a[2]
breedte = int(a[3]) if len(a) > 3 else 1600
samples = int(a[4]) if len(a) > 4 else 96
info = json.load(open(infoPad, encoding='utf-8'))
t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
sc = bpy.context.scene
b3 = lambda v: Vector((v[0], -v[2], v[1]))  # three.js (y omhoog) -> Blender (z omhoog)

# camera zoals in de tool
cam = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
sc.collection.objects.link(cam); sc.camera = cam
c = info['camera']; cam.location = b3(c['pos'])
cam.rotation_euler = (b3(c['doel']) - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(c['fov']); cam.data.clip_end = 2000
sc.render.resolution_x = breedte; sc.render.resolution_y = round(breedte / c['aspect']); sc.render.resolution_percentage = 100

# zon en lucht
zr = b3(info['zon']['richting']).normalized()
zon = bpy.data.objects.new('zon', bpy.data.lights.new('zon', 'SUN'))
sc.collection.objects.link(zon)
zon.rotation_euler = (-zr).to_track_quat('-Z', 'Y').to_euler()
zon.data.energy = 6.5 if info['zon']['boven'] else 0.3; zon.data.angle = math.radians(0.8)
zon.data.color = (1.0, 0.96, 0.9)
w = bpy.data.worlds.new('lucht'); sc.world = w; w.use_nodes = True
nt = w.node_tree; nt.nodes.clear()
sky = nt.nodes.new('ShaderNodeTexSky'); bg = nt.nodes.new('ShaderNodeBackground'); out = nt.nodes.new('ShaderNodeOutputWorld')
typen = [i.identifier for i in sky.bl_rna.properties['sky_type'].enum_items]
for t in ('MULTIPLE_SCATTERING', 'NISHITA', 'SINGLE_SCATTERING', 'HOSEK_WILKIE'):
    if t in typen: sky.sky_type = t; break
hoogte = math.asin(max(-1, min(1, zr.z)))
try:
    sky.sun_elevation = hoogte; sky.sun_rotation = math.atan2(zr.x, zr.y) if False else (math.atan2(-zr.x, zr.y) + math.pi)
    sky.sun_disc = False; sky.altitude = 10
except Exception as e: print('lucht', e)
try: sky.sun_direction = zr
except Exception: pass
nt.links.new(sky.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], out.inputs[0])
bg.inputs[1].default_value = 0.22  # de lucht geeft omgevingslicht; de zon doet de rest

# grond rondom (in de tool zit die niet in het model)
m = info['midden']
bpy.ops.mesh.primitive_plane_add(size=400, location=(m[0], -m[2], -0.03))
gm = bpy.data.materials.new('grond'); gm.use_nodes = True
p = gm.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (0.36, 0.35, 0.32, 1); p.inputs['Roughness'].default_value = 0.95
bpy.context.object.data.materials.append(gm)

# materialen: blad iets doorschijnend, niets spiegelt onnatuurlijk
for mat in bpy.data.materials:
    if not mat.use_nodes: continue
    for n in mat.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED':
            if n.inputs['Roughness'].default_value < 0.3 and not n.inputs['Roughness'].is_linked: pass
            if n.inputs['Alpha'].is_linked or 'blad' in mat.name.lower():
                n.inputs['Transmission Weight'].default_value = 0.0
                try: n.inputs['Subsurface Weight'].default_value = 0.08
                except Exception: pass

# render-instellingen: MOTOR=eevee (snel, videochip) of cycles (standaard: snel ingesteld, SNEL=0 voor de oude, zware instelling)
import os
motor = os.environ.get('MOTOR', 'cycles').lower()
if motor == 'eevee':
    eng = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
    sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in eng else 'BLENDER_EEVEE'
    ee = sc.eevee
    for k, v in (('taa_render_samples', samples), ('use_raytracing', True), ('use_shadows', True), ('shadow_ray_count', 2), ('shadow_step_count', 8), ('use_gtao', True), ('gtao_distance', 1.5), ('fast_gi_method', 'GLOBAL_ILLUMINATION'), ('use_fast_gi', True)):
        try: setattr(ee, k, v)
        except Exception as e: print('eevee', k, e)
    try: ee.ray_tracing_options.resolution_scale = '2'
    except Exception: pass
    zon.data.angle = math.radians(1.2)
else:
    sc.render.engine = 'CYCLES'; cy = sc.cycles
    cy.device = 'CPU'; cy.use_denoising = True
    try: cy.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    if os.environ.get('SNEL', '1') == '1':
        cy.samples = min(samples, 48); cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.05
        cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transmission_bounces = 2; cy.transparent_max_bounces = 6
        cy.caustics_reflective = False; cy.caustics_refractive = False
        try: cy.use_light_tree = True
        except Exception: pass
    else:
        cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02
        cy.max_bounces = 6; cy.transparent_max_bounces = 16
print('motor', sc.render.engine)
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
sc.view_settings.exposure = 0.0
PANO = len(a) > 6
if PANO:
    cam.location = b3([float(a[5]), 1.6, float(a[6])]); cam.rotation_euler = (math.radians(90), 0, 0)
    cam.data.type = 'PANO'
    try: cam.data.panorama_type = 'EQUIRECTANGULAR'
    except Exception: cam.data.cycles.panorama_type = 'EQUIRECTANGULAR'
    sc.render.resolution_y = breedte // 2
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = uit
print('voorbereid in %.1fs, lucht %s, %dx%d' % (time.time() - t0, sky.sky_type, sc.render.resolution_x, sc.render.resolution_y))
bpy.ops.render.render(write_still=True)
print('KLAAR in %.0fs -> %s' % (time.time() - t0, uit))
