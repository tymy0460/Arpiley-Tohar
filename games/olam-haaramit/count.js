/* כמה משחקים עכשיו. מספר בלבד: בלי שם, בלי חשבון ובלי שום פרט על מי שמשחק */
(() => {
  "use strict";
  if (!window.__site) return;
  const $ = i => document.getElementById(i), touch = matchMedia("(pointer:coarse)").matches;
  const base = (window.__relay || "wss://mishakodesh-play.netlify.app/play").replace(/^ws/, "http");
  let id = ""; try { id = sessionStorage.getItem("mk-count") || ""; } catch { /* לא חיוני */ }
  if (!id) { id = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(16).padStart(2, "0")).join(""); try { sessionStorage.setItem("mk-count", id); } catch { /* לא חיוני */ } }
  const css = document.createElement("style");
  css.textContent = `#lv{display:none;position:fixed;z-index:31;top:14px;right:14px;left:auto!important;align-items:center;gap:7px;min-height:44px;padding:4px 16px;border-radius:22px;border:1px solid #ffffff40;background:rgba(24,13,33,.72);color:#fff;font:500 14px Heebo,Arial,sans-serif;white-space:nowrap}
body.title #lv.on{display:flex}#lv i{width:9px;height:9px;border-radius:50%;background:#6fe07a}#lv b,#lvm b{font:400 20px "Suez One",serif}
#title #gw #lv{position:static;flex:0 0 auto;justify-content:center}#title #gw #rc{flex:1 1 0;min-width:0}
@media (max-height:480px){#title #gw #lv{min-height:40px;font-size:12px;padding:2px 10px}#title #gw #rc{flex:1.6 1 0;font-size:12px;padding-inline:8px}}
#lvm{margin:10px 4px;color:#ffe9b8}#lvm:empty{display:none}`;
  document.head.append(css);
  const chip = document.createElement("div"); chip.id = "lv"; chip.setAttribute("role", "status"); chip.innerHTML = "<i></i><b></b><span></span>";
  let n = 0, last = 0;
  const word = () => n === 1 ? "משחק עכשיו" : "משחקים עכשיו";
  const draw = () => { chip.children[1].textContent = n; chip.children[2].textContent = word(); chip.classList.toggle("on", n > 0); const m = $("lvm"); if (m && n) m.innerHTML = `<b>${n}</b> ${word()}`; };
  function place() { const g = $("gw"), r = $("rc"); if (touch && g && r && g.contains(r)) r.after(chip); else if (touch && g) g.append(chip); else document.body.append(chip); }
  async function tell() {
    if (document.hidden || window.__rc) return; last = Date.now();
    try { const r = await fetch(base + "?c=" + id, { cache: "no-store" }), j = await r.json(); n = j.n | 0; draw(); } catch { /* אין חיבור כרגע */ }
  }
  /* install.js מעביר את כפתור השלט למטה, ולכן ממקמים אחריו */
  addEventListener("DOMContentLoaded", () => { place(); const p = $("pane"); if (p) new MutationObserver(() => { const m = $("lvm"); if (m && !m.firstChild) draw(); }).observe(p, { childList: true }); });
  tell(); setInterval(tell, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - last > 5000) tell(); });
  addEventListener("pagehide", () => { fetch(base + "?bye&c=" + id, { keepalive: true }).catch(() => {}); });
  addEventListener("pageshow", e => { if (e.persisted) tell(); });
})();
