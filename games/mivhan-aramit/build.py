# מרכיב קובץ אחד עצמאי (index.html) מהמילים, הקוד והעיצוב, כולל הגופנים.   python3 build.py
import base64, pathlib
here = pathlib.Path(__file__).parent
fonts = here / "../../fonts"
css = ""
for fam, name, w in [("T", "frank-ruhl-libre", 900), ("T", "frank-ruhl-libre", 700), ("U", "assistant", 600), ("U", "assistant", 700)]:
    for sub, rng in [("hebrew", "U+0591-05F4,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F"), ("latin", "U+0000-00FF,U+2000-206F,U+2713-2714")]:
        b = base64.b64encode((fonts / f"{name}-{sub}-{w}-normal.woff2").read_bytes()).decode()
        css += f"@font-face{{font-family:{fam};font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b});unicode-range:{rng}}}\n"
read = lambda f: (here / f).read_text(encoding="utf-8")
html = f"""<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>מבחן הארמית</title>
<meta name="claude:search" content="משחק מבחן על 30 מילים בארמית של הגמרא. עונים על שאלות עם ארבע תשובות, אוספים אבני חן באוצר ומקבלים ציון מתוך 100.">
<meta name="robots" content="noindex">
<style>{css}{read("style.css")}</style></head>
<body><main id="app"></main><canvas id="fx" aria-hidden="true"></canvas>
<script>
{read("words.js")}{read("game.js")}</script></body></html>
"""
(here / "index.html").write_text(html, encoding="utf-8")
print(len(html), "bytes")
