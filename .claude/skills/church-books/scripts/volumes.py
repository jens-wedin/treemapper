#!/usr/bin/env python3
"""Find a parish's archive code, and its volumes with the ids the image viewer needs.

  python3 volumes.py find Ösmo                   archive codes for a parish name
  python3 volumes.py SE/SSA/1592                 all volumes
  python3 volumes.py SE/SSA/1592 A 1840 1850     series A, covering 1840-1850

Uses the open OAI-PMH catalogue, so no search page and no captcha.
"""
import json, re, sys, urllib.error, urllib.parse, urllib.request

if len(sys.argv) < 2 or sys.argv[1].startswith('-'):
    sys.exit(__doc__)
OAI = 'https://oai-pmh.riksarkivet.se/OAI?verb=GetRecord&metadataPrefix=oai_ape_ead&identifier='
AGENT = {'User-Agent': 'church-books/1.0'}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=60) as r:
        return r.read().decode('utf-8', 'replace')


if sys.argv[1] == 'find':
    text = ' '.join(sys.argv[2:])
    found = {}
    for offset in (0, 100, 200):
        raw = get('https://data.riksarkivet.se/api/records?' + urllib.parse.urlencode({'text': text, 'max': 100, 'offset': offset}))
        for ref, rest in re.findall(r'"referenceCode":\s*"(SE/[A-ZÅÄÖ]+/\d+)([^"]*)"', json.dumps(json.loads(raw), ensure_ascii=False)):
            found[ref] = found.get(ref, 0) + 1
    for ref, n in sorted(found.items(), key=lambda x: -x[1])[:8]:
        try:
            title = re.search(r'<unittitle[^>]*>([^<]+)', get(OAI + urllib.parse.quote(ref)))
        except urllib.error.HTTPError:
            continue  # not an archive of its own
        print(f"{ref:<18} {title[1].strip() if title else '?'}")
    sys.exit()

code = sys.argv[1]
series = sys.argv[2].upper() if len(sys.argv) > 2 else ''
lo, hi = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 9999)
xml = get(OAI + urllib.parse.quote(code))
if '<error' in xml:
    sys.exit('No such archive: ' + code)
shown = 0
for part in re.split(r'(?=<c[ >])', xml)[1:]:
    if 'level="volym"' not in part:
        continue
    text = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', part)).strip().replace(' Post i NAD', '')
    ref = re.search(r'<unitid[^>]*>([^<]+)</unitid>', part)
    name = (ref[1] if ref else '').replace(code + '/', '').strip()
    text = text.replace(ref[1].strip() if ref else '', '').strip()  # its number can look like a year
    years = [int(y) for y in re.findall(r'\b(1[5-9]\d\d)\b', text)]
    if series and not name.upper().startswith(series):
        continue
    if len(sys.argv) > 4 and not years:
        continue
    if years and not (min(years[:2]) <= hi and max(years[:2]) >= lo):
        continue
    vid = re.search(r'bildvisning/([A-Z0-9]+)', part)
    print(f"{vid[1] if vid else '(no scan)':<10} {name:<12} {text[:110]}")
    shown += 1
print(shown, 'volumes')
