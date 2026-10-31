// Bepaalt per soort hoe de plant er in 3D uitziet (vorm, blad, seizoenskleuren, generatorinstelling).
// Bron: de kenmerken uit de plantenlijst (kolom "info"). Wat de lijst niet zegt, wordt afgeleid en krijgt de bron "aanname".
// Bronwaarden: 'lijst' = staat in de plantenlijst; 'naam' = volgt uit de cultivarnaam; 'aanname' = afgeleid uit maten, geslacht of standaard.
const laag = v => String(v ?? '').toLowerCase();
const cultivar = naam => (String(naam).match(/['‘’]([^'‘’]+)['‘’]/)?.[1] || '').toLowerCase();

// geslachten met een kenmerkende groeivorm: dit staat niet in de plantenlijst, dus altijd 'aanname'
const GESLACHT_HEESTER = {
  overhangend: ['Forsythia', 'Buddleja', 'Kolkwitzia', 'Cotoneaster', 'Abelia', 'Deutzia', 'Fuchsia', 'Lespedeza', 'Rubus', 'Rosa'],
  vaas: ['Corylus', 'Hamamelis', 'Cornus', 'Philadelphus', 'Sambucus', 'Syringa', 'Weigela', 'Euonymus', 'Physocarpus', 'Amelanchier'],
  opgaand: ['Ligustrum', 'Ilex'],
  kegel: ['Thuja', 'Chamaecyparis', 'Picea', 'Abies'],
};

function vormBoom(s, i) {
  const k = laag(i['Kroonvorm']), c = cultivar(s.wetenschappelijk), op = laag(i['Opmerking']);
  const lijst = v => ({ vorm: v, vormBron: 'lijst' });
  if (/meerstammig/.test(op)) return lijst('meerstammig');
  if (/treur/.test(k)) return lijst('treur');
  if (/zuil/.test(k)) return lijst('zuil');
  if (/smal.*kegel|piramid/.test(k)) return lijst('smalle_kegel');
  if (/kegel/.test(k) && !/→/.test(k)) return lijst('kegel');
  if (/kegel →/.test(k)) return lijst('ovaal'); // jong kegel, volwassen breed/rond/ovaal: volwassen beeld
  if (/vaas/.test(k)) return lijst('vaas');
  if (/gelaagd/.test(k)) return lijst('gelaagd');
  if (/onregelmatig|knoestig/.test(k)) return lijst('onregelmatig');
  if (/breed/.test(k)) return lijst('breed');
  if (/\bbol\b/.test(k)) return lijst('bol');
  if (/rond/.test(k)) return lijst('rond');
  if (/ovaal/.test(k)) return lijst('ovaal');
  if (/pendula|treur/.test(c)) return { vorm: 'treur', vormBron: 'naam' };
  if (/fastigiata|columnar|stricta/.test(c)) return { vorm: 'zuil', vormBron: 'naam' };
  return { vorm: 'ovaal', vormBron: 'aanname' };
}

function vormHeester(s, i) {
  const op = laag(i['Opmerking']), c = cultivar(s.wetenschappelijk), wn = laag(s.wetenschappelijk), hb = s.hoogte[1] / Math.max(0.05, s.breedte[1]);
  if (/bodembedekker/.test(op)) return { vorm: 'kruipend', vormBron: 'lijst' };
  if (/zuilvormig/.test(op)) return { vorm: 'zuil', vormBron: 'lijst' };
  if (/opgaand/.test(op)) return { vorm: 'opgaand', vormBron: 'lijst' };
  if (/meerstammig/.test(op)) return { vorm: 'meerstammig', vormBron: 'lijst' };
  if (/fastigiata|columnar|stricta/.test(`${c} ${wn}`)) return { vorm: 'zuil', vormBron: 'naam' };
  if (/\b(repens|prostrat\w*|procumbens|horizontalis|reptans)\b/.test(wn)) return { vorm: 'kruipend', vormBron: 'naam' };
  if (/pendula/.test(c)) return { vorm: 'overhangend', vormBron: 'naam' };
  if (/\b(nana|compact\w*|globos\w*)\b/.test(`${c} ${wn}`)) return { vorm: 'bol', vormBron: 'naam' };
  if (s.hoogte[1] <= 0.4 && hb <= 0.7) return { vorm: 'kruipend', vormBron: 'aanname' };
  const g = s.wetenschappelijk.split(' ')[0];
  for (const [v, l] of Object.entries(GESLACHT_HEESTER)) if (l.includes(g)) return { vorm: v, vormBron: 'aanname' };
  if (hb >= 1.6) return { vorm: 'opgaand', vormBron: 'aanname' };
  if (hb <= 0.7) return { vorm: 'breed', vormBron: 'aanname' };
  return { vorm: 'bol', vormBron: 'aanname' };
}

function vormVast(s, i) {
  const bl = laag(i['Bladvorm / textuur']), op = laag(i['Opmerking']), wa = laag(i['Winteraspect']), bw = laag(i['Bloeiwijze / bloemvorm']), hb = s.hoogte[1] / Math.max(0.05, s.breedte[1]);
  if (/bodembedekker/.test(op) || /tapijt|kussen/.test(wa)) return { vorm: 'kruipend', vormBron: 'lijst' };
  if (/rozet/.test(bl)) return { vorm: 'rozet', vormBron: 'lijst' };
  if (/zwaard|lintvorm|grasachtig|lijnvorm/.test(bl)) return { vorm: 'zwaard', vormBron: 'lijst' };
  if (/\baren|\baar\b|kaars/.test(bw) && s.hoogte[1] >= 0.4) return { vorm: 'aar', vormBron: 'lijst' };
  if (s.hoogte[1] <= 0.15) return { vorm: 'kruipend', vormBron: 'aanname' };
  if (hb >= 1.5) return { vorm: 'opgaand', vormBron: 'aanname' };
  return { vorm: 'pol', vormBron: 'aanname' };
}

function vormGras(s, i) {
  const varen = /varen/i.test(i['Type']), g = laag(i['Groeiwijze']), bl = laag(i['Bladvorm / textuur']), pl = laag(i['Pluimvorm']), hb = s.hoogte[1] / Math.max(0.05, s.breedte[1]);
  if (varen) return /uitloper|wortelstok/.test(g) ? { vorm: 'varen_kruipend', vormBron: 'lijst' } : { vorm: 'varen_trechter', vormBron: g ? 'lijst' : 'aanname' };
  if (/uitloper/.test(g)) return { vorm: 'gras_zode', vormBron: 'lijst' };
  if (/overhangend/.test(bl) || /hangende/.test(pl)) return { vorm: 'gras_overhangend', vormBron: 'lijst' };
  if (/rechtop|stijf/.test(bl) || /rechte|rechtopstaande/.test(pl)) return { vorm: 'gras_opgaand', vormBron: 'lijst' };
  if (hb >= 1.8) return { vorm: 'gras_opgaand', vormBron: 'aanname' };
  return { vorm: 'gras_pol', vormBron: g ? 'lijst' : 'aanname' };
}

function bladVan(s, i) {
  const b = laag(i['Bladvorm / textuur']), gras = s.categorie === 'gras';
  const regels = [[/naald/, 'naald'], [/schub/, 'schub'], [/gras|lint|haarfijn|zwaard|lijnvorm/, 'lint'], [/geveerd/, gras ? 'varen' : 'geveerd'], [/handvorm/, 'handvormig'], [/gelobd|eiken|drielobbig|vierlobbig|ingesneden/, 'gelobd'], [/hart/, 'hart'], [/lancet|smal|langwerpig/, 'lancet'], [/rond|schildvorm|waaier/, 'rond'], [/vlezig/, 'vlezig'], [/ovaal|ruitvorm|driehoek|stervorm/, 'ovaal']];
  let blad = null;
  for (const [re, w] of regels) if (re.test(b)) { blad = w; break; }
  const bladBron = blad ? 'lijst' : 'aanname';
  blad ??= gras ? 'lint' : 'ovaal';
  const bladMaat = /zeer groot|\bgroot\b/.test(b) ? 'groot' : /klein|\bfijn\b|haarfijn|zeer smal/.test(b) ? 'klein' : 'normaal';
  return { blad, bladBron, bladMaat, bladMaatBron: bladMaat === 'normaal' ? 'aanname' : 'lijst', glans: /glanz|leerachtig/.test(b),
    textuur: /fijn|haarfijn|naald|schub|klein/.test(b) ? 'fijn' : /groot|\bbreed\b|gelobd/.test(b) ? 'grof' : 'middel' };
}

function dichtheid(i) {
  const k = `${laag(i['Kroonvorm'])} ${laag(i['Opmerking'])}`;
  if (/open|ijl|fijn vertakt/.test(k)) return { takken: 'open', takkenBron: 'lijst' };
  if (/compact|dicht/.test(k)) return { takken: 'dicht', takkenBron: 'lijst' };
  return { takken: 'middel', takkenBron: 'aanname' };
}

// welke generator en instellingen de tool gebruikt (voor de lijst)
export function generator(s, b) {
  const v = b.vorm;
  if (s.categorie === 'boom') return `EZ-Tree "${s.ez?.preset || 'Ash Medium'}", blad "${s.ez?.blad || 'aspen'}"`;
  if (s.categorie === 'heester') return `EZ-Tree "Bush 1-3", blad "${s.ez?.blad || 'ash'}"`;
  if (v.startsWith('gras')) return 'Eigen grasmodel (bosje sprieten)';
  if (v.startsWith('varen')) return 'Eigen varenmodel (gebogen veren)';
  return 'Eigen vaste-plantmodel (bladkaartjes)';
}

export function plantbeeld(s) {
  const i = s.info || {};
  const v = s.categorie === 'boom' ? vormBoom(s, i) : s.categorie === 'heester' ? vormHeester(s, i) : s.categorie === 'gras' ? vormGras(s, i) : vormVast(s, i);
  return { ...v, ...bladVan(s, i), ...dichtheid(i) };
}
