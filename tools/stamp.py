#!/usr/bin/env python3
"""Stamp shared scripts and styles with a content hash (/site.css?v=ab12cd34) in every page.
A changed file gets a new address, so no browser or old service worker can pair a new page
with an old file. Run after editing public/*.css or public/*.js; test/stamp.test.js checks it."""
import glob, hashlib, os, re
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public')
H = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:8]
V = {os.path.basename(f): H(f) for f in glob.glob(P + '/*.css') + glob.glob(P + '/*.js') if os.path.basename(f) != 'sw.js'}
n = 0
for f in glob.glob(P + '/**/*.html', recursive=True):
    s = open(f, encoding='utf-8').read()
    t = re.sub(r'((?:src|href)=")/([\w-]+\.(?:css|js))(?:\?v=\w+)?"', lambda m: f'{m[1]}/{m[2]}?v={V[m[2]]}"' if m[2] in V else m[0], s)
    if t != s: open(f, 'w', encoding='utf-8').write(t); n += 1
print('stamped', n, 'pages')
