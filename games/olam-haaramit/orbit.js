/* במסך הפתיחה: גוררים עם האצבע או עם העכבר, והמצלמה מסתובבת סביב הגיבור. בתוך המשחק הגרירה כבר קיימת */
(() => {
  "use strict";
  const t = document.getElementById("title"); if (!t) return;
  const orb = window.__orb = { y: 0, p: 0 }; let id = null, x = 0, y = 0;
  t.style.touchAction = "none"; t.style.cursor = "grab";
  t.addEventListener("pointerdown", e => {
    if (id !== null || e.button > 0 || e.target.closest("button,a,input")) return;
    id = e.pointerId; x = e.clientX; y = e.clientY; t.setPointerCapture(id); t.style.cursor = "grabbing";
  });
  t.addEventListener("pointermove", e => {
    if (e.pointerId !== id) return;
    orb.y -= (e.clientX - x) * .009; orb.p = Math.max(-.05, Math.min(.45, orb.p + (e.clientY - y) * .004)); x = e.clientX; y = e.clientY;
  });
  const end = e => { if (e.pointerId === id) { id = null; t.style.cursor = "grab"; } };
  t.addEventListener("pointerup", end); t.addEventListener("pointercancel", end);
})();
