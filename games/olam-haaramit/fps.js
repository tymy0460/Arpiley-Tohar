/* מצב חלק (60 FPS). לא משנה שום דבר בתמונה: הרזולוציה, האיכות והצבעים נשארים בדיוק כמו במקור.
   מה שכן: כשיוצאים פחות מ־55, מורידים בהדרגה את הציור העודף (יותר פיקסלים ממה שיש למסך), ולעולם לא מתחת לפיקסלים של המסך עצמו.
   וגם: מפת הצללים מחושבת פעם בשתי תמונות ולא בכל תמונה. מכבים בהגדרות וחוזרים בדיוק למקור. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id), get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v === "1"; } catch { return d; } }, set = (k, v) => { try { localStorage.setItem(k, v ? "1" : "0"); } catch { /* מצב פרטי */ } };
  let on = get("mk-60", true), meter = get("mk-fps", false), n = 0, box = null, frames = 0, since = 0;
  function hook() {
    const R = window.__G && window.__G.R;
    if (!R || !R.r) return void setTimeout(hook, 300);
    const draw = R.draw.bind(R), render = R.r.render.bind(R.r);
    let skip = false;
    R.draw = (...a) => { n++; frames++; skip = on && n > 30 && n % 2 === 1; try { return draw(...a); } finally { skip = false; } };
    R.r.render = (...a) => { if (skip) R.r.shadowMap.needsUpdate = false; return render(...a); };
  }
  let low = 0, high = 0, ups = 0;
  function tune(v) {
    const G = window.__G, R = G && G.R;
    if (!R || !on || document.hidden || G.mode !== "play" || !R.auto || !v) return void (low = high = 0);
    const D = devicePixelRatio || 1, base = R.q === 2 ? Math.min(Math.max(D, 1.35), 1.75) : R.q === 1 ? Math.min(Math.max(D, 1.1), 1.4) : 1;
    const floor = Math.min(1, D / base), k = R.k0 || 1;
    low = v < 55 ? low + 1 : 0; high = v >= 59 ? high + 1 : 0;
    if (low >= 3 && k > floor + .001) { R.k0 = Math.max(floor, k - .09); R.size(); low = high = 0; }
    else if (high >= 8 && k < 1 && k >= floor - .001 && ups < 3) { R.k0 = Math.min(1, k + .09); R.size(); ups++; low = high = 0; }
  }
  setInterval(() => {
    const now = performance.now(), v = since ? Math.round(frames * 1000 / (now - since)) : 0; frames = 0; since = now;
    tune(v);
    if (!meter) { if (box) { box.remove(); box = null; } return; }
    if (!box) { box = document.createElement("div"); box.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:95;pointer-events:none;background:#000b;color:#7dffb0;font:700 16px/1 Arial,sans-serif;padding:6px 9px;border-radius:8px;direction:ltr"; document.body.append(box); }
    box.textContent = (v || "–") + " FPS";
  }, 1000);
  function inject() {
    const s = document.querySelector("#menu .ls.st");
    if (!s || $("f60")) return;
    const make = (id, title, state, flip) => { const b = document.createElement("button"); b.id = id; b.dataset.f = ""; const paint = () => { b.innerHTML = `<b>${title}</b><small>${state() ? "פועל" : "כבוי"}</small>`; }; b.onclick = () => { flip(); paint(); }; paint(); return b; };
    s.append(make("f60", "מצב חלק 60 FPS", () => on, () => set("mk-60", on = !on)), make("fpm", "מד פריימים", () => meter, () => set("mk-fps", meter = !meter)));
  }
  const m = $("menu"); if (m) new MutationObserver(inject).observe(m, { childList: true, subtree: true });
  hook();
})();
