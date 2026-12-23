"""גימור צילומי: הילה סביב האור, חום עדין וגרעין"""
import sys, numpy as np
from PIL import Image, ImageFilter
src, dst, size = sys.argv[1], sys.argv[2], int(sys.argv[3])
i = Image.open(src).convert("RGB"); w = i.width; a = np.asarray(i, np.float32) / 255; hot = np.clip((a.max(2, keepdims=True) - .72) / .28, 0, 1) * a
glow = sum(np.asarray(Image.fromarray((hot * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(w * k)), np.float32) / 255 * g for k, g in ((.008, .30), (.03, .32), (.09, .42))) * np.array([1.05, .82, .52])
b = 1 - (1 - a) * (1 - np.clip(glow, 0, 1)); y, x = np.mgrid[0:w, 0:w] / w - .5; b *= (1 - .42 * np.clip((x * x + y * y) * 2, 0, 1) ** 1.3)[..., None]
if len(sys.argv) > 4: b = np.clip(b, 0, 1) ** np.array([.86, 1.06, 1.75])  # חימום הזריחה
b += np.random.default_rng(3).normal(0, .008, (w, w, 1)); Image.fromarray((np.clip(b, 0, 1) * 255).astype(np.uint8)).resize((size, size), Image.LANCZOS).save(dst, quality=90)
