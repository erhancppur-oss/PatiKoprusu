"""Builds the single-file game.

  python tools/build.py

Outputs:
  dist/index.html                  standalone browser build (open it, or serve dist/)
  app/src/main/assets/index.html   Android copy (WebView)
The Turkish dictionary (src/data/words.json, made by tools/make_words.py) is inlined as WORDS.
"""
import glob
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tpl = open(os.path.join(ROOT, 'src', 'template.html'), encoding='utf-8').read()
words = open(os.path.join(ROOT, 'src', 'data', 'words.json'), encoding='utf-8').read()
js = 'const WORDS = ' + words + ';\n'
js += '\n'.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(ROOT, 'src', 'js', '*.js'))))
js = js.replace('</script>', '<\\/script>')
html = tpl.replace('/*@@JS@@*/', js)
for out in (os.path.join(ROOT, 'dist', 'index.html'), os.path.join(ROOT, 'app', 'src', 'main', 'assets', 'index.html')):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    print('wrote', os.path.relpath(out, ROOT), len(html) // 1024, 'KB')
