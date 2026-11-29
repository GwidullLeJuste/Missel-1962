// Service worker : l'application et ses données restent dans le téléphone (hors ligne).
const VERSION = 'missel-__VERSION__';
const CORE = __CORE__;
const VFILES = __VFILES__;
const PDF = __PDF__;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// la page indique la langue de traduction : on met ses textes (et l'export PDF) en réserve
self.addEventListener('message', e => {
  const vl = e.data && e.data.warm;
  if (!vl) return;
  // la langue du téléphone d'abord, puis toutes les autres : tout marche ensuite sans internet
  const order = [vl].concat(Object.keys(VFILES).filter(k => k !== vl));
  const list = order.reduce((a, k) => a.concat(VFILES[k] || []), []).concat(PDF);
  e.waitUntil(caches.open(VERSION).then(async c => {
    for (const u of list) { if (!(await c.match(u))) { try { await c.add(u); } catch (err) {} } }
  }));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !fonts) return;
  // page : réseau d'abord (mises à jour), sinon la copie gardée
  if (req.mode === 'navigate') {
    const page = /montre\.html$/.test(url.pathname) ? 'montre.html' : /confidentialite\.html$/.test(url.pathname) ? 'confidentialite.html' : 'index.html';
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(page, cp)); return r; })
      .catch(() => caches.match(page)));
    return;
  }
  // le reste : la copie gardée d'abord, sinon le réseau (et on garde la réponse)
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
    return r;
  })));
});
