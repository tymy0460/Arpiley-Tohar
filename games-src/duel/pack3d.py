"""מכניס את הדו־קרב למשחק: python3 pack3d.py <תיקיית המשחק> (אחרי ./build3d.sh <תיקייה>/duel.js). כפתור במסך הראשי, והקובץ הגדול נטען רק בלחיצה.
עם --only: עותק שנפתח ישר בדו־קרב."""
import re, shutil, sys, pathlib
d = pathlib.Path(sys.argv[1]); s = (d / 'game.js').read_text()
if ',free(' not in s and '}free(' not in s:
    m = re.findall(r'climb\((\w),(\w)\)\{let \w=\w+\(\2\.t\*13\);return (\w+)\(\1,', s); assert len(m) == 1, m
    i, t, f = m[0]; s = s.replace(f'climb({i},{t}){{', f'free({i},{t}){{return {f}({i},{t}.po)}},climb({i},{t}){{', 1); (d / 'game.js').write_text(s)
h = (d / 'index.html').read_text()
m = re.search(r'<script src="fps\.js(\?v=\w+)?"></script>', h); assert m
if '--only' in sys.argv: x = '' if 'duel.js' in h else '<script>window.__duelGo=1</script><script src="duel.js"></script>'
else: x = '' if 'dukrav.js' in h else f'<script src="dukrav.js{m[1] or ""}"></script>'; shutil.copy(pathlib.Path(__file__).parent / 'dukrav.js', d)
if x: (d / 'index.html').write_text(h.replace(m[0], m[0] + x, 1))
