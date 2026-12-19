import sys, json, re
"""Builds src/data/words.json from a TDK lemma list (mertemin/turkish-word-list words.txt) and
OpenSubtitles frequencies (hermitdave/FrequencyWords tr_50k.txt).  python -I tools/make_words.py <dir with tdk.txt, freq.txt> src/data/words.json"""
dl = sys.argv[1]; out = sys.argv[2]
ALPHA = set('abcçdefgğhıijklmnoöprsştuüvyz')
def low(w): return w.replace('I','ı').replace('İ','i').lower()
freq = {}
for i, line in enumerate(open(dl+'/freq.txt', encoding='utf-8')):
    p = line.split()
    if len(p) == 2: freq[low(p[0])] = (i, int(p[1]))
BAD = set('''sik sikik siktir sikiş sikmek amk amcık orospu piç yarak yarrak göt götlek taşak kahpe pezevenk ibne puşt kaltak sürtük gavat yavşak döl bok boklu mal salak gerizekalı aptal angut dangalak hıyar it şerefsiz haysiyetsiz namussuz kerhane fahişe pipi meme sperm penis vajina seks seksi tecavüz intihar ölüm öldür nazi'''.split())
lem = set()
for w in open(dl+'/tdk.txt', encoding='utf-8'):
    w = w.strip()
    if not w or w != w.lower() or ' ' in w or '-' in w: continue
    w = low(w)
    if not set(w) <= ALPHA: continue
    if 3 <= len(w) <= 9 and w not in BAD: lem.add(w)
common = {w for w in lem if w in freq}
print('lemmas', len(lem), 'common', len(common))
SUF = 'lar ler ı i u ü a e da de ta te dan den tan ten ım im um üm ın in un ün sı si su sü ya ye yı yi yu yü ları leri ında inde'.split()
valid = set(common)
for w,(r,c) in freq.items():
    if w in valid or not (3 <= len(w) <= 9) or not set(w) <= ALPHA or r > 40000: continue
    if any(b in w for b in ('sik','orosp','yarra','amcı','göt')): continue
    for s in SUF:
        if w.endswith(s) and w[:-len(s)] in common and len(w[:-len(s)]) >= 3:
            valid.add(w); break
valid -= BAD
print('valid', len(valid))
# seed words: frequent lemmas, 3-7 letters, frequency-ranked
seeds = sorted([w for w in common if 3 <= len(w) <= 7 and freq[w][0] < 12000], key=lambda w: freq[w][0])
print('seeds', len(seeds), seeds[:40], seeds[-20:])
from collections import Counter
cnt = Counter(''.join(seeds[:3000]))
tot = sum(cnt.values())
print({k: round(v*100/tot,2) for k,v in cnt.most_common()})
json.dump({'valid': sorted(valid), 'seeds': seeds}, open(out,'w',encoding='utf-8'), ensure_ascii=False)
