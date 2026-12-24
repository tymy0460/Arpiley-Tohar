/* 1. מי שמגיע מדף הברקוד מביא איתו את ההתקדמות שלו (רק אם כאן עוד לא התחילו לשחק).
   2. עדכון חדש למשחק נכנס לבד: במסך הפתיחה מיד, ובאמצע משחק מופיע כפתור בתפריט. */
(() => {
  "use strict";
  const KEY = "mishakodesh-aramit-big-7", m = /^#s=([\w-]{8,60000})$/.exec(location.hash);
  const ok = (v, d) => typeof v === "number" ? isFinite(v) : typeof v === "boolean" || v === null ? true : typeof v === "string" ? /^[\w\u0590-\u05FF .,'"׳״-]{0,60}$/.test(v) : !!v && typeof v === "object" && d < 4 && Object.entries(v).every(([k, x]) => k !== "__proto__" && ok(k, 0) && ok(x, d + 1));
  const raw = q => atob(q.replace(/-/g, "+").replace(/_/g, "/"));
  const put = text => {
    const o = JSON.parse(text), old = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!o || Array.isArray(o) || !ok(o, 0) || !Array.isArray(o.done) || (old && (old.seen || old.pts > 0))) return false;
    localStorage.setItem(KEY, JSON.stringify(o)); return true;
  };
  if (m) {
    try { put(decodeURIComponent(escape(raw(m[1])))); } catch { /* קישור פגום: מתחילים כרגיל */ }
    try { history.replaceState(null, "", location.pathname + location.search); } catch { /* לא חיוני */ }
  }
  /* באייפון למשחק המותקן יש זיכרון נפרד. install.js השאיר לו את ההתקדמות בעוגייה, והיא נמחקת כאן */
  const ck = navigator.standalone === true && /(?:^|; )mk_go=([\w-]+)/.exec(document.cookie);
  if (ck) (async () => {
    document.cookie = "mk_go=; path=" + location.pathname + "; max-age=0";
    const b = Uint8Array.from(raw(ck[1]), c => c.charCodeAt(0));
    if (put(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text())) location.reload();
  })().catch(() => {});

  const mine = window.__v; if (!mine || window.__lp) return;
  let btn = null, busy = false;
  const load = v => { try { if (sessionStorage.getItem("mk-up") === v) return false; sessionStorage.setItem("mk-up", v); } catch { return false; } location.reload(); return true; };
  async function look() {
    if (busy || document.hidden || window.__rc) return; /* טלפון שמשמש שלט לא נטען מחדש באמצע */ busy = true;
    try {
      const r = await fetch("v.txt?" + Date.now(), { cache: "no-store" }), v = r.ok ? (await r.text()).trim() : "";
      if (!/^[0-9a-f]{10}$/.test(v) || v === mine) return;
      const G = window.__G;
      if (!G || (G.mode === "title" && !document.getElementById("mp"))) { if (load(v)) return; }
      if (btn || !G || G.mode === "title") return;
      btn = document.createElement("button"); btn.className = "b go"; btn.dataset.f = ""; btn.textContent = "יש עדכון למשחק! לחצו לטעינה"; btn.style.cssText = "align-self:flex-start;min-height:44px;font-size:18px";
      btn.onclick = () => location.reload();
      document.getElementById("bar").after(btn);
      G.tell("יש עדכון חדש למשחק! הוא מחכה בתפריט.", "gold", 5000);
    } catch { /* אין אינטרנט כרגע */ } finally { busy = false; }
  }
  look(); setInterval(look, 60000);
  document.addEventListener("visibilitychange", look);
})();
