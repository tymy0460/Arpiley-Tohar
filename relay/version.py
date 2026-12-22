#!/usr/bin/env python3
"""לפני כל העלאה של משחקודש: python3 relay/version.py
כותב מספר גרסה חדש ב-v.txt וב-index.html, וכך מי שהמשחק פתוח אצלו מקבל את העדכון."""
import hashlib, pathlib, re
d = pathlib.Path(__file__).resolve().parent.parent / "games/olam-haaramit"
p = d / "index.html"
html = re.sub(r'\?v=[0-9a-f]{10}', '', re.sub(r'__v="[0-9a-f]*"', '__v=""', p.read_text()))
h = hashlib.sha256(html.encode()); files = []
for f in sorted(x for x in d.rglob("*") if x.is_file() and x.name not in ("index.html", "v.txt", "files.txt")):
    b = f.read_bytes(); n = f.relative_to(d).as_posix(); h.update(n.encode()); h.update(b)
    if not n.startswith("m/"): files.append(f"{hashlib.sha256(b).hexdigest()[:10]} {n} {len(b)}")
v = h.hexdigest()[:10]
html = html.replace('__v=""', f'__v="{v}"')
html = re.sub(r'(<script src="[\w]+\.js)"', rf'\1?v={v}"', html)
p.write_text(html); (d / "files.txt").write_text("\n".join(files) + "\n"); (d / "v.txt").write_text(v + "\n"); print(v)
