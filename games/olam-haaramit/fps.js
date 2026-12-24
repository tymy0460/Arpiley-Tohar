/* מצב חלק: מכוון ל־60 תמונות בשנייה. מודד כל הזמן, ומוריד רק מה שצריך, מהכי פחות מורגש למורגש:
   1. ציור עודף (יותר פיקסלים ממה שיש למסך)  2. חדות  3. צפיפות העשב ומפת הצללים  4. רמת הגרפיקה, רק כשהיא על אוטומטי.
   מה שנמצא מתאים למחשב נשמר, ובכניסה הבאה מתחילים ממנו. כיבוי בהגדרות מחזיר בדיוק למקור. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id), get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v === "1"; } catch { return d; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* מצב פרטי */ } };
  /* בטלפון ובטאבלט הציור נשאר כמו במקור: שינויי חדות וצל באמצע משחק נראים שם כקרטוע */
  const TOUCH = matchMedia("(pointer:coarse)").matches;
  let on = !TOUCH && get("mk-60", true), meter = get("mk-fps", false), R = null, sc = null, n = 0, box = null, stamps = [], fps = 0, hint = "", soft = false;
  let stage = 0, dirty = false, wait = 90, good = 0, fails = 0, trial = null, stuck = false, started = false, qBase = 2, grass = null;
  const base = q => { const D = devicePixelRatio || 1; return q === 2 ? Math.min(Math.max(D, 1.35), 1.75) : q === 1 ? Math.min(Math.max(D, 1.1), 1.4) : 1; };
  const px = () => innerWidth * innerHeight * base(R.q) ** 2;
  /* נקודת הפתיחה: לא יותר מפיקסלי המסך, ולא יותר ממסך מלא רגיל (1920 על 1080) */
  const top = () => Math.min(1, (devicePixelRatio || 1) / base(R.q), Math.sqrt(2.1e6 / px()));
  const low = () => Math.min(top(), Math.max(.42, Math.sqrt(5.2e5 / px())));
  const key = () => "mk-60k:" + innerWidth + "x" + innerHeight;
  const setK = k => { R.k0 = Math.max(low(), Math.min(top(), k)); R.size(); };
  function applyStage(s) { stage = s; if (R.auto) { const q = Math.max(0, qBase - Math.max(0, s - 1)); if (q !== R.q) { R.set(q); dirty = true; } } thin(); }
  function thin() { if (!grass && sc) sc.traverse(o => { const g = o.geometry; if (g && g.isInstancedBufferGeometry && g.instanceCount >= 14000) grass = g; }); if (grass && stage === 1) grass.instanceCount = Math.min(grass.instanceCount, 30000); }
  function begin() {
    started = true; qBase = R.q; let s = null; try { s = JSON.parse(localStorage.getItem(key())); } catch { /* אין */ }
    if (s && s.k > 0) { applyStage(Math.min(3, s.s | 0)); setK(s.k); } else setK(top());
    wait = 60; stamps = [];
  }
  function stop() { stage = 0; started = false; stuck = false; trial = null; hint = ""; R.k0 = 1; if (R.auto) { R.set(qBase); } else R.size(); dirty = true; R.t.length = 0; }
  const keep = () => set(key(), JSON.stringify({ k: +(R.k0 || 1).toFixed(3), s: stage }));
  /* פעם בכ־40 תמונות: כמה באמת יצא, ומה הצעד הבא */
  function judge() {
    if (stuck) return;
    if (trial) { /* האם הצעד האחרון עזר? */
      const t = trial; trial = null; const helped = fps > t.fps * 1.06;
      if (t.up) { if (fps < 55) fails++; }
      else if (t.k) { miss = helped ? 0 : miss + 1; if (miss > 1 && fps < 55) { capped = fps > 27.5 && fps < 31.5; setK(top()); step(true); return; } }
    }
    if (fps < 55) { good = 0; step(false); }
    else if (fps >= 58.5 && (R.k0 || 1) < top() - .02 && fails < 2) { if (++good >= 9) { good = 0; trial = { fps, up: 1 }; setK((R.k0 || 1) * 1.1); wait = 20; keep(); } }
    else { good = 0; if (fps >= 55) keep(); }
  }
  let miss = 0, waitT = 0, capped = false;
  function step(skipPixels) {
    const k = R.k0 || 1;
    if (!skipPixels && !(miss > 1) && k > low() + .01) { trial = { fps, k }; setK(Math.min(k * .93, k * Math.pow(fps / 58, .62))); wait = 18; keep(); return; }
    if (stage < (R.auto ? 1 + qBase : 1)) { trial = { fps }; applyStage(stage + 1); miss = 0; wait = 30; keep(); return; }
    /* הגענו לסוף הסולם: נשארים כאן, ואומרים מה כנראה עוצר */
    stuck = true; if (capped && fps > 27.5 && fps < 31.5) { applyStage(0); setK(top()); } /* המגבלה בדפדפן ולא בציור: אין טעם לוותר על החדות */ keep(); if (!soft && fps > 27 && fps < 32) hint = "הדפדפן מגביל ל־30. כדאי לחבר לחשמל ולכבות \"חיסכון באנרגיה\" בדפדפן"; paint();
  }
  /* ── טלפון: 60 בגרפיקה הגבוהה, רק לפי בחירה בהגדרות ──
     בדיקה קצרה אחת מוצאת אם הטלפון מחזיק 60 וננעלת. אחרי הנעילה לא משנים כלום באמצע משחק. אם הטלפון לא מחזיק, חוזרים למצב הרגיל ואומרים. */
  const LV = [[1, 1], [1, 2], [.9, 2], [.8, 2]], ph = { on: TOUCH && get("mk-60p", false), lv: 0, lock: false, wait: 40, bad: 0, run: false, note: "" };
  try { const l = JSON.parse(localStorage.getItem("mk-60pl")); if (Number.isInteger(l) && LV[l]) { ph.lv = l; ph.lock = true; } } catch { /* אין */ }
  const phSet = () => { R.k0 = LV[ph.lv][0]; R.size(); ph.wait = 40; stamps = []; };
  function phStart() { ph.run = true; ph.auto = R.auto; ph.q = R.q; R.auto = false; if (R.q !== 2) { R.set(2); dirty = true; } phSet(); if (!ph.lock) say("בודק אם הטלפון מחזיק 60. שחקו כמה שניות"); }
  function phStop(why) { ph.on = ph.run = ph.lock = false; ph.lv = ph.bad = 0; ph.note = why || ""; set("mk-60p", "0"); try { localStorage.removeItem("mk-60pl"); } catch { /* מצב פרטי */ } R.k0 = 1; R.auto = ph.auto; if (R.q !== ph.q) { R.set(ph.q); dirty = true; } else R.size(); R.t.length = 0; if (why) say(why); }
  const say = x => { try { window.__G.tell(x); } catch { /* אין הודעות */ } };
  function phTick() {
    if (!ph.run) return phStart(); if (R.q !== 2) { ph.q = R.q; ph.auto = R.auto; return phStop(); } /* בחרו רמת גרפיקה אחרת בהגדרות */
    if (window.__G.mode !== "play") { ph.wait = 40; stamps = []; return; }
    if (ph.wait > 0) { if (--ph.wait === 0) stamps = []; return; }
    const need = ph.lock ? 300 : 75; if (stamps.length < need) return;
    const v = (stamps.length - 1) * 1000 / (stamps[stamps.length - 1] - stamps[0]); stamps = [];
    if (!ph.lock) {
      if (v >= 56) { ph.lock = true; ph.note = ""; set("mk-60pl", String(ph.lv)); say("60 FPS פועל"); return; }
      if (ph.lv < LV.length - 1) { ph.lv++; phSet(); } else phStop(v > 28.5 && v < 31.5 ? "הטלפון נשאר על 30. אם חיסכון בסוללה דלוק, כבו אותו ונסו שוב" : "הטלפון הזה לא מחזיק 60 בגרפיקה הגבוהה. חזרנו למצב הרגיל");
    } else if (v < 50) { if (++ph.bad > 2) { ph.bad = 0; if (ph.lv < LV.length - 1) { ph.lv++; set("mk-60pl", String(ph.lv)); phSet(); } else phStop("הטלפון התחמם או עמוס, חזרנו למצב הרגיל"); } } else ph.bad = 0;
  }
  function hook() {
    R = window.__G && window.__G.R; if (!R || !R.r) return void setTimeout(hook, 300);
    try { const gl = R.r.getContext(), e = gl.getExtension("WEBGL_debug_renderer_info"); soft = /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { /* לא ידוע */ }
    const draw = R.draw.bind(R), render = R.r.render.bind(R.r); let skip = false;
    addEventListener("resize", () => { if (on && started) { stuck = false; wait = 40; setTimeout(() => on && setK(R.k0 || 1), 60); } });
    R.draw = (s, ...a) => {
      sc = s; n++; const now = performance.now();
      if (stamps.length && now - stamps[stamps.length - 1] > 1500) stamps = [];
      stamps.push(now); if (stamps.length > (ph.on ? 301 : 41)) stamps.shift();
      /* 40 תמונות, או שנייה וחצי במחשב איטי */
      const span = now - stamps[0], full = stamps.length > 40 || (stamps.length > 3 && span > 1500);
      if (full) fps = (stamps.length - 1) * 1000 / span;
      if (on && !window.__rc) {
        if (!started) begin(); R.t.length = 0; /* המנגנון הישן מכוון ל־30 בלבד */
        if (wait > 0) { if (!waitT) waitT = now; if (--wait <= 0 || now - waitT > 1200) { wait = 0; waitT = 0; stamps = []; } } else if (full) { judge(); stamps = []; }
      }
      if (ph.on && !window.__rc) phTick();
      skip = ph.run ? LV[ph.lv][1] === 2 && n % 2 !== 0 : on && n > 30 && n % (stage ? 3 : 2) !== 0;
      /* טלפון בחיסכון בסוללה מוגבל ל־30 בדיוק: זה לא עומס, ואסור לטשטש בגלל זה */
      if (TOUCH && a[0] > 0.030 && a[0] < 0.0365) a[0] = 0.030;
      let r; try { r = draw(s, ...a); } finally { skip = false; }
      if (dirty) { dirty = false; setTimeout(thin); return true; } return r;
    };
    R.r.render = (...a) => { if (skip) R.r.shadowMap.needsUpdate = false; return render(...a); };
    if (soft) { hint = "הדפדפן מצייר בלי כרטיס המסך. בהגדרות הדפדפן, תחת \"מערכת\": להפעיל \"האצת חומרה\" ולהפעיל מחדש"; }
  }
  function paint() {
    if (!meter) { if (box) { box.remove(); box = null; } return; }
    if (!box) { box = document.createElement("div"); box.id = "fpsb"; box.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:95;pointer-events:none;background:#000b;color:#7dffb0;font:700 16px/1.25 Arial,sans-serif;padding:6px 9px;border-radius:8px;max-width:300px"; document.body.append(box); }
    const st = stamps, v = st.length > 5 ? Math.round((st.length - 1) * 1000 / (st[st.length - 1] - st[0])) : Math.round(fps);
    box.innerHTML = `<div dir="ltr">${v || "–"} FPS</div>${hint ? `<small dir="rtl" style="color:#ffe27a;font-weight:400">${hint}</small>` : ""}`;
  }
  setInterval(paint, 1000);
  /* בלי כרטיס מסך אין דרך להגיע ל־60, לכן אומרים את זה פעם אחת גם בלי המד */
  setTimeout(function say() { if (!R) return void setTimeout(say, 3000); if (soft && on && !get("mk-soft", false) && window.__G.tell && window.__G.mode === "play") { set("mk-soft", "1"); window.__G.tell(hint); } else if (soft) setTimeout(say, 3000); }, 6000);
  function inject() {
    const s = document.querySelector("#menu .ls.st"); if (!s || $("f60")) return;
    const make = (id, title, state, flip) => { const b = document.createElement("button"); b.id = id; b.dataset.f = ""; const pt = () => { b.innerHTML = `<b>${title}</b><small>${state() ? "פועל" : "כבוי"}</small>`; }; b.onclick = () => { flip(); pt(); }; pt(); return b; };
    const all = [make("f60", "מצב חלק 60 FPS", () => on, () => { on = !on; set("mk-60", on ? "1" : "0"); if (R) { if (on) { stuck = false; started = false; } else stop(); } }), make("fpm", "הצגת מספר הפריימים", () => meter, () => { meter = !meter; set("mk-fps", meter ? "1" : "0"); paint(); })];
    if (TOUCH) all[0] = make("f60", "גרפיקה גבוהה ב־60 FPS", () => ph.on, () => { if (ph.on) { if (ph.run) phStop(); else { ph.on = false; set("mk-60p", "0"); } } else { ph.on = true; ph.lock = false; ph.lv = ph.bad = 0; set("mk-60p", "1"); } });
    s.append(...all);
  }
  const m = $("menu"); if (m) new MutationObserver(inject).observe(m, { childList: true, subtree: true });
  window.__fps = { get phone() { return { on: ph.on, lv: ph.lv, lock: ph.lock, run: ph.run, note: ph.note }; }, get now() { return { fps: Math.round(fps * 10) / 10, k: R && R.k0, q: R && R.q, stage, stuck, on, soft, w: R && R.G.width, h: R && R.G.height }; } };
  hook();
})();
/* שומר הצבעים: בטלפון עמוס תמונת הקרקע יכולה להתרוקן בכרטיס המסך, ואז הקרקע והדשא לבנים.
   בודקים שורה קטנה מתוכה מול הקובץ, ואם היא לא נכונה טוענים אותה מחדש. */
