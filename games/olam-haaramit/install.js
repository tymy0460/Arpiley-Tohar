/* התקנה למסך הבית. מי שפותח את הברקוד בטלפון רואה קודם את חלון ההתקנה, ומי שכבר התקין נכנס ישר למשחק */
(() => {
  "use strict";
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const touch = matchMedia("(pointer:coarse)").matches, app = navigator.standalone === true || ["fullscreen", "standalone"].some(m => matchMedia(`(display-mode:${m})`).matches) && !document.fullscreenElement;
  const inside = /; wv\)|FBAN|FBAV|Instagram|Line\//.test(ua); /* דפדפן שבתוך אפליקציה אחרת לא יודע להתקין */
  const KEY = "mk-install", KEEP = "mishakodesh-aramit-big-7", clean = () => { try { history.replaceState(null, "", location.pathname + location.search); } catch { /* לא חיוני */ } };
  let ask = null, box = null, chip = null;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; if (box) draw(); });
  addEventListener("appinstalled", () => { ask = null; remember("done"); if (box) draw("done"); if (chip) chip.remove(); });
  const remember = v => { try { localStorage.setItem(KEY, JSON.stringify({ v, t: Date.now() })); } catch { /* לא חיוני */ } };
  const seen = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(() => app && fill()).catch(() => {}));

  /* במשחק מותקן קובץ הרקע מוריד את כל המשחק לטלפון, ורק את מה שהשתנה מאז הפעם הקודמת */
  async function fill() {
    const r = await navigator.serviceWorker.ready; await new Promise(f => setTimeout(f, 12000));
    r.active.postMessage("fill");
  }
  if (!touch || app) return;

  const css = document.createElement("style");
  css.textContent = `#ins{position:fixed;inset:0;z-index:90;display:grid;place-items:center;overflow:auto;background:radial-gradient(#5b3380,#180d21);color:#ffe9b8;font:500 18px/1.4 Heebo,Arial,sans-serif;padding:calc(14px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left));touch-action:pan-y}
#ins>div{width:min(420px,100%);display:grid;justify-items:center;text-align:center;gap:12px}#ins img{width:min(34vw,136px);border-radius:24%;box-shadow:0 8px 26px #0009}#ins h2{margin:0;font:400 31px/1.15 "Suez One",serif;color:#fff6dc}#ins p{margin:0}
#ins button{width:100%;min-height:52px;border-radius:14px;border:2px solid #d9a441;background:#361f4b;color:#ffe9b8;font:400 20px "Suez One",serif}#ins .go{min-height:66px;font-size:26px;background:linear-gradient(#d8942a,#a9651a);border-color:#ffe08a;color:#fff}
#ins ol{list-style:none;margin:0;padding:0;width:100%;display:grid;gap:8px;text-align:right}#ins li{display:flex;align-items:center;gap:12px;background:#2b193a;border:1px solid #59327b;border-radius:12px;padding:10px 13px}#ins li>i{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:10px;background:#fff6dc;color:#2a1638}#ins svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#ins small{display:block;color:#d9c08c;font-size:15px}
#insb{position:fixed;z-index:65;top:calc(12px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));min-height:44px;padding:4px 14px;border-radius:22px;border:1px solid #ffffff40;background:rgba(24,13,33,.72);color:#fff;font:500 13px Heebo,Arial,sans-serif}body:not(.title) #insb{display:none}
@media (max-height:480px){#ins>div{width:min(700px,100%);grid-template-columns:auto 1fr;column-gap:22px;text-align:right;justify-items:start}#ins img{grid-row:1/3;width:92px}#ins ol,#ins button{grid-column:1/3}#ins ol{grid-template-columns:repeat(3,1fr)}#ins li{padding:7px 9px;font-size:15px;line-height:1.25}#ins .go{min-height:54px}#ins h2{font-size:26px}#ins h2:has(+ol){grid-row:1/3;align-self:center}}`;
  document.head.append(css);
  const I = { share: '<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>', plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.500 12h7"/>'.replace("8.500", "8.5"), dots: '<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="4"/>', ok: '<path d="M5 13l5 5 9-11"/>', out: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>'.replace(/500/g, "5") };
  const li = (i, t, s = "") => `<li><i><svg viewBox="0 0 24 24" aria-hidden="true">${I[i]}</svg></i><span>${t}${s ? `<small>${s}</small>` : ""}</span></li>`;
  function draw(state) {
    let body, go = "";
    if (state === "done") body = "<p>המשחק על המסך שלכם. מעכשיו פותחים אותו מהסמל.</p>";
    else if (inside) body = `<p>כדי להתקין, פותחים את הדף בדפדפן הרגיל:</p><ol>${li("dots", "לוחצים על תפריט הדף", "שלוש הנקודות או סמל הדפדפן")}${li("out", ios ? "בוחרים <b>פתיחה ב־Safari</b>" : "בוחרים <b>פתיחה ב־Chrome</b>")}</ol>`;
    else if (ask) { body = "<p>נפתח ישר מהסמל, במסך מלא ובלי דפדפן.</p>"; go = '<button class="go" id="insgo">התקנה לטלפון</button>'; }
    else if (ios) body = `<ol>${li("share", "לוחצים על כפתור השיתוף", "לא רואים אותו? קודם לוחצים על ⋯")}${li("plus", "גוללים ובוחרים <b>הוספה למסך הבית</b>")}${li("ok", "לוחצים <b>הוספה</b> למעלה")}</ol>`;
    else body = `<ol>${li("dots", "פותחים את תפריט הדפדפן", "שלוש הנקודות למעלה")}${li("plus", "בוחרים <b>הוספה למסך הבית</b>", "או ״התקנת האפליקציה״")}${li("ok", "מאשרים <b>התקנה</b>")}</ol>`;
    box.innerHTML = `<div><img src="icon/192.png" alt=""><h2>${state === "done" ? "משחקודש הותקן!" : "מתקינים את משחקודש בטלפון"}</h2>${body}${go}<button id="insx">${state === "done" ? "להמשיך כאן" : "לשחק עכשיו בלי להתקין"}</button></div>`;
    box.querySelector("#insx").onclick = shut;
    const b = box.querySelector("#insgo");
    if (b) b.onclick = async () => { const a = ask; ask = null; a.prompt(); const c = await a.userChoice.catch(() => ({})); if (c.outcome === "accepted") draw("done"); else draw(); };
  }
  function open() {
    if (box) return;
    /* באייפון למשחק המותקן יש זיכרון נפרד. ההתקדמות נכנסת לכתובת של הסמל ועוברת איתו */
    if (ios) try { const o = JSON.parse(localStorage.getItem(KEEP)); if (o && (o.seen || o.pts > 0)) { const q = btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); if (q.length < 16000) history.replaceState(null, "", location.pathname + location.search + "#s=" + q); } } catch { /* מתחילים מההתחלה */ }
    box = document.createElement("div"); box.id = "ins"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "התקנת המשחק");
    for (const t of ["touchstart", "touchmove", "touchend", "pointerdown", "pointerup"]) box.addEventListener(t, e => e.stopPropagation());
    document.body.append(box); draw();
  }
  function shut() { box.remove(); box = null; if (/^#s=/.test(location.hash)) clean(); if (seen().v !== "done") remember("later"); }
  chip = document.createElement("button"); chip.id = "insb"; chip.textContent = "התקנה לטלפון"; chip.onclick = open; document.body.append(chip);
  const s = seen(), invite = /^#\d{6}$/.test(location.hash);
  if (!invite && s.v !== "done" && !(s.v === "later" && Date.now() - s.t < 3 * 864e5)) open();
})();
