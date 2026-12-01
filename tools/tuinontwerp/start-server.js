// Start de tuinontwerptool op http://localhost:8766 (stoppen: Ctrl+C).
// Toont de tool uit deze map en projecten uit C:\Mainframe\output (alleen lezen).
// Openen met project: http://localhost:8766/tuinontwerp.html?project=/output/<project>/<project>.tuin.json
// Tekstvenster met Claude: werkt alleen als de omgevingsvariabele ANTHROPIC_API_KEY op dit proces staat. De sleutel gaat nooit naar de browser.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { heeftSleutel, tekstBeurt, modelNaam } from './tekst-ai.mjs';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT = path.resolve(HIER, '..', '..', 'output');
const POORT = +process.env.TUINONTWERP_POORT || 8766;
const BOMEN_UTRECHT = 'https://dservices-eu1.arcgis.com/SMnoOtmU2UWf0vRp/arcgis/services/bomenkaart_2026/WFSServer';
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };

// alleen de tool zelf mag de betaalde API gebruiken, niet een willekeurige website die je toevallig open hebt
function eigenPagina(req) {
  const host = req.headers.host || '', herkomst = req.headers.origin;
  const goed = n => n === `localhost:${POORT}` || n === `127.0.0.1:${POORT}`;
  if (!goed(host)) return false;
  if (!herkomst) return false;
  try { return goed(new URL(herkomst).host); } catch { return false; }
}
function json(res, code, data) { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); }
function lees(req, max) {
  return new Promise((ok, fout) => {
    let t = '', n = 0;
    req.on('data', d => { n += d.length; if (n > max) { fout(Object.assign(new Error('Verzoek te groot'), { status: 413 })); req.destroy(); } else t += d; });
    req.on('end', () => ok(t)); req.on('error', fout);
  });
}
const NETTE_FOUT = { 401: 'De API-sleutel wordt geweigerd. Controleer de sleutel.', 403: 'Deze sleutel heeft geen toegang tot dit model.', 429: 'Te veel verzoeken of tegoed op. Wacht even of controleer het tegoed.', 529: 'De Claude-API is overbelast. Probeer het zo opnieuw.' };

http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/log') { // meldingen uit de browser (alleen bij ?log=1), voor het testen
    let tekst = ''; req.on('data', d => tekst += d); req.on('end', () => { console.log('[browser]', tekst.slice(0, 2000)); res.end(); }); return;
  }
  if (req.url.startsWith('/api/bomen?')) { // bomenkaart gemeente Utrecht (open data); die dienst staat ophalen vanuit de browser niet toe, daarom via hier
    const bbox = new URL(req.url, 'http://x').searchParams.get('bbox') || '';
    if (!/^\d{5,6}(\.\d+)?(,\d{5,6}(\.\d+)?){3}$/.test(bbox)) return json(res, 400, { fout: 'Ongeldige bbox' });
    try {
      const bomen = [];
      for (const laag of ['Park_en_Straatbomen', 'bomen_in_bosplantsoen']) {
        const url = `${BOMEN_UTRECHT}?service=wfs&version=2.0.0&request=GetFeature&typeNames=bomenkaart_2026:${laag}&outputFormat=GEOJSON&srsName=EPSG:28992&count=5000&bbox=${bbox},EPSG:28992`;
        let a = null;
        for (let poging = 0; poging < 2 && !a?.ok; poging++) a = await fetch(url, { signal: AbortSignal.timeout(30000) }).catch(() => null); // dienst hapert soms: één keer opnieuw
        if (!a?.ok) continue;
        for (const f of (await a.json()).features || []) if (f.geometry?.coordinates) bomen.push({ xy: f.geometry.coordinates, wet: f.properties?.Wetenschap, nl: f.properties?.Nederlands, plantjaar: f.properties?.plantjaar });
      }
      return json(res, 200, { bron: bomen.length ? 'Bomen: gemeente Utrecht (open data)' : '', bomen });
    } catch (e) { return json(res, 502, { fout: 'Bomenkaart niet bereikbaar: ' + e.message }); }
  }
  if (req.url === '/api/status') return json(res, 200, { sleutel: heeftSleutel(), model: modelNaam() }); // alleen of er een sleutel is, nooit de sleutel zelf
  if (req.url === '/api/tekst') {
    if (req.method !== 'POST' || !eigenPagina(req) || !/application\/json/.test(req.headers['content-type'] || '')) return json(res, 403, { fout: 'Niet toegestaan' });
    try {
      const v = JSON.parse(await lees(req, 4e6));
      if (!Array.isArray(v.messages) || !v.messages.length) return json(res, 400, { fout: 'Geen opdracht ontvangen' });
      return json(res, 200, await tekstBeurt(v));
    } catch (e) {
      console.error('[tekst-ai]', e?.status || '', e?.message);
      const code = e?.status && e.status < 600 ? e.status : 500;
      return json(res, code, { fout: NETTE_FOUT[code] || (code === 503 ? 'Geen API-sleutel ingesteld.' : 'De Claude-API gaf een fout: ' + String(e?.message || e).slice(0, 200)) });
    }
  }
  const naam = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'tuinontwerp.html';
  const [basis, deel] = naam.startsWith('output/') ? [OUTPUT, naam.slice(7)] : [HIER, naam];
  const bestand = path.resolve(basis, deel);
  if (!bestand.startsWith(basis + path.sep) || bestand.includes(`${path.sep}node_modules${path.sep}`) || /(^|[\\/])\.env/i.test(bestand)) { res.writeHead(403); return res.end(); }
  fs.readFile(bestand, (fout, inhoud) => {
    if (fout) { res.writeHead(404); return res.end('Niet gevonden'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(bestand)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(inhoud);
  });
}).on('error', e => {
  if (e.code === 'EADDRINUSE') { console.log(`Tuinontwerp draait al op poort ${POORT}.`); process.exit(0); }
  throw e;
}).listen(POORT, '127.0.0.1', () => console.log(`Tuinontwerp: http://localhost:${POORT}/tuinontwerp.html (Claude-sleutel: ${heeftSleutel() ? 'ja' : 'nee'})`));
