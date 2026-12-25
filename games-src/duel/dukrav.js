/* דו־קרב מילים: נכנסים אליו מהמפה (העמוד ליד כיכר נהרדעא) או מכרטיס המשחקים. הקובץ של הקרב (וגם three שבתוכו) נטען רק בכניסה הראשונה, כדי שהמשחק ייפתח מהר. */
(() => {
  "use strict";
  try { if (parent !== window && parent.__split) return; } catch { /* מסגרת זרה */ }
  const css = document.createElement("style"); css.textContent = "#title #dock #gw{flex-wrap:wrap}#title #dock #gw #rco{flex:1 1 40%;order:2;min-height:44px;padding:8px 12px;font-size:16px;border-radius:22px;white-space:nowrap}"; document.head.append(css);
  let st = 0; const say = x => { try { window.__G.tell(x); } catch { /* אין הודעות */ } };
  window.__dukrav = () => {
    if (window.__duel) return window.__duel.open(); if (st) return; st = 1; say("טוען את הקרב…");
    const s = document.createElement("script"), bad = () => { st = 0; s.remove(); say("הקרב לא נטען. נסו שוב"); }; s.src = "duel.js" + (window.__v ? "?v=" + window.__v : "");
    s.onload = () => { let n = 0; (function w() { if (window.__duel) { st = 0; window.__duel.open(); } else if (++n < 200) setTimeout(w, 50); else bad(); })(); };
    s.onerror = bad; document.head.append(s);
  };
})();
