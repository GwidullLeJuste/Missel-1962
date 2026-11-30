// Pour chaque jour : ce que l'app affiche (titre latin, classe, couleur, Gloria, Credo, préface, introït, commémoraisons)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1180, height: 900 }, locale: 'fr-FR' });
  await ctx.addInitScript(() => { localStorage.setItem('missel-guide', '1'); localStorage.setItem('missel-mode', 'texte'); localStorage.setItem('missel-view', 'messe'); localStorage.setItem('missel-vl', 'fr'); });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html#2026-11-29'); await p.waitForTimeout(2500);
  const out = [];
  for (let d = new Date(2026, 10, 29); d < new Date(2027, 10, 28); d.setDate(d.getDate() + 1)) {
    const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    await p.evaluate(i => { location.hash = i; }, iso);
    await p.waitForFunction(i => document.querySelector('#datePick') && document.querySelector('#datePick').value === i && !document.querySelector('#day .loading') && document.querySelector('#view section[data-toc]'), iso, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(150);
    const r = await p.evaluate(() => {
      const q = s => document.querySelector(s);
      const secs = [...document.querySelectorAll('#view section[data-toc]')];
      const sec = n => secs.find(s => s.dataset.toc === n);
      const la = s => s ? [...s.querySelectorAll('.la')].map(e => e.textContent).join(' ').replace(/\s+/g, ' ').trim() : '';
      const pref = la(sec('Préface'));
      const m = pref.match(/(?:ubíque grátias ágere|ubique gratias agere)[^:]*?:\s*(.{0,90})/);
      return {
        la: (q('#day .day-la') || q('#day .day-title') || {}).textContent || '',
        chips: [...document.querySelectorAll('#day .chips .chip')].map(c => c.textContent.trim()),
        comm: [...document.querySelectorAll('#day .comm')].map(c => c.textContent.replace('Commémoraison', '').trim()),
        introit: la(sec('Introït')).slice(0, 80),
        pref,
        gloria: !!sec('Gloria'), credo: !!sec('Credo'),
      };
    });
    r.date = iso; out.push(r);
  }
  fs.writeFileSync(process.argv[2], JSON.stringify(out));
  console.log('jours', out.length, 'erreurs', errs.slice(0, 3));
  await b.close();
})();
