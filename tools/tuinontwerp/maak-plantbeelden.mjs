// Maakt de lijst "Plantbeelden 3D" (.xlsx in huisstijl) uit plantenlijst.json: per soort hoe de plant er in 3D uitziet.
// Gebruik:  node maak-plantbeelden.mjs ["<uitvoer.xlsx>"]
// Standaard: OneDrive › J.L. Post Groenadvies › 01 Projecten › tuinontwerp. De bron-Excel in 09 bibliotheek wordt niet aangepast.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ExcelJS from 'exceljs';
import { generator } from './plantbeeld.mjs';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const UIT = process.argv[2] || path.join(process.env.OneDrive || '', 'J.L. Post Groenadvies', '01 Projecten', 'tuinontwerp', 'Plantbeelden 3D.xlsx');
const P = JSON.parse(fs.readFileSync(path.join(HIER, 'plantenlijst.json'), 'utf8'));

const VORMEN = { natuurlijk: 'natuurlijk', ovaal: 'ovale kroon', rond: 'ronde kroon', bol: 'bolvorm', breed: 'brede kroon', zuil: 'zuil', kegel: 'kegel', smalle_kegel: 'smalle kegel', vaas: 'vaasvorm', treur: 'treurvorm', gelaagd: 'gelaagd', onregelmatig: 'onregelmatig', meerstammig: 'meerstammig', opgaand: 'opgaand', overhangend: 'overhangend', kruipend: 'kruipend / bodembedekker', pol: 'pol / horst', rozet: 'bladrozet', zwaard: 'zwaardbladig (waaier)', aar: 'opgaand met aren', gras_pol: 'siergras: pol', gras_opgaand: 'siergras: rechtopstaande pol', gras_overhangend: 'siergras: overhangende pol', gras_zode: 'siergras: zodevormend (uitlopers)', varen_trechter: 'varen: trechter', varen_kruipend: 'varen: kruipend' };
const CATEGORIE = { boom: 'Boom', heester: 'Heester', vaste: 'Vaste plant', gras: 'Siergras / varen' };
const INSTELLING = { zuil: 'takken steil (max. 32°), silhouet zuil', smalle_kegel: 'takken steil, silhouet smalle kegel', kegel: 'silhouet kegel', vaas: 'takken steil vanaf voet, silhouet vaas', treur: 'buitenkant kroon buigt sterk naar beneden', overhangend: 'buitenkant buigt naar beneden', gelaagd: 'takken in etages', meerstammig: 'vertakt vanaf de voet', bol: 'silhouet bol', breed: 'silhouet breed en laag', opgaand: 'silhouet opgaand', kruipend: 'laag en breed' };
const BRON = { lijst: 'plantenlijst', naam: 'cultivarnaam', aanname: 'AANNAME' };
const seizoenen = s => {
  const i = s.info || {}, blad = String(i['Bladkleur'] || ''), wg = String(s.wintergroen || 'nee').toLowerCase();
  const lente = blad.includes('→') ? blad.split('→')[0].trim() : /uitlopend/.test(blad) ? blad : blad;
  const zomer = blad.includes('→') ? blad.split('→').pop().trim() : blad;
  const herfst = i['Herfstkleur'] || (wg.startsWith('ja') ? 'groen blijft' : 'geen kleur in de lijst');
  const extra = i['Winteraspect'] || i['Vruchten / winteraspect'] || '';
  const winter = wg.startsWith('ja') ? 'groenblijvend' : wg.startsWith('half') ? 'halfgroenblijvend' : /^gras/.test(s.beeld.vorm) ? `strokleurig blijft staan (aanname)${extra ? '; ' + extra : ''}` : `kaal${extra ? '; ' + extra : ''}`;
  return [lente, zomer, herfst, winter];
};
const bloei = s => { const i = s.info || {}, k = i['Bloeikleur'] || i['Pluim-/bloeikleur']; return k ? `${k}${i['Bloeiperiode'] ? ' (' + i['Bloeiperiode'] + ')' : ''}` : ''; };

