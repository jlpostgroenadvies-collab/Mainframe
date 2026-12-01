import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Botanische maten en seizoenen komen uit de plantenlijst. Dit zijn modelparameters.
const profielen = {
  spiraea_x_arguta: { takken: 14, boog: 0.53, blad: [0.048, 0.014], bloem: 0.048, kleur: '#fff9ed', langsTak: true },
  spiraea_japonica_anthony_waterer: { takken: 21, boog: 0.12, blad: [0.07, 0.024], bloem: 0.115, kleur: '#ba316c' },
  spiraea_japonica_little_princess: { takken: 34, boog: 0.23, blad: [0.038, 0.022], bloem: 0.075, kleur: '#e496b5' },
};

export const spiraeaProfiel = id => Object.hasOwn(profielen, id) ? profielen[id] : undefined;

export function maakSpiraea(profiel, willekeurig, detail) {
  const takken = [], bladeren = [], bloemen = [];
  const takMat = new THREE.MeshStandardMaterial({ color: '#67533b', roughness: 0.94 });
  const blad = new THREE.BufferGeometry();
  const [lengte, breedte] = profiel.blad;
  blad.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0, -breedte / 2, lengte * 0.45, 0, 0, lengte, 0,
    breedte / 2, lengte * 0.45, 0, 0, lengte * 0.45, breedte * 0.18,
  ], 3));
  blad.setIndex([0, 4, 1, 1, 4, 2, 2, 4, 3, 3, 4, 0]);
  blad.computeVertexNormals();
  const petalen = new THREE.BufferGeometry();
  const bloemPosities = [0, 0.17, 0], bloemIndices = [];
  for (let i = 0; i < 5; i++) {
    const hoek = i * Math.PI * 2 / 5, basis = bloemPosities.length / 3;
    for (const [straal, afwijking, hoogte] of [[0.66, -0.5, 0], [1, 0, 0.12], [0.66, 0.5, 0]]) {
      bloemPosities.push(Math.cos(hoek + afwijking) * straal, hoogte, Math.sin(hoek + afwijking) * straal);
    }
    bloemIndices.push(0, basis + 1, basis, 0, basis + 2, basis + 1);
  }
  petalen.setAttribute('position', new THREE.Float32BufferAttribute(bloemPosities, 3));
  petalen.setIndex(bloemIndices);
  petalen.computeVertexNormals();
  const voegBloemenToe = (punt, breedte) => {
    const aantal = detail ? 19 : 9;
    for (let i = 0; i < aantal; i++) {
      const hoek = i * 2.4, straal = breedte * Math.sqrt(i / aantal);
      const maat = breedte * (0.13 + willekeurig() * 0.09);
      bloemen.push(petalen.clone().scale(maat, maat, maat).rotateY(hoek).translate(
        punt.x + Math.cos(hoek) * straal, punt.y + (1 - straal / breedte) * breedte * 0.25,
        punt.z + Math.sin(hoek) * straal,
      ));
    }
  };
  const gestel = Array.from({ length: profiel.takken }, (_, i) => ({
    hoek: i * 2.39996 + willekeurig() * 0.3,
    spreiding: 0.15 + 0.33 * Math.sqrt((i + 1) / profiel.takken),
    hoogte: 0.52 + willekeurig() * 0.32,
  }));
  for (const { hoek, spreiding, hoogte } of gestel) {
    const punt = t => new THREE.Vector3(
      Math.cos(hoek) * spreiding * t ** 1.65,
      hoogte * t + profiel.boog * Math.sin(Math.PI * t),
      Math.sin(hoek) * spreiding * t ** 1.65,
    );
    const curve = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(punt));
    const segmenten = detail ? 10 : 7, zijden = 4;
    const hoofdtak = new THREE.TubeGeometry(curve, segmenten, 0.003, zijden, false);
    const pos = hoofdtak.attributes.position;
    const vertex = new THREE.Vector3();
    for (let ring = 0; ring <= segmenten; ring++) {
      const t = ring / segmenten, hart = curve.getPointAt(t);
      for (let zijde = 0; zijde <= zijden; zijde++) {
        const index = ring * (zijden + 1) + zijde;
        vertex.fromBufferAttribute(pos, index).lerp(hart, t * 0.86);
        pos.setXYZ(index, vertex.x, vertex.y, vertex.z);
      }
    }
    takken.push(hoofdtak);
    const knopen = detail ? 22 : 14;
    for (let k = 1; k <= knopen; k++) {
      const t = 0.28 + 0.70 * k / knopen, p = punt(t);
      const zij = hoek + (k % 2 ? 1 : -1) * (0.65 + willekeurig());
      const uiteinde = p.clone().add(new THREE.Vector3(Math.cos(zij) * 0.05, 0.024, Math.sin(zij) * 0.05));
      takken.push(new THREE.TubeGeometry(new THREE.LineCurve3(p, uiteinde), 1, 0.0007, 3, false));
      bladeren.push(blad.clone().rotateX(0.82 + willekeurig() * 0.8).rotateY(zij).translate(p.x, p.y, p.z));
      for (let j = 0; j < 3; j++) {
        const voet = p.clone().lerp(uiteinde, 0.45 + j * 0.27);
        bladeren.push(blad.clone().rotateX(0.65 + willekeurig() * 1.2).rotateY(zij + j * 1.85).translate(...voet.toArray()));
      }
      if (profiel.langsTak && t > 0.52 && k % 2 === 0) voegBloemenToe(uiteinde, profiel.bloem * 0.53);
    }
    if (!profiel.langsTak) voegBloemenToe(punt(1), profiel.bloem * 0.5);
  }
  const voegSamen = delen => {
    const resultaat = mergeGeometries(delen);
    delen.forEach(deel => deel.dispose());
    return resultaat;
  };
  blad.dispose();
  petalen.dispose();
  const takGeo = voegSamen(takken), bladGeo = voegSamen(bladeren), bloemGeo = voegSamen(bloemen);
  bladGeo.computeBoundingBox();
  const omtrek = bladGeo.boundingBox;
  const maat = omtrek.getSize(new THREE.Vector3()), midden = omtrek.getCenter(new THREE.Vector3());
  const schaal = 1 / Math.max(maat.x, maat.z);
  for (const geo of [takGeo, bladGeo, bloemGeo]) geo.translate(-midden.x, 0, -midden.z).scale(schaal, 1 / omtrek.max.y, schaal);
  return { takGeo, bladGeo, bloemGeo, takMat, bloemkleur: profiel.kleur };
}