(() => {
  "use strict";
  const LV = 4, st = {}; let turn = 0, fb = null, fixed = 0;
  /* השורה האמצעית של התמונה בהקטנה, כפי שהיא צריכה להיות */
  const row = im => { const w = im.width >> LV, h = im.height >> LV, c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, w, h); return { w, y: h >> 1, d: g.getImageData(0, h >> 1, w, 1).data }; };
  const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4) / 3; };
  const flat = d => { let a = 255, b = 0; for (let i = 0; i < d.length; i++) if (i % 4 < 3) { a = Math.min(a, d[i]); b = Math.max(b, d[i]); } return b - a < 12; };
  const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = u; });
  function read(R, t, w, y) {
    const gl = R.r.getContext(), p = R.r.properties.get(t); if (!p || !p.__webglTexture || gl.isContextLost()) return null;
    const old = gl.getParameter(gl.FRAMEBUFFER_BINDING), px = new Uint8Array(w * 4); fb = fb && gl.isFramebuffer(fb) ? fb : gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p.__webglTexture, LV);
    const good = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; if (good) gl.readPixels(0, y, w, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, old); return good ? px : null;
  }
  async function heal(t, s) {
    s.busy = true; s.n++; fixed++;
    try {
      const im = await load(s.src + (s.src.startsWith("data:") || s.src.startsWith("blob:") ? "" : (s.src.includes("?") ? "&" : "?") + "r=" + s.n)).catch(() => load(s.src)), k = s.n > 2 ? .5 : 1, c = document.createElement("canvas");
      c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      const e = row(c); if (!flat(e.d)) { s.want = e; t.dispose(); t.image = c; t.needsUpdate = true; }
    } catch { /* אין רשת: ננסה שוב */ }
    s.busy = false;
  }
  function check() {
    const G = window.__G, R = G && G.R; if (!R || !R.r || document.hidden || window.__rc) return;
    const k = ["uG", "uL", "uG", "uM"][turn++ % 4], t = G.U[k].value; if (!t || !t.image || !t.image.width) return;
    let s = st[k]; if (!s) { const src = t.image.currentSrc || t.image.src; if (!src) return; s = st[k] = { src, n: 0, want: row(t.image) }; }
    if (s.busy || s.n > 6) return; if (flat(s.want.d)) return void heal(t, s);
    const px = read(R, t, s.want.w, s.want.y); if (px && diff(px, s.want.d) > 40) heal(t, s);
  }
  /* צפוף בהתחלה, ואחר כך פעם בכמה שניות: בדיקה אחת קטנה בכל פעם */
  let n = 0; (function go() { try { check(); } catch { /* הדפדפן לא מאפשר לקרוא: משאירים */ } setTimeout(go, ++n < 12 ? 900 : 4000); })();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { n = 0; for (const k in st) st[k].n = Math.min(st[k].n, 2); } });
  window.__tex = { get fixed() { return fixed; }, read: k => { const s = st[k]; return s && diff(read(window.__G.R, window.__G.U[k].value, s.want.w, s.want.y), s.want.d); } };
})();
