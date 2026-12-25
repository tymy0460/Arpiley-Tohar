/* כרטיסים חיים: הכרטיס שעומדים עליו (עכבר, מקשים או שלט) גדל ומראה כמה שניות מתוך המשחק. בטלפון: הכרטיס שבאמצע המסך. קובץ אחד קטן נטען רק כשמגיעים אליו. */
(() => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion:reduce)").matches || (navigator.connection && navigator.connection.saveData)) return;
  const T = matchMedia("(pointer:coarse)").matches, css = document.createElement("style");
  css.textContent = `.sh.gm button{position:relative;transition:transform .2s cubic-bezier(.2,.9,.3,1.2),box-shadow .2s}.sh.gm .pc{position:relative;display:block;overflow:hidden}.sh.gm .pc video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .2s}.sh.gm .pc video.on{opacity:1}
.sh.gm button.lv{z-index:4;border-color:#ffc531;transform:scale(${T ? 1.05 : 1.34});box-shadow:0 14px 34px #000b}`;
  document.head.append(css);
  const v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.preload = "auto"; v.tabIndex = -1;
  v.onplaying = () => v.classList.add("on");
  const bad = new Set(); let cur = null, want = null, tm = 0;
  v.onerror = () => { if (cur) bad.add(cur.dataset.g); v.classList.remove("on"); };
  const off = () => { if (!cur) return; cur.classList.remove("lv"); v.pause(); v.classList.remove("on"); v.remove(); cur = null; };
  const show = c => {
    if (c === cur) return; off(); if (!c || !c.isConnected) return; cur = c;
    const pane = document.getElementById("pane").getBoundingClientRect(), r = c.getBoundingClientRect(), g = r.width * .2;
    c.style.transformOrigin = (r.right + g > pane.right ? "100%" : r.left - g < pane.left ? "0%" : "50%") + " " + (r.top - r.height * .2 < pane.top ? "0%" : r.bottom + r.height * .2 > pane.bottom ? "100%" : "50%");
    c.classList.add("lv"); if (bad.has(c.dataset.g)) return;
    c.querySelector(".pc").append(v); v.src = "p/v_" + c.dataset.g + ".mp4" + (window.__v ? "?v=" + window.__v : ""); const q = v.play(); if (q) q.catch(() => { /* הדפדפן לא מרשה: נשארת התמונה */ });
  };
  const ask = (c, d) => { if (c === want) return; want = c; clearTimeout(tm); tm = setTimeout(() => show(want), d); };
  const menu = () => document.getElementById("menu"), open = () => { const m = menu(); return m && m.classList.contains("on") && !document.hidden; };
  const mid = () => { const p = document.getElementById("pane").getBoundingClientRect(), y = p.top + p.height * .42; let b = null, d = 1e9; for (const c of document.querySelectorAll("#pane .sh.gm button")) { const r = c.getBoundingClientRect(); if (r.top < p.top - 30 || r.top > p.bottom - 60) continue; const k = Math.abs(r.top + r.height / 2 - y) + (r.left > p.left + p.width / 2 ? 0 : 1); if (k < d) d = k, b = c; } return b; };
  const card = e => e && e.closest ? e.closest("#pane .sh.gm button") : null;
  const go = () => {
    if (!menu()) return setTimeout(go, 300);
    if (T) { let s = 0; document.addEventListener("scroll", e => { if (e.target.id === "pane") { clearTimeout(s); s = setTimeout(() => { if (open()) ask(mid(), 60); }, 160); } }, true); }
    else menu().addEventListener("pointermove", e => { const c = card(e.target); if (c || cur && !cur.contains(document.activeElement)) ask(c, 140); });
    menu().addEventListener("focusin", e => { const c = card(e.target); if (!T || c) ask(c, 160); });
    new MutationObserver(() => { if (!open()) { ask(null, 0); return; } if (want && !want.isConnected) want = null; if (cur && !cur.isConnected) off(); if (T && !want && document.querySelector("#pane .sh.gm")) ask(mid(), 500); }).observe(menu(), { attributes: true, attributeFilter: ["class"], childList: true, subtree: true });
    document.addEventListener("visibilitychange", () => { if (document.hidden) { want = null; off(); } });
  };
  go();
})();
