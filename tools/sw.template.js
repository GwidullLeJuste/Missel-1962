// Service worker : l'application et ses données restent dans le téléphone (hors ligne).
// Deux réserves : le code (petit, change à chaque version) et les données (grosses, changent rarement).
const VERSION = 'missel-__VERSION__';
const DATA = 'missel-data-__DATAVERSION__';
const LIGHT = __LIGHT__;
const HEAVY = __HEAVY__;
const VFILES = __VFILES__;
const PDF = __PDF__;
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
