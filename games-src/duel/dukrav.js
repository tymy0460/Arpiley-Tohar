/* דו־קרב מילים: כפתור במסך הראשי. הקובץ של הקרב (וגם three שבתוכו) נטען רק בלחיצה הראשונה, כדי שהמשחק ייפתח מהר כמו קודם. */
(() => {
  "use strict";
  try { if (parent !== window && parent.__split) return; } catch { /* מסגרת זרה */ }
  const css = document.createElement("style"); css.textContent = "#title #dock #gw{flex-wrap:wrap}#title #dock #gw #dub,#title #dock #gw #rco{flex:1 1 40%;order:2;min-height:44px;padding:8px 12px;font-size:16px;border-radius:22px;white-space:nowrap}#title #dock #gw #dub{color:#2a1236;font-weight:800;border:1px solid #fff3b0;background:linear-gradient(#ffd76a,#ffab2e)}#gw #dub:disabled{opacity:.75}"; document.head.append(css);
  let st = 0, b;
  const go = () => {
    if (window.__duel) return window.__duel.open(); if (st) return; st = 1; b.disabled = true; b.textContent = "טוען את הקרב…";
    const s = document.createElement("script"); s.src = "duel.js" + (window.__v ? "?v=" + window.__v : "");
    const end = x => { st = 0; b.disabled = false; b.textContent = x; };
    s.onload = () => { let n = 0; (function w() { if (window.__duel) { end("דו־קרב מילים"); window.__duel.open(); } else if (++n < 200) setTimeout(w, 50); else end("לא נטען. נסו שוב"); })(); };
    s.onerror = () => { s.remove(); end("לא נטען. נסו שוב"); }; document.head.append(s);
  };
  const put = () => { const g = document.querySelector("#title #gw"); if (!g || !window.__G) return setTimeout(put, 200); b = document.createElement("button"); b.type = "button"; b.id = "dub"; b.className = "b"; b.dataset.f = ""; b.textContent = "דו־קרב מילים"; b.onclick = go; g.append(b); };
  put();
})();
