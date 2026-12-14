# Adds the installable-app tags to every Divi Copilot AI page (public/) and to the page generators. Idempotent.
import glob, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TAGS = ('<link rel="manifest" href="/manifest.webmanifest">'
        '<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">'
        '<meta name="theme-color" content="#0b0c0c" media="(prefers-color-scheme: dark)">'
        '<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">'
        '<script src="/pwa.js" defer></script>\n')
SKIP = {'embed.html', 'stats.html'}
n = 0
for f in glob.glob(os.path.join(ROOT, 'public', '**', '*.html'), recursive=True):
    if os.path.basename(f) in SKIP: continue
    s = open(f).read()
    if 'manifest.webmanifest' in s or '</head>' not in s: continue
    open(f, 'w').write(s.replace('</head>', TAGS + '</head>', 1)); n += 1
for g in ['gen_guides.py', 'gen_states.py', 'gen_es_sell.py']:
    p = os.path.join(ROOT, 'tools', g); s = open(p).read()
    if 'manifest.webmanifest' in s: continue
    if '</head>' in s: open(p, 'w').write(s.replace('</head>', TAGS + '</head>', 1)); n += 1
    else: print('no </head> in', g)
print('updated', n)
