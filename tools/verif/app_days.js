// Calendrier de l'app (calendar.js) pour chaque jour d'une année liturgique
const C = require(__dirname + '/../../calendar.js');
C.init(require(__dirname + '/../../data/calendar.json'));
const out = [];
for (let d = new Date(2026, 10, 29); d < new Date(2027, 10, 28); d.setDate(d.getDate() + 1)) {
  const r = C.computeDay(new Date(d));
  const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  out.push({ date: iso, dow: r.dow, week: r.weekname, season: r.season, winner: r.winner, comm: r.commemorations, rank: r.rank, classe: r.classe, color: r.color, title: r.title, temporal: r.temporal, sanctoral: r.sanctoral });
}
process.stdout.write(JSON.stringify(out));
