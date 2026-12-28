"""Builds quiz.json for Two Seats from Wikidata (CC0). Runs every week on GitHub. Standard library only.
Every wrong answer is chosen so that it cannot be secretly right: Wikidata cast lists can be incomplete, so
people offered as wrong answers were not working anywhere near the film's year."""
import json, random, sys, time, urllib.parse, urllib.request, datetime, os, collections
API = 'https://query.wikidata.org/sparql'
UA = {'User-Agent': 'TwoSeatsQuiz/1.0 (https://github.com/sh399-droid/-two-seats)', 'Accept': 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded'}

def ask(q, tries=5):
    for n in range(tries):
        try:
            r = urllib.request.Request(API, urllib.parse.urlencode({'query': q}).encode(), UA)
            return json.load(urllib.request.urlopen(r, timeout=90))['results']['bindings']
        except Exception as e:
            print('retry', n, str(e)[:120], file=sys.stderr); time.sleep(8 * (n + 1))
    raise SystemExit('Wikidata did not answer')

def films(lang, country, least):
    c = f'?f wdt:P495 wd:{country}.' if country else ''
    rows = ask(f'''SELECT ?f ?l (SAMPLE(?n) AS ?name) WHERE {{ ?f wdt:P31 wd:Q11424; wdt:P364 wd:{lang}; wikibase:sitelinks ?l. {c}
      FILTER(?l >= {least}) ?f rdfs:label ?n. FILTER(LANG(?n)="en") }} GROUP BY ?f ?l''')
    return {r['f']['value'].split('/')[-1]: {'t': r['name']['value'], 'l': int(r['l']['value']), 'dir': {}, 'cast': {}, 'mus': {}, 'years': set(), 'lang': set()} for r in rows}

def fill(F):
    ids = list(F)
    for i in range(0, len(ids), 120):
        v = ' '.join('wd:' + x for x in ids[i:i + 120])
        for key, p in (('dir', 'P57'), ('cast', 'P161'), ('mus', 'P86')):
            for r in ask(f'''SELECT ?f ?p ?l ?n WHERE {{ VALUES ?f {{ {v} }} ?f wdt:{p} ?p. ?p wikibase:sitelinks ?l; rdfs:label ?n. FILTER(LANG(?n)="en") }}'''):
                F[r['f']['value'].split('/')[-1]][key][r['p']['value'].split('/')[-1]] = (r['n']['value'], int(r['l']['value']))
        for r in ask(f'''SELECT ?f (YEAR(?d) AS ?y) WHERE {{ VALUES ?f {{ {v} }} ?f wdt:P577 ?d }}'''):
            if 'y' in r: F[r['f']['value'].split('/')[-1]]['years'].add(int(r['y']['value']))
        for r in ask(f'''SELECT ?f ?g WHERE {{ VALUES ?f {{ {v} }} ?f wdt:P364 ?g }}'''):
            F[r['f']['value'].split('/')[-1]]['lang'].add(r['g']['value'].split('/')[-1])
        time.sleep(1)

def questions(F, rnd, tag, famous):
    F = {k: f for k, f in F.items() if f['years'] and f['dir'] and 1930 <= min(f['years']) and not f['t'].startswith('Q') and len(f['t']) < 60 and not any(b in f['t'].lower() for b in ('sutra', 'sex', 'nymph', 'porn'))}
    count = collections.Counter(f['t'].lower() for f in F.values()); now = datetime.date.today().year
    for f in F.values(): f['y'] = min(f['years']); f['name'] = f['t'] + (f" ({f['y']})" if count[f['t'].lower()] > 1 else '')
    span = {}; made = collections.Counter(); names = {}
    for f in F.values():
        for key in ('dir', 'cast', 'mus'):
            for p, (n, l) in f[key].items():
                names[p] = n; s = span.setdefault((key, p), [f['y'], f['y'], l]); s[0] = min(s[0], f['y']); s[1] = max(s[1], f['y']); made[key, p] += 1
    def others(key, f, gap, least):
        """people of this kind who were not active within `gap` years of the film"""
        bad = {names[p] for k in ('dir', 'cast', 'mus') for p in f[k]}
        return sorted({names[p] for (k, p), s in span.items() if k == key and made[k, p] >= least and names[p] not in bad and (f['y'] < s[0] - gap or f['y'] > s[1] + gap)})
    Q = []
    def add(kind, f, q, right, wrong):
        wrong = [w for w in dict.fromkeys(wrong) if w.lower() != right.lower()]
        if len(wrong) >= 3: Q.append({'k': kind, 'l': f['l'], 'q': q, 'o': [right] + rnd.sample(wrong, 3), 'c': tag, 'y': f['y']})
    def near(y, ds):  # directors who were busy around then: harder to rule out, and director lists are complete
        for least, gap in ((4, 4), (3, 10), (2, 30)):
            L = sorted({names[p] for (k, p), s in span.items() if k == 'dir' and made[k, p] >= least and names[p] not in ds and s[0] - gap <= y <= s[1] + gap})
            if len(L) >= 6: return L
        return L
    for fid, f in sorted(F.items()):
        n = f['name']; y = f['y']
        ds = [x[0] for x in f['dir'].values()]
        if len(ds) == 1 and ds[0].lower() not in n.lower(): add('dir', f, f'Who directed {n}?', ds[0], near(y, ds))
        if len(f['years']) == 1 and '(' not in n and y <= now: add('year', f, f'Which year did {n} come out?', str(y), [str(z) for z in range(y - 5, min(now, y + 5) + 1) if abs(z - y) >= 2])
        ms = [x[0] for x in f['mus'].values()]
        if len(ms) == 1: add('mus', f, f'Who composed the music for {n}?', ms[0], others('mus', f, 2, 3))
        stars = sorted(((l, p, a) for p, (a, l) in f['cast'].items() if l >= famous and made['cast', p] >= 3), reverse=True)[:3]
        if stars:
            w = others('cast', f, 6, 5); known = {names[p] for (k, p), s in span.items() if k == 'cast' and s[2] >= famous}
            w = [a for a in w if a in known] if len([a for a in w if a in known]) >= 5 else w
            add('star', f, f'Who stars in {n}?', rnd.choice(stars)[2], w)
        if len(stars) >= 2:
            a, b = stars[0], stars[1]; sa, sb = span['cast', a[1]], span['cast', b[1]]
            w = [g['name'] for g in F.values() if g['l'] >= 9 and not ({a[1], b[1]} & set(g['cast'])) and (g['y'] < max(sa[0], sb[0]) - 4 or g['y'] > min(sa[1], sb[1]) + 4)]
            both = [g for g in F.values() if a[1] in g['cast'] and b[1] in g['cast']]
            if len(both) == 1: add('pair', f, f'Which film stars both {a[2]} and {b[2]}?', n, w)
        if len(ds) == 1 and made['dir', list(f['dir'])[0]] >= 2: add('film', f, f'Which of these did {ds[0]} direct?', n, [g['name'] for g in F.values() if ds[0] not in [x[0] for x in g['dir'].values()] and len(g['dir']) == 1 and abs(g['y'] - y) < 12])
    return Q

def main():
    here = os.path.dirname(os.path.abspath(__file__)); week = datetime.date.today().isocalendar(); rnd = random.Random(f'{week[0]}-{week[1]}')
    H = films('Q1568', 'Q668', 7); print('hindi films', len(H)); fill(H)
    H = {k: f for k, f in H.items() if f['lang'] <= {'Q1568', 'Q1617', 'Q1860', 'Q58635'}}  # Hindi, Urdu, English, Punjabi: leaves out films dubbed into Hindi
    E = films('Q1860', 'Q30', 60); print('english films', len(E)); fill(E)
    own = json.load(open(os.path.join(here, 'own.json')))
    def choose(Q, n):
        kinds = collections.defaultdict(list)
        for q in Q: kinds[q['k']].append(q)
        for k in kinds: kinds[k].sort(key=lambda q: -q['l'] * rnd.uniform(.55, 1) - (12 if q['y'] >= datetime.date.today().year - 2 else 0))
        out, order = [], [k for k in ('star', 'dir', 'film', 'pair', 'mus', 'year') if kinds[k]]
        cap = {'year': n // 7}
        used = collections.Counter()
        while len(out) < n and any(kinds[k] for k in order):
            for k in order:
                if kinds[k] and used[k] < cap.get(k, n) and len(out) < n: out.append(kinds[k].pop(0)); used[k] += 1
            if all(not kinds[k] or used[k] >= cap.get(k, n) for k in order): break
        return out
    B = choose(questions(H, rnd, 'b', 14), 1500 - len(own)); W = choose(questions(E, rnd, 'h', 40), (len(B) + len(own)) // 9)
    pack = [[q['q'], *q['o'], q['c']] for q in B + W] + [[*q, 'b'] for q in own]
    seen, out = set(), []
    for q in pack:
        if q[0] not in seen and len({str(o).lower() for o in q[1:5]}) == 4: seen.add(q[0]); out.append(q)
    rnd.shuffle(out)
    path = os.path.join(here, '..', 'quiz.json'); old = {}
    if os.path.exists(path): old = {q[0] for q in json.load(open(path))['q']}
    b = sum(q[5] == 'b' for q in out); print(len(out), 'questions,', b, 'Bollywood', round(b / len(out) * 100), '%'); print(collections.Counter(q['k'] for q in B))
    if len(out) < 1000: raise SystemExit('Too few questions, keeping last week\'s')
    new = [q[0] for q in out if old and q[0] not in old]
    json.dump({'made': datetime.date.today().isoformat(), 'week': f'{week[0]}-{week[1]}', 'new': len(new), 'q': out}, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
main()
