/* במסך הפתיחה: גוררים עם האצבע או עם העכבר, והמצלמה מסתובבת סביב הגיבור. בתוך המשחק הגרירה כבר קיימת */
(() => {
  "use strict";
  for (const t of [document.getElementById("title"), document.getElementById("u7")]) { if (!t) continue;
  const orb = window.__orb = window.__orb || { y: 0, p: 0 }; let id = null, x = 0, y = 0;
  t.style.touchAction = "none"; t.style.cursor = t.id === "u7" ? "" : "grab";
  t.addEventListener("pointerdown", e => {
    if (id !== null || e.button > 0 || e.target.closest("button,a,input")) return;
    id = e.pointerId; x = e.clientX; y = e.clientY; t.setPointerCapture(id); t.style.cursor = "grabbing";
  });
  t.addEventListener("pointermove", e => {
    if (e.pointerId !== id) return;
    orb.y -= (e.clientX - x) * .009; orb.p = Math.max(-.05, Math.min(.45, orb.p + (e.clientY - y) * .004)); x = e.clientX; y = e.clientY;
  });
  const end = e => { if (e.pointerId === id) { id = null; t.style.cursor = t.id === "u7" ? "" : "grab"; } };
  t.addEventListener("pointerup", end); t.addEventListener("pointercancel", end);
  }
})();

/* אצבע שנייה (כשהראשונה על הג׳ויסטיק) לא יוצרת "לחיצה" בטלפון. לכן מפעילים כאן את הכפתור בעצמנו */
(() => {
  "use strict";
  let last = null, at = 0;
  addEventListener("pointerdown", e => {
    if (e.pointerType !== "touch" || e.isPrimary) return;
    const b = e.target.closest?.("button"); if (!b || b.closest("#pad")) return; /* לשלט יש טיפול משלו */
    e.preventDefault(); last = null; b.click(); last = b; at = Date.now();
  }, true);
  /* דפדפן שכן שולח לחיצה לאצבע שנייה לא יפעיל את הכפתור פעמיים */
  addEventListener("click", e => { if (e.isTrusted && last && Date.now() - at < 700 && last.contains(e.target)) { e.stopImmediatePropagation(); last = null; } }, true);
})();
