// Test d'utilisation sur tous les formats d'écran (règle de CLAUDE.md) : on manipule l'application comme un fidèle
// et on relève les erreurs, les débordements et les boutons cachés ou impossibles à toucher.
// Usage : node tools/test-formats.js [adresse]
const { chromium } = require('playwright');
// économie d'énergie forcée pendant le test (ECO=on node …) ; désactivée par défaut pour des résultats réguliers
const ECO = process.env.ECO === 'on' ? 'on' : 'off';
const URL = process.argv[2] || 'http://localhost:8765/';
const R = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });
const H2 = (w, h) => [R(0, 0, w, Math.floor(h / 2)), R(0, Math.ceil(h / 2), w, Math.floor(h / 2))];
const V2 = (w, h) => [R(0, 0, Math.floor(w / 2), h), R(Math.ceil(w / 2), 0, Math.floor(w / 2), h)];
const FORMATS = [
  ['telephone-portrait', 390, 844], ['telephone-paysage', 844, 390], ['tablette-portrait', 820, 1180], ['tablette-paysage', 1180, 820],
  ['clapet-petit-ecran', 412, 350], ['clapet-ouvert', 412, 915], ['clapet-mi-plie', 412, 915, H2(412, 915)],
  ['fold-petit-ecran', 344, 882], ['fold-ouvert', 884, 1104], ['fold-livre', 884, 1104, V2(884, 1104)], ['fold-mi-plie', 1104, 884, H2(1104, 884)],
  ['passeport-petit-ecran', 412, 798], ['passeport-ouvert', 841, 701], ['passeport-livre', 841, 701, V2(841, 701)], ['passeport-mi-plie', 701, 841, H2(701, 841)],
  ['passeport-tente', 720, 540, null, 'folded'],
];
(async () => {
  const b = await chromium.launch(); let total = 0;
  for (const [name, w, h, segs, posture] of FORMATS) for (const style of ['glass', 'classic']) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, colorScheme: style === 'glass' ? 'dark' : 'light', locale: 'fr-FR', serviceWorkers: 'block' });
    await c.addInitScript(([segs, style, posture, ECO]) => {
      try { localStorage.setItem('missel-guide', '1'); localStorage.setItem('missel-tour', '1'); localStorage.setItem('missel-news', 'zzzz'); localStorage.setItem('missel-eco', ECO); localStorage.setItem('missel-style', style); } catch (e) {}
      if (posture) try { Object.defineProperty(navigator, 'devicePosture', { value: { type: posture, addEventListener() {} }, configurable: true }); } catch (e) {}
      if (segs) try { Object.defineProperty(window, 'viewport', { value: { segments: segs }, configurable: true }); } catch (e) {}
    }, [segs || null, style, posture || null, ECO]);
    const p = await c.newPage(); const errs = [], probs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    await p.evaluate(() => window.tourAbort && window.tourAbort());
    const cdp = await c.newCDPSession(p);
    const tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    // un bouton est-il visible et vraiment touchable (rien par-dessus) ?
    const touchable = sel => p.evaluate(sel => {
      const el = document.querySelector(sel); if (!el) return 'absent';
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return 'invisible';
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return 'hors écran';
      const hit = document.elementFromPoint(x, y); return hit && (hit === el || el.contains(hit)) ? 'ok' : 'caché par ' + (hit ? (hit.className || hit.tagName) : '?');
    }, sel);
    const sect = () => p.evaluate(() => document.body.dataset.sect);
    const check = async label => {
      const r = await p.evaluate(() => ({ ov: document.documentElement.scrollWidth > innerWidth + 1, ghost: document.querySelectorAll('.swghost').length }));
      if (r.ov) probs.push(label + ' : déborde en largeur'); if (r.ghost) probs.push(label + ' : calque de glissement resté');
    };
    for (const s of ['accueil', 'messe', 'prieres', 'chants']) {
      const t = await touchable('.tabs button[data-sect="' + s + '"]'); if (t !== 'ok') probs.push('onglet ' + s + ' : ' + t);
      await p.click('.tabs button[data-sect="' + s + '"]', { timeout: 3000 }).catch(() => probs.push('onglet ' + s + ' : clic impossible'));
      await p.waitForTimeout(700); if (await sect() !== s) probs.push('onglet ' + s + ' : page non ouverte'); await check('page ' + s);
    }
    for (const sel of ['#findBtn', '#calBtn', '#gear']) { const t = await touchable(sel); if (t !== 'ok') probs.push(sel + ' : ' + t); }
    // glisser (sur le texte) d'une page à l'autre, dans les deux sens
    await p.click('.tabs button[data-sect="messe"]'); await p.waitForTimeout(700);
    const y0 = Math.round(segs && segs[1].top > 0 ? h * 0.25 : h * 0.6); // à moitié plié : on glisse sur la moitié haute (le lecteur est en bas)
    await tp('touchStart', w - 30, y0); for (let x = w - 30; x >= w * 0.35; x -= 12) { await tp('touchMove', x, y0 + 1); await p.waitForTimeout(8); } await tp('touchEnd'); await p.waitForTimeout(800);
    if (await sect() !== 'prieres') probs.push('glisser vers la gauche : ' + await sect());
    await tp('touchStart', 30, y0); for (let x = 30; x <= w * 0.65; x += 12) { await tp('touchMove', x, y0 + 1); await p.waitForTimeout(8); } await tp('touchEnd'); await p.waitForTimeout(800);
    if (await sect() !== 'messe') probs.push('glisser vers la droite : ' + await sect());
    await check('après glissement');
    // messe : vues, menu des parties, défilement
    for (const v of ['messe', 'propre']) { await p.evaluate(v => { const b = document.querySelector('.vseg button[data-view="' + v + '"]'); if (b) b.click(); }, v); await p.waitForTimeout(700); }
    const dd = await touchable('#ddBtn'); if (dd === 'ok') { await p.click('#ddBtn'); await p.waitForTimeout(300); const open = await p.evaluate(() => { const l = document.getElementById('toc'); if (l.hidden) return 'fermé'; const r = l.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 ? 'ok' : 'menu hors écran'; }); if (open !== 'ok') probs.push('menu des parties : ' + open); await p.keyboard.press('Escape'); }
    await p.mouse.wheel(0, 1500); await p.waitForTimeout(400); await p.mouse.wheel(0, -200); await p.waitForTimeout(500);
    { const t = await touchable('.tabs button[data-sect="chants"]'); if (t !== 'ok') probs.push('onglets après défilement : ' + t); }
    // calendrier, trouver une messe, réglages
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
    await p.click('#calBtn').catch(() => probs.push('calendrier : clic impossible')); await p.waitForTimeout(800); await check('calendrier');
    await p.click('#calBtn').catch(() => {}); await p.waitForTimeout(500);
    await p.click('#findBtn').catch(() => probs.push('trouver une messe : clic impossible')); await p.waitForTimeout(1200);
    if (!(await p.evaluate(() => document.body.classList.contains('wv-open')))) probs.push('trouver une messe : fenêtre non ouverte');
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    await p.click('#gear').catch(() => probs.push('réglages : clic impossible')); await p.waitForTimeout(700);
    if (await p.evaluate(() => document.getElementById('settings').hidden)) probs.push('réglages : non ouverts');
    { const t = await p.evaluate(() => { const b = document.getElementById('tourOpen'); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight ? 'ok' : 'bouton tutoriel hors écran'; }); if (t !== 'ok') probs.push(t); }
    // choix de l'icône
    { const ic = await p.evaluate(() => { const b = document.querySelector('[data-icon-set="sombre"]'); if (!b) return 'absent'; b.scrollIntoView({ block: 'center' }); b.click(); return localStorage.getItem('missel-icon') === 'sombre' && b.getAttribute('aria-checked') === 'true' ? 'ok' : 'choix non pris'; }); if (ic !== 'ok') probs.push('icône : ' + ic); }
    // visite guidée complète depuis les réglages
    await p.click('#tourOpen').catch(() => probs.push('tutoriel : clic impossible')); await p.waitForTimeout(1000);
    const n = await p.evaluate(() => document.querySelectorAll('.tour-dots b').length);
    for (let i = 0; i < n; i++) {
      const r = await p.evaluate(() => { const c = document.querySelector('.tour-card'); if (!c) return 'absente'; const b = c.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight + 1 && b.left >= 0 && b.right <= innerWidth + 1 ? 'ok' : 'bulle hors écran'; });
      if (r !== 'ok') probs.push('tutoriel étape ' + (i + 1) + ' : ' + r);
      await p.click('.tour-next', { timeout: 3000 }).catch(() => probs.push('tutoriel étape ' + (i + 1) + ' : bouton Suivant impossible')); await p.waitForTimeout(850);
    }
    if (await p.evaluate(() => !!document.querySelector('.tour'))) probs.push('tutoriel : pas fermé à la fin');
    // prières : ouvrir une prière, revenir
    await p.click('.tabs button[data-sect="prieres"]').catch(() => {}); await p.waitForTimeout(700);
    await p.evaluate(() => { const r = document.querySelector('main #view .libcat, main #view .librow'); if (r) r.click(); }); await p.waitForTimeout(600); await check('prières ouvertes');
    const all = errs.map(e => 'ERREUR ' + e).concat(probs); total += all.length;
    console.log((all.length ? 'PROBL ' : 'ok    ') + (name + ' ' + style).padEnd(32) + (all.length ? all.join(' | ') : ''));
    await c.close();
  }
  await b.close(); console.log(total ? total + ' problème(s)' : 'Tous les formats : aucun problème'); process.exit(total ? 1 : 0);
})();
