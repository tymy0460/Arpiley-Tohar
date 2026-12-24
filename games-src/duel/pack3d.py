"""מכין עותק של המשחק שנפתח ישר בדו־קרב: python3 pack3d.py <תיקיית עותק של games/olam-haaramit> (אחרי ./build3d.sh <תיקייה>/duel.js)"""
import re, sys, pathlib
d = pathlib.Path(sys.argv[1]); s = (d / 'game.js').read_text()
if ',free(' not in s and '}free(' not in s:
    m = re.findall(r'climb\((\w),(\w)\)\{let \w=\w+\(\2\.t\*13\);return (\w+)\(\1,', s); assert len(m) == 1, m
    i, t, f = m[0]; s = s.replace(f'climb({i},{t}){{', f'free({i},{t}){{return {f}({i},{t}.po)}},climb({i},{t}){{', 1); (d / 'game.js').write_text(s)
h = (d / 'index.html').read_text()
if 'duel.js' not in h:
    a = '<script src="fps.js"></script>'; assert a in h; (d / 'index.html').write_text(h.replace(a, a + '<script>window.__duelGo=1</script><script src="duel.js"></script>', 1))
