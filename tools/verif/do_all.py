import json, sys, datetime as dt
sys.path.insert(0, sys.argv[1]); import do_day
out = []
d = dt.date(2026, 11, 29)
while d < dt.date(2027, 11, 28):
    r = do_day.run(d.strftime('%m-%d-%Y')); r['date'] = d.isoformat(); out.append(r); d += dt.timedelta(days=1)
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False)
print('jours DO', len(out))
