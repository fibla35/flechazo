#!/usr/bin/env python3
"""Regenerate the production self-contained HTML from editable HTML and JS sources."""
from pathlib import Path
p=Path(__file__).resolve().parent/'source'
html=(p/'index-editable.html').read_text(encoding='utf-8')
for name in ['core.js','game.js']:
 tag=f'<script src="{name}"></script>'
 assert html.count(tag)==1,tag
 html=html.replace(tag,'<script>'+ (p/name).read_text(encoding='utf-8')+'</script>')
(p/'index.html').write_text(html,encoding='utf-8')
print('OK:',p/'index.html')
