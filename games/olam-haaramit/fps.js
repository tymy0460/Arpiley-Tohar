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
  function hook() {
    R = window.__G && window.__G.R; if (!R || !R.r) return void setTimeout(hook, 300);
    try { const gl = R.r.getContext(), e = gl.getExtension("WEBGL_debug_renderer_info"); soft = /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { /* לא ידוע */ }
    const draw = R.draw.bind(R), render = R.r.render.bind(R.r); let skip = false;
    addEventListener("resize", () => { if (on && started) { stuck = false; wait = 40; setTimeout(() => on && setK(R.k0 || 1), 60); } });
    R.draw = (s, ...a) => {
      sc = s; n++; const now = performance.now();
      if (stamps.length && now - stamps[stamps.length - 1] > 1500) stamps = [];
      stamps.push(now); if (stamps.length > 41) stamps.shift();
      /* 40 תמונות, או שנייה וחצי במחשב איטי */
      const span = now - stamps[0], full = stamps.length > 40 || (stamps.length > 3 && span > 1500);
      if (full) fps = (stamps.length - 1) * 1000 / span;
      if (on && !window.__rc) {
        if (!started) begin(); R.t.length = 0; /* המנגנון הישן מכוון ל־30 בלבד */
        if (wait > 0) { if (!waitT) waitT = now; if (--wait <= 0 || now - waitT > 1200) { wait = 0; waitT = 0; stamps = []; } } else if (full) { judge(); stamps = []; }
      }
      skip = on && n > 30 && n % (stage ? 3 : 2) !== 0;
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
    s.append(...(TOUCH ? all.slice(1) : all));
  }
  const m = $("menu"); if (m) new MutationObserver(inject).observe(m, { childList: true, subtree: true });
  window.__fps = { get now() { return { fps: Math.round(fps * 10) / 10, k: R && R.k0, q: R && R.q, stage, stuck, on, soft, w: R && R.G.width, h: R && R.G.height }; } };
  hook();
})();
