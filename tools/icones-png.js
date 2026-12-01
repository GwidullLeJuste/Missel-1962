// Rend les variantes d'icône (icons/alt/*.svg) en PNG : 1024 px (App Store / Play Store) et 180 px (aperçu dans les réglages).
// Usage : node tools/icones-png.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const DIR = path.join(__dirname, '..', 'icons', 'alt');
(async () => {
  const b = await chromium.launch();
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.svg'))) {
    const svg = fs.readFileSync(path.join(DIR, f), 'utf8'), name = f.replace('.svg', '');
    for (const size of [1024, 180]) {
      const p = await b.newPage({ viewport: { width: size, height: size } });
      await p.setContent('<html><body style="margin:0">' + svg.replace('<svg ', `<svg width="${size}" height="${size}" `) + '</body></html>');
      await p.screenshot({ path: path.join(DIR, name + (size === 180 ? '-180' : '') + '.png') }); await p.close();
    }
    console.log(name);
  }
  await b.close();
})();
