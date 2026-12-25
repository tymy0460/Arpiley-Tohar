/* מדידה אנונימית: כמה משחקים ואיך, לא מי. נשלחים מונים בלבד. אין שם, אין חשבון ואין מזהה קבוע;
   מה שצריך לזכור (למשל שכבר שיחקו היום) נשאר בטלפון עצמו. אפשר לכבות בהגדרות */
(() => {
  "use strict";
  if (!window.__site || window.__lp) return;
  const base = (window.__relay || "wss://mishakodesh-play.netlify.app/play").replace(/^ws/, "http"), KEY = "mk-stat", OFF = "mk-stat-off";
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* לא חיוני */ } };
  let off = !!get(OFF) || navigator.globalPrivacyControl === true;
  let mem = {}; try { mem = JSON.parse(get(KEY)) || {}; } catch { /* מתחילים מחדש */ }
  /* נשמר רק אחרי שהשרת ענה, כדי שמי שהגיע כשהשרת לא זמין ייספר בפעם הבאה */
  let heard = false; const keep = () => { if (heard && !off) put(KEY, JSON.stringify(mem)); }; mem.f ||= [];
  const c = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join("");
  const told = new Set(), queue = [], say = e => { if (!off && !told.has(e)) { told.add(e); queue.push(e); } };
  const once = e => { if (!off && !mem.f.includes(e)) { mem.f.push(e); keep(); say("f." + e); } };

  const ua = navigator.userAgent, ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), touch = matchMedia("(pointer:coarse)").matches;
  const app = navigator.standalone === true || ["fullscreen", "standalone"].some(m => matchMedia(`(display-mode:${m})`).matches) && !document.fullscreenElement;
  function source() {
    const f = (new URLSearchParams(location.search).get("from") || "").toLowerCase(); if (/^[a-z0-9-]{1,20}$/.test(f)) return f;
    if (/^#\d{6}$/.test(location.hash)) return "invite"; if (app) return "app";
    let h = ""; try { h = new URL(document.referrer).hostname; } catch { return "direct"; }
    for (const [k, r] of [["whatsapp", /whatsapp|wa\.me/], ["instagram", /instagram/], ["facebook", /facebook|fb\./], ["tiktok", /tiktok/], ["youtube", /youtu/], ["google", /google/], ["claude", /claude/], ["site", /tymy0460\.github\.io/]]) if (r.test(h)) return k;
    return "other";
  }
  function hello() {
    const d = new Date(), pad = n => String(n).padStart(2, "0"), day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, num = Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5), week = Math.floor((num + 4) / 7) /* מיום ראשון */;
    say("visit"); say("src." + source()); if (app) say("app");
    if (mem.day !== day) {
      say("day"); say("dev." + (ipad || (touch && Math.min(screen.width, screen.height) >= 600) ? "tablet" : touch ? "phone" : "computer"));
      say("os." + (/iPhone|iPod/.test(ua) || ipad ? "ios" : /Android/.test(ua) ? "android" : /Windows/.test(ua) ? "windows" : /Macintosh/.test(ua) ? "mac" : "other"));
      if (mem.week !== week) say("week"); if (mem.month !== day.slice(0, 7)) say("month");
      if (mem.first === undefined) { mem.first = num; say("new"); } else { const g = num - mem.first; if (g > 0) { say("ret." + (g >= 30 ? 30 : g >= 7 ? 7 : g >= 2 ? 2 : 1)); once("d2"); } }
      Object.assign(mem, { day, week, month: day.slice(0, 7) }); keep();
    }
    once("open");
  }

  let sec = 0, sum = 0, last = 0, touched = Date.now(), own = -1;
  const awake = () => !document.hidden && !window.__rc && Date.now() - touched < 240000;
  for (const t of ["pointerdown", "keydown", "touchstart"]) addEventListener(t, () => { const slept = !awake(); touched = Date.now(); if (slept) send(); }, { capture: true, passive: true });
  function look() { /* כל 5 שניות מסתכלים במצב המשחק */
    const G = window.__G; if (off || !G || document.hidden) return;
    const m = G.mode, S = G.S; if (m === "game") touched = Date.now();
    if (own < 0) own = S.own.length;
    if (m === "title" || m === "load" || !awake()) return;
    sec += 5; sum += 5; mem.sec = (mem.sec || 0) + 5; if (mem.sec % 30 === 0) keep();
    if (!told.has("hero")) { told.add("hero"); once("start"); }
    const h = G.HEROES[S.hero]; if (h) say("hero." + h.id);
    for (const n of [1, 5, 10, 20, 40]) if (sum >= n * 60) say("t." + n);
    for (const n of [5, 30]) if (mem.sec >= n * 60) once("t" + n);
    for (const n of [1, 3, 10]) if (S.done.length >= n) once("q" + n);
    if (S.own.length > own) { say("buy"); once("buy"); } own = S.own.length;
    if (document.getElementById('sh7') || m === "menu" && document.querySelector('#tabs [data-t="shop"].on')) { say("shop"); once("shop"); }
    if (m === "game") { const g = /games\/([a-z]+)\.html/.exec(document.querySelector("#gf iframe")?.src || ""); if (g) say("game." + g[1]); }
    if (window.__crew && [...window.__crew.values()].some(q => !q.s.g)) say("coop");
  }
  async function send(bye) {
    if (off || window.__rc || (!bye && !awake())) return; last = Date.now();
    const e = queue.splice(0, 40), s = sec; sec = 0;
    try { const r = await fetch(base + "/beat", { method: "POST", body: JSON.stringify({ c, s, e, ...(bye ? { bye: 1 } : {}) }), keepalive: !!bye }); if (!r.ok) throw 0; heard = true; keep(); }
    catch { if (!bye) { queue.unshift(...e); sec += s; } }
  }
  if (!off) hello();
  setTimeout(send, 1500); setInterval(look, 5000); setInterval(() => send(), 60000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) send(true); else { touched = Date.now(); if (Date.now() - last > 3000) send(); } });
  addEventListener("pagehide", () => { if (!document.hidden) send(true); });

  /* גילוי ומתג בהגדרות */
  const css = document.createElement("style");
  css.textContent = "#lvm{margin:12px 4px;font-size:15px;line-height:1.5}#lvm:empty{display:none}#lvm button{min-height:44px;padding:4px 14px;margin-inline-start:8px;border:1px solid;border-radius:12px;background:none;color:inherit;font:inherit}";
  document.head.append(css);
  function note() {
    const m = document.getElementById("lvm"); if (!m || m.firstChild) return;
    const t = document.createElement("span"), b = document.createElement("button"); b.type = "button"; b.dataset.f = "";
    const draw = () => { t.textContent = off ? "ספירת השימוש האנונימית כבויה." : "המשחק סופר שימוש באופן אנונימי, בלי שם ובלי פרטים אישיים."; b.textContent = off ? "הפעלה" : "כיבוי"; };
    b.onclick = () => { off = !off; put(OFF, off ? "1" : null); if (off) { queue.length = 0; put(KEY, null); mem = { f: [] }; } else hello(); draw(); };
    draw(); m.append(t, b);
  }
  addEventListener("DOMContentLoaded", () => { const p = document.getElementById("pane"); if (p) new MutationObserver(note).observe(p, { childList: true }); });
})();
