// Rend le logo et ses variantes en PNG (rendu par le navigateur).
// icons/alt/<nom>.svg → <nom>.png (1024, stores) et <nom>-180.png (aperçu dans les réglages) ;
// icons/logo.svg → icon-192, icon-512, apple-touch-icon (180), favicon-64, appstore-1024 ; tools/maskable.svg → maskable-512.
// Usage : python3 tools/icones.py && node tools/icones-png.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ICONS = path.join(__dirname, '..', 'icons'), DIR = path.join(ICONS, 'alt');
async function shot(b, svgFile, size, out) {
  const svg = fs.readFileSync(svgFile, 'utf8');
  const p = await b.newPage({ viewport: { width: size, height: size } });
  await p.setContent('<html><body style="margin:0">' + svg.replace('<svg ', `<svg width="${size}" height="${size}" `) + '</body></html>');
  await p.screenshot({ path: out }); await p.close();
}
(async () => {
  const b = await chromium.launch();
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.svg'))) {
    const name = f.replace('.svg', '');
    for (const size of [1024, 180]) await shot(b, path.join(DIR, f), size, path.join(DIR, name + (size === 180 ? '-180' : '') + '.png'));
    console.log(name);
  }
  const logo = path.join(ICONS, 'logo.svg');
  for (const [size, name] of [[192, 'icon-192'], [512, 'icon-512'], [180, 'apple-touch-icon'], [64, 'favicon-64'], [1024, 'appstore-1024']])
    await shot(b, logo, size, path.join(ICONS, name + '.png'));
  await shot(b, path.join(__dirname, 'maskable.svg'), 512, path.join(ICONS, 'maskable-512.png'));
  console.log('logo'); await b.close();
})();
