// Service worker : l'application et ses données restent dans le téléphone (hors ligne).
// Deux réserves : le code (petit, change à chaque version) et les données (grosses, changent rarement).
const VERSION = 'missel-07c778e148';
const DATA = 'missel-data-5c134f3350';
const LIGHT = ["./", "index.html", "app.js?v=07c778e148", "calendar.js?v=07c778e148", "exsurge.min.js?v=07c778e148", "calendar.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-64.png", "icons/maskable-512.png", "icons/vitrail.svg", "confidentialite.html", "montre.html", "sons/angelus.wav", "sons/carillon.wav", "sons/cloche.wav", "sons/clochette.wav", "icons/alt/bleu-180.png", "icons/alt/classique-180.png", "icons/alt/jaune-180.png", "icons/alt/rose-180.png", "icons/alt/rouge-180.png", "icons/alt/sombre-180.png", "icons/alt/teinte-180.png", "icons/alt/verre-180.png", "icons/alt/vert-180.png", "icons/alt/violet-180.png", "icons/myst/douloureux-1.svg", "icons/myst/douloureux-2.svg", "icons/myst/douloureux-3.svg", "icons/myst/douloureux-4.svg", "icons/myst/douloureux-5.svg", "icons/myst/glorieux-1.svg", "icons/myst/glorieux-2.svg", "icons/myst/glorieux-3.svg", "icons/myst/glorieux-4.svg", "icons/myst/glorieux-5.svg", "icons/myst/joyeux-1.svg", "icons/myst/joyeux-2.svg", "icons/myst/joyeux-3.svg", "icons/myst/joyeux-4.svg", "icons/myst/joyeux-5.svg", "icons/myst/lumineux-1.svg", "icons/myst/lumineux-2.svg", "icons/myst/lumineux-3.svg", "icons/myst/lumineux-4.svg", "icons/myst/lumineux-5.svg", "icons/myst/station-1.svg", "icons/myst/station-10.svg", "icons/myst/station-11.svg", "icons/myst/station-12.svg", "icons/myst/station-13.svg", "icons/myst/station-14.svg", "icons/myst/station-2.svg", "icons/myst/station-3.svg", "icons/myst/station-4.svg", "icons/myst/station-5.svg", "icons/myst/station-6.svg", "icons/myst/station-7.svg", "icons/myst/station-8.svg", "icons/myst/station-9.svg"];
const HEAVY = ["data/calendar.json", "data/chants.json", "data/chants_lib.json", "data/chapelet.json", "data/g_0.json", "data/g_1.json", "data/g_10.json", "data/g_11.json", "data/g_12.json", "data/g_13.json", "data/g_15.json", "data/g_2.json", "data/g_29.json", "data/g_3.json", "data/g_30.json", "data/g_31.json", "data/g_32.json", "data/g_33.json", "data/g_360.json", "data/g_38.json", "data/g_4.json", "data/g_42.json", "data/g_5.json", "data/g_7.json", "data/g_79.json", "data/g_8.json", "data/g_9.json", "data/lieux.json", "data/m_C.json", "data/m_S01.json", "data/m_S02.json", "data/m_S03.json", "data/m_S04.json", "data/m_S05.json", "data/m_S06.json", "data/m_S07.json", "data/m_S08.json", "data/m_S09.json", "data/m_S10.json", "data/m_S11.json", "data/m_S12.json", "data/m_TAdv.json", "data/m_TEpi.json", "data/m_TNat.json", "data/m_TPasc.json", "data/m_TPent.json", "data/m_TQuad.json", "data/m_TQuadp.json", "data/m_TX.json", "data/o_en.json", "data/o_es.json", "data/o_fr.json", "data/o_it.json", "data/o_la.json", "data/o_nl.json", "data/o_pl.json", "data/o_pt.json", "data/poly.json", "data/poly_adam-minuit.svg", "data/poly_adeste-satb.svg", "data/poly_haydn-tantum.svg", "data/poly_lourdes-melodie.svg", "data/prieres.json", "data/t_en.json", "data/t_es.json", "data/t_fr.json", "data/t_it.json", "data/t_nl.json", "data/t_pl.json", "data/t_pt.json", "data/t_rub_fr.json", "fonts/alegreya-sans-sc-latin-500-normal.woff2", "fonts/alegreya-sans-sc-latin-700-normal.woff2", "fonts/alegreya-sans-sc-latin-ext-500-normal.woff2", "fonts/alegreya-sans-sc-latin-ext-700-normal.woff2", "fonts/crimson-text-latin-400-italic.woff2", "fonts/crimson-text-latin-400-normal.woff2", "fonts/crimson-text-latin-ext-400-italic.woff2", "fonts/crimson-text-latin-ext-400-normal.woff2", "fonts/eb-garamond-latin-400-italic.woff2", "fonts/eb-garamond-latin-400-normal.woff2", "fonts/eb-garamond-latin-500-italic.woff2", "fonts/eb-garamond-latin-500-normal.woff2", "fonts/eb-garamond-latin-600-italic.woff2", "fonts/eb-garamond-latin-600-normal.woff2", "fonts/eb-garamond-latin-ext-400-italic.woff2", "fonts/eb-garamond-latin-ext-400-normal.woff2", "fonts/eb-garamond-latin-ext-500-italic.woff2", "fonts/eb-garamond-latin-ext-500-normal.woff2", "fonts/eb-garamond-latin-ext-600-italic.woff2", "fonts/eb-garamond-latin-ext-600-normal.woff2", "fonts/fonts.css", "pdf/ebg-b.ttf", "pdf/ebg-bi.ttf", "pdf/ebg-i.ttf", "pdf/ebg-r.ttf", "pdf/pdfmake.min.js", "lib/leaflet.js", "lib/leaflet.css", "lib/maplibre-gl.js", "lib/maplibre-gl.css", "lib/ign-epure.json"];
const VFILES = {"en": ["data/v_en_C.json", "data/v_en_S01.json", "data/v_en_S02.json", "data/v_en_S03.json", "data/v_en_S04.json", "data/v_en_S05.json", "data/v_en_S06.json", "data/v_en_S07.json", "data/v_en_S08.json", "data/v_en_S09.json", "data/v_en_S10.json", "data/v_en_S11.json", "data/v_en_S12.json", "data/v_en_TAdv.json", "data/v_en_TEpi.json", "data/v_en_TNat.json", "data/v_en_TPasc.json", "data/v_en_TPent.json", "data/v_en_TQuad.json", "data/v_en_TQuadp.json", "data/v_en_TX.json"], "es": ["data/v_es_C.json", "data/v_es_S01.json", "data/v_es_S02.json", "data/v_es_S03.json", "data/v_es_S04.json", "data/v_es_S05.json", "data/v_es_S06.json", "data/v_es_S07.json", "data/v_es_S08.json", "data/v_es_S09.json", "data/v_es_S10.json", "data/v_es_S11.json", "data/v_es_S12.json", "data/v_es_TAdv.json", "data/v_es_TEpi.json", "data/v_es_TNat.json", "data/v_es_TPasc.json", "data/v_es_TPent.json", "data/v_es_TQuad.json", "data/v_es_TQuadp.json", "data/v_es_TX.json"], "fr": ["data/v_fr_C.json", "data/v_fr_S01.json", "data/v_fr_S02.json", "data/v_fr_S03.json", "data/v_fr_S04.json", "data/v_fr_S05.json", "data/v_fr_S06.json", "data/v_fr_S07.json", "data/v_fr_S08.json", "data/v_fr_S09.json", "data/v_fr_S10.json", "data/v_fr_S11.json", "data/v_fr_S12.json", "data/v_fr_TAdv.json", "data/v_fr_TEpi.json", "data/v_fr_TNat.json", "data/v_fr_TPasc.json", "data/v_fr_TPent.json", "data/v_fr_TQuad.json", "data/v_fr_TQuadp.json", "data/v_fr_TX.json"], "it": ["data/v_it_C.json", "data/v_it_S01.json", "data/v_it_S02.json", "data/v_it_S03.json", "data/v_it_S04.json", "data/v_it_S05.json", "data/v_it_S06.json", "data/v_it_S07.json", "data/v_it_S08.json", "data/v_it_S09.json", "data/v_it_S10.json", "data/v_it_S11.json", "data/v_it_S12.json", "data/v_it_TAdv.json", "data/v_it_TEpi.json", "data/v_it_TNat.json", "data/v_it_TPasc.json", "data/v_it_TPent.json", "data/v_it_TQuad.json", "data/v_it_TQuadp.json", "data/v_it_TX.json"], "nl": ["data/v_nl_C.json", "data/v_nl_S01.json", "data/v_nl_S02.json", "data/v_nl_S03.json", "data/v_nl_S04.json", "data/v_nl_S05.json", "data/v_nl_S06.json", "data/v_nl_S07.json", "data/v_nl_S08.json", "data/v_nl_S09.json", "data/v_nl_S10.json", "data/v_nl_S11.json", "data/v_nl_S12.json", "data/v_nl_TAdv.json", "data/v_nl_TEpi.json", "data/v_nl_TNat.json", "data/v_nl_TPasc.json", "data/v_nl_TPent.json", "data/v_nl_TQuad.json", "data/v_nl_TQuadp.json", "data/v_nl_TX.json"], "pl": ["data/v_pl_C.json", "data/v_pl_S01.json", "data/v_pl_S02.json", "data/v_pl_S03.json", "data/v_pl_S04.json", "data/v_pl_S05.json", "data/v_pl_S06.json", "data/v_pl_S07.json", "data/v_pl_S08.json", "data/v_pl_S09.json", "data/v_pl_S10.json", "data/v_pl_S11.json", "data/v_pl_S12.json", "data/v_pl_TAdv.json", "data/v_pl_TEpi.json", "data/v_pl_TNat.json", "data/v_pl_TPasc.json", "data/v_pl_TPent.json", "data/v_pl_TQuad.json", "data/v_pl_TQuadp.json", "data/v_pl_TX.json"], "pt": ["data/v_pt_C.json", "data/v_pt_S01.json", "data/v_pt_S02.json", "data/v_pt_S03.json", "data/v_pt_S04.json", "data/v_pt_S05.json", "data/v_pt_S06.json", "data/v_pt_S07.json", "data/v_pt_S08.json", "data/v_pt_S09.json", "data/v_pt_S10.json", "data/v_pt_S11.json", "data/v_pt_S12.json", "data/v_pt_TAdv.json", "data/v_pt_TEpi.json", "data/v_pt_TNat.json", "data/v_pt_TPasc.json", "data/v_pt_TPent.json", "data/v_pt_TQuad.json", "data/v_pt_TQuadp.json", "data/v_pt_TX.json"]};
const PDF = ["pdf/ebg-b.ttf", "pdf/ebg-bi.ttf", "pdf/ebg-i.ttf", "pdf/ebg-r.ttf", "pdf/pdfmake.min.js"];
const isData = u => /\/(data|fonts|pdf|lib)\//.test(new URL(u, self.location).pathname);