const wb = new ExcelJS.Workbook(); wb.creator = 'J.L. Post Groenadvies';
const KOP = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4A8F22' } }, RIJ = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF7E8' } };
function tabel(naam, kolommen, rijen) {
  const ws = wb.addWorksheet(naam, { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = kolommen.map(([header, width]) => ({ header, width }));
  ws.getRow(1).eachCell(c => { c.fill = KOP; c.font = { name: 'Calibri', bold: true, color: { argb: 'FFFFFFFF' }, size: 10 }; c.alignment = { vertical: 'middle', wrapText: true }; });
  ws.getRow(1).height = 32;
  rijen.forEach((r, i) => { const rij = ws.addRow(r); rij.eachCell({ includeEmpty: true }, (c, n) => { if (n <= kolommen.length) { c.font = { name: 'Calibri', size: 10, color: { argb: 'FF222222' } }; c.alignment = { vertical: 'top', wrapText: true }; if (i % 2) c.fill = RIJ; } }); });
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: kolommen.length } };
  ws.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 8 };
  return ws;
}
const kolommen = [['Wetenschappelijke naam', 30], ['Nederlandse naam', 22], ['Categorie', 12], ['Vorm in 3D (habitus)', 22], ['Bron vorm', 12], ['Eindhoogte (m)', 8], ['Eindbreedte (m)', 8], ['Bladtype', 11], ['Bron bladtype', 12], ['Bladgrootte', 9], ['Bron grootte', 12], ['Textuur', 8], ['Takdichtheid', 9], ['Bron dichtheid', 12], ['Lente', 18], ['Zomer', 18], ['Herfst', 18], ['Winter', 24], ['Bloei', 22], ['Generator', 26], ['Instelling', 32], ['Id in de tool', 28]];
const VOLGORDE = ['boom', 'heester', 'vaste', 'gras'];
const soorten = Object.entries(P).sort(([, a], [, b]) => VOLGORDE.indexOf(a.categorie) - VOLGORDE.indexOf(b.categorie) || a.wetenschappelijk.localeCompare(b.wetenschappelijk));
const rijen = soorten.map(([id, s]) => { const b = s.beeld; return [s.wetenschappelijk, s.nl, CATEGORIE[s.categorie], VORMEN[b.vorm] || b.vorm, BRON[b.vormBron], s.hoogte[1], s.breedte[1], b.blad, BRON[b.bladBron], b.bladMaat, BRON[b.bladMaatBron], b.textuur, b.takken, BRON[b.takkenBron], ...seizoenen(s), bloei(s), generator(s, b), INSTELLING[b.vorm] || 'natuurlijke vorm van het model', id]; });
const ws = tabel('Plantbeelden', kolommen, rijen);
// zomerkleur als gekleurd vakje in de cel van de zomerkolom niet nodig: kleur staat als tekst; aannames opvallend
ws.eachRow((r, n) => { if (n > 1) r.eachCell(c => { if (c.value === 'AANNAME') c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF8A6A00' } }; }); });

// soorten die in projecten voorgeschreven zijn maar niet in de plantenlijst staan: bewust leeg
const ONTBREEKT = ['Fatsia japonica', 'Vitex agnus-castus', 'Ficus carica', 'Parthenocissus henryana', 'Trachelospermum jasminoides', 'Clematis armandii', 'Asarum europaeum', 'Leptinella squalida', 'Sagina subulata', 'Silene dioica', 'Lysimachia nummularia', "Viola sororia 'Freckles'", "Geranium macrorrhizum 'Ingwersen'"];
const rijenO = ONTBREEKT.map(n => { const g = Object.values(P).find(s => s.wetenschappelijk === n), verwant = Object.values(P).filter(s => s.wetenschappelijk.startsWith(n.split(' ').slice(0, 2).join(' ')) && s.wetenschappelijk !== n).map(s => s.wetenschappelijk);
  return [n, g ? 'staat wel in de lijst' : 'ontbreekt in Plantenlijst_kenmerken.xlsx', verwant.join(', '), '', '', '', '', '', '', '']; });
tabel('Ontbreekt', [['Soort', 34], ['Status', 34], ['Wel in de lijst (zelfde soort, andere cultivar)', 30], ['Categorie', 12], ['Vorm in 3D', 16], ['Bladtype', 12], ['Hoogte / breedte', 14], ['Kleuren per seizoen', 22], ['Bloei', 16], ['Bron', 16]], rijenO);

const ws3 = wb.addWorksheet('Toelichting');
ws3.columns = [{ width: 110 }];
for (const [t, b] of [['Plantbeelden 3D: hoe soorten eruitzien in de tuinontwerptool', true], ['Elke regel volgt uit Plantenlijst_kenmerken.xlsx (09 bibliotheek), de enige bron. Dit bestand wordt gemaakt met tools/tuinontwerp/maak-plantbeelden.mjs en wijzigt de bron niet.', false], ['Bron "plantenlijst": staat zo in de kolommen (Kroonvorm, Bladvorm / textuur, Groeiwijze, Opmerking, Winteraspect, enz.).', false], ['Bron "cultivarnaam": afgeleid uit de naam (bijv. Fastigiata = zuil).', false], ['Bron "AANNAME": de lijst zegt het niet; afgeleid uit de verhouding hoogte/breedte, het geslacht of een standaardwaarde. Geen feit: bij twijfel in de plantenlijst aanvullen (kolom Opmerking, bijv. "zuilvormig", "opgaand", "bodembedekker").', false], ['De plantenlijst meldt zelf dat waarden indicatief zijn en niet per regel geverifieerd. Het 3D-beeld is een generiek beeld per vorm, geen botanisch exacte weergave.', false], ['Tabblad Ontbreekt: bewust geen waarden ingevuld. Vul deze soorten aan in de plantenlijst en draai daarna: node bouw-plantenlijst.mjs en node maak-plantbeelden.mjs.', false]]) { const r = ws3.addRow([t]); r.getCell(1).font = { name: 'Calibri', size: b ? 14 : 11, bold: b, color: { argb: b ? 'FF1F5D04' : 'FF222222' } }; r.getCell(1).alignment = { wrapText: true, vertical: 'top' }; }

fs.mkdirSync(path.dirname(UIT), { recursive: true });
await wb.xlsx.writeFile(UIT);
const aantal = { lijst: 0, naam: 0, aanname: 0 }; for (const [, s] of soorten) aantal[s.beeld.vormBron]++;
console.log(`Klaar: ${rijen.length} soorten → ${UIT}`, 'vorm:', aantal);
