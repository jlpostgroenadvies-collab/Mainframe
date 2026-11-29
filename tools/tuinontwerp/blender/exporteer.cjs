// Proef (29-11-2026): haalt model + camera/zon uit de tool via headless Edge (server moet draaien). Gebruik: node exporteer.cjs /output/<project>/<project>.tuin.json <uitmap>
// Daarna: blender -b -P render.py -- <uitmap>/model.glb <uitmap>/info.json uit.png [breedte] [samples] [x z  = 360-panorama op ooghoogte]
const puppeteer = require('../node_modules/puppeteer-core');
const fs = require('fs'), path = require('path');
const [projectUrl, uit, extra = ''] = process.argv.slice(2);
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1600,1000'] });
  const p = await b.newPage(); await p.setViewport({ width: 1600, height: 1000 });
  p.on("pageerror", e => console.log("[fout]", e.message)); p.on("console", m => { if (m.type() === "error") console.log("[console]", m.text()); }); p.on("requestfailed", r => console.log("[mislukt]", r.url().slice(0,120), r.failure()?.errorText));
  await p.goto(`http://localhost:8766/tuinontwerp.html?project=${projectUrl}&weergave=drie${extra}`, { waitUntil: 'networkidle0', timeout: 120000 });
  await new Promise(r => setTimeout(r, 8000));
  const r = await p.evaluate(async () => {
    const { glb, info } = await window.__tuin.drie.blenderPakket();
    const u = new Uint8Array(glb); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return { b64: btoa(s), info };
  });
  fs.mkdirSync(uit, { recursive: true });
  fs.writeFileSync(path.join(uit, 'model.glb'), Buffer.from(r.b64, 'base64'));
  fs.writeFileSync(path.join(uit, 'info.json'), JSON.stringify(r.info, null, 1));
  await p.screenshot({ path: path.join(uit, 'tool.png') });
  console.log('glb', (r.b64.length * 0.75 / 1e6).toFixed(1), 'MB'); console.log(JSON.stringify(r.info));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