async function addMissing(cacheName, list) {
  const c = await caches.open(cacheName);
  for (const u of list) {
    if (await c.match(u)) continue;
    // « reload » : ne pas reprendre une vieille copie gardée par le navigateur (sinon une nouvelle liste de lieux restait vide)
    try { const r = await fetch(new Request(u, { cache: 'reload' })); if (r.ok) await c.put(u, r); } catch (err) {}
  }
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(LIGHT);
    await addMissing(DATA, HEAVY);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    // « missel-voix » : les voix téléchargées par l'utilisateur (Réglages › Voix) ne sont jamais effacées par une mise à jour
    const hadOld = ks.some(k => k.startsWith('missel-') && !k.startsWith('missel-data-') && k !== 'missel-voix' && k !== VERSION);
    await Promise.all(ks.filter(k => k !== VERSION && k !== DATA && k !== 'missel-voix').map(k => caches.delete(k)));
    await self.clients.claim();
    // prévenir les pages ouvertes qu'une nouvelle version est prête
    if (hadOld) (await self.clients.matchAll({ type: 'window' })).forEach(c => c.postMessage({ type: 'updated' }));
  })());
});
// la page indique la langue de traduction : ses textes d'abord, puis toutes les autres langues
self.addEventListener('message', e => {
  const vl = e.data && e.data.warm;
  if (!vl) return;
  const order = [vl].concat(Object.keys(VFILES).filter(k => k !== vl));
  const list = order.reduce((a, k) => a.concat(VFILES[k] || []), []).concat(PDF);
  e.waitUntil(addMissing(DATA, list));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // pages : réseau d'abord (mises à jour), sinon la copie gardée
  if (req.mode === 'navigate') {
    const page = /montre\.html$/.test(url.pathname) ? 'montre.html' : /confidentialite\.html$/.test(url.pathname) ? 'confidentialite.html' : 'index.html';
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(page, cp)); return r; })
      .catch(() => caches.match(page)));
    return;
  }
  // voix : l'application les range elle-même (cache « missel-voix ») ; l'index est pris sur le réseau d'abord ; les essais sont dans l'application
  if (/\/voix\//.test(url.pathname) && !/\/voix\/essai\//.test(url.pathname)) {
    if (/\/voix\/index\.json$/.test(url.pathname)) e.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }
  // liste des lieux de messe : petite et mise à jour souvent → réseau d'abord, sinon la copie gardée
  if (/\/data\/lieux\.json$/.test(url.pathname)) {
    e.respondWith(fetch(new Request(req, { cache: 'no-cache' })).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(DATA).then(c => c.put(req, cp)); } return r; })
      .catch(() => caches.match(req)));
    return;
  }
  // le reste : la copie gardée d'abord, sinon le réseau (et on garde la réponse)
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && r.ok) { const cp = r.clone(); caches.open(isData(req.url) ? DATA : VERSION).then(c => c.put(req, cp)); }
    return r;
  })));
});
