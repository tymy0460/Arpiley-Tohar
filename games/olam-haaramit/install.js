/* התקנה למסך הבית. מי שפותח את הברקוד בטלפון רואה קודם את חלון ההתקנה, ומי שכבר התקין נכנס ישר למשחק */
(() => {
  "use strict";
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const touch = matchMedia("(pointer:coarse)").matches, app = navigator.standalone === true || ["fullscreen", "standalone"].some(m => matchMedia(`(display-mode:${m})`).matches) && !document.fullscreenElement;
  const inside = /; wv\)|FBAN|FBAV|Instagram|Line\//.test(ua); /* דפדפן שבתוך אפליקציה אחרת לא יודע להתקין */
  const KEY = "mk-install-2", KEEP = "mishakodesh-aramit-big-7";
  let ask = window.__ask || null, box = null, chip = null, state = "", part = 0, late = 0;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; if (box && state === "wait") draw("ready"); });
  addEventListener("appinstalled", () => { ask = null; remember("done"); if (box) draw("done"); if (chip) chip.remove(); });
  const remember = v => { try { localStorage.setItem(KEY, JSON.stringify({ v, t: Date.now() })); } catch { /* לא חיוני */ } };
  const seen = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(() => app && fill(12000)).catch(() => {}));
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.fill >= 0) { part = e.data.fill; if (box) bar(); } });

  /* במשחק מותקן קובץ הרקע מוריד את כל המשחק לטלפון, ורק את מה שהשתנה מאז הפעם הקודמת */
  async function fill(ms) {
    const r = await navigator.serviceWorker.ready; await new Promise(f => setTimeout(f, ms));
    r.active.postMessage("fill");
  }
  if (!touch || app) return;

  const css = document.createElement("style");
  css.textContent = `#ins{position:fixed;inset:0;z-index:90;display:grid;place-items:center;overflow:auto;background:radial-gradient(#5b3380,#180d21);color:#ffe9b8;font:500 18px/1.4 Heebo,Arial,sans-serif;padding:calc(14px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left));touch-action:pan-y}
#ins>div{width:min(420px,100%);display:grid;justify-items:center;text-align:center;gap:12px}#ins img{width:min(34vw,136px);border-radius:24%;box-shadow:0 8px 26px #0009}#ins h2{margin:0;font:400 31px/1.15 "Suez One",serif;color:#fff6dc}#ins p{margin:0}
#ins button{width:100%;min-height:52px;border-radius:14px;border:2px solid #d9a441;background:#361f4b;color:#ffe9b8;font:400 20px "Suez One",serif}#ins .go{display:grid;place-items:center;width:100%;text-decoration:none;border-radius:14px;border:2px solid;font-family:"Suez One",serif;min-height:66px;font-size:26px;background:linear-gradient(#d8942a,#a9651a);border-color:#ffe08a;color:#fff}
#ins ol{list-style:none;margin:0;padding:0;width:100%;display:grid;gap:8px;text-align:right}#ins li{display:flex;align-items:center;gap:12px;background:#2b193a;border:1px solid #59327b;border-radius:12px;padding:10px 13px}#ins li>i{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:10px;background:#fff6dc;color:#2a1638}#ins svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#ins small{display:block;color:#d9c08c;font-size:15px}
#insp{width:100%;height:20px;border-radius:20px;border:2px solid #d9a441;background:#180d21;overflow:hidden}#insp i{display:block;height:100%;width:0;background:linear-gradient(#ffd66b,#d8942a);transition:width .4s}
#gw{flex-wrap:wrap}#gw #insb{flex:1 0 100%;min-height:50px;border-radius:14px;border:2px solid #d9a441;background:#361f4b;color:#ffe9b8;font:400 20px "Suez One",serif}
#title #gw #rc{position:static;display:flex;flex:1 0 100%;justify-content:center}
@media (max-height:480px){#gw #insb,#title #gw #rc{flex:1 1 0;min-height:40px;font-size:15px}}
@media (pointer:coarse){#title.on{padding-top:calc(16px + env(safe-area-inset-top))!important}}
@media (max-height:480px){#ins>div{width:min(700px,100%);grid-template-columns:auto 1fr;column-gap:22px;text-align:right;justify-items:start}#ins img{grid-row:1/3;width:92px}#ins ol,#ins button,#ins a,#insp{grid-column:1/3}#ins ol{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}#ins li{padding:7px 9px;font-size:15px;line-height:1.25}#ins .go{min-height:54px}#ins h2{font-size:26px}#ins h2:has(+ol){grid-row:1/3;align-self:center}}`;
  document.head.append(css);
  const I = { share: '<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>', plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.500 12h7"/>'.replace("8.500", "8.5"), dots: '<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="4"/>', ok: '<path d="M5 13l5 5 9-11"/>', out: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>'.replace(/500/g, "5") };
  const li = (i, t, s = "") => `<li><i><svg viewBox="0 0 24 24" aria-hidden="true">${I[i]}</svg></i><span>${t}${s ? `<small>${s}</small>` : ""}</span></li>`;
  const bar = () => { const b = box && box.querySelector("#insp"); if (!b) return; b.firstChild.style.width = Math.round(part * 100) + "%"; box.querySelector("#inst").textContent = part < 1 ? `מוריד את המשחק… ${Math.round(part * 100)}%` : "כמעט מוכן, עוד כמה שניות…"; };
  const here = location.host + location.pathname;
  function draw(to) {
    if (state === "done" && to !== "done") return;
    state = to || ""; let head = "משחקודש", body, go = "", on = null;
    if (state === "done") { head = "משחקודש מותקן!"; body = "<p>הסמל מופיע במסך הבית תוך כמה שניות. מעכשיו פותחים את המשחק ממנו.</p>"; }
    else if (inside) {
      body = "<p>ההתקנה נעשית מהדפדפן הרגיל של הטלפון.</p>";
      go = `<a class="go" href="${ios ? "x-safari-https://" + here : `intent://${here}#Intent;scheme=https;package=com.android.chrome;end`}">להמשיך להתקנה</a>`;
    } else if (ios) {
      head = "משחקודש למסך הבית"; body = `<ol>${li("share", "<b>שיתוף</b>", "לא רואים? קודם לוחצים על ⋯")}${li("plus", "<b>הוספה למסך הבית</b>")}${li("ok", "<b>הוספה</b>")}</ol>`;
    } else if (state === "wait") body = '<p id="inst" aria-live="polite"></p><div id="insp"><i></i></div>';
    else if (state === "menu") body = `<p>הדפדפן הזה מתקין רק מהתפריט שלו:</p><ol>${li("dots", "פותחים את תפריט הדפדפן")}${li("plus", "<b>הוספה למסך הבית</b>", "או ״התקנת האפליקציה״")}</ol>`;
    else if (state === "ready") { body = "<p>הכול מוכן, נשאר רק לאשר.</p>"; go = '<button class="go" id="insgo">סיום ההתקנה</button>'; on = confirm; }
    else { body = "<p>המשחק יורד לטלפון עם סמל במסך הבית.</p>"; go = '<button class="go" id="insgo">התקנה לטלפון</button>'; on = begin; }
    box.innerHTML = `<div><img src="icon/192.png" alt=""><h2>${head}</h2>${body}${go}<button id="insx">${state === "done" ? "להמשיך כאן" : "לשחק עכשיו בלי להתקין"}</button></div>`;
    box.querySelector("#insx").onclick = shut; if (on) box.querySelector("#insgo").onclick = on; bar();
  }
  /* כרום מרשה להתקין רק אחרי נגיעה בדף וכחצי דקה בתוכו. בזמן הזה המשחק באמת יורד, ואז מופיע כפתור הסיום */
  async function begin() {
    if (ask) return confirm();
    draw("wait"); fill(0).catch(() => {}); clearTimeout(late); late = setTimeout(() => { if (state === "wait" && !ask) draw("menu"); }, 50000);
    if (typeof navigator.install === "function") try { await navigator.install(); draw("done"); remember("done"); } catch { /* לא נתמך כאן, או שבוטל: ממשיכים בדרך הרגילה */ }
  }
  async function confirm() {
    const a = ask; if (!a) return; ask = null; window.__ask = null;
    try { await a.prompt(); const c = await a.userChoice; if (c.outcome === "accepted") { remember("done"); draw("done"); fill(0).catch(() => {}); } else draw(); } catch { draw("menu"); }
  }
  /* באייפון המשחק המותקן מקבל את העוגיות של האתר, ודרכן את ההתקדמות */
  async function carry() {
    const t = localStorage.getItem(KEEP), o = t && JSON.parse(t); if (!o || !(o.seen || o.pts > 0)) return;
    const b = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
    const q = btoa(Array.from(b, c => String.fromCharCode(c)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    if (box && q.length < 3800) document.cookie = "mk_go=" + q + "; path=" + location.pathname + "; max-age=3600; secure; samesite=lax";
  }
  function open() {
    if (box) return;
    box = document.createElement("div"); box.id = "ins"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "התקנת המשחק");
    for (const t of ["touchstart", "touchmove", "touchend", "pointerdown", "pointerup"]) box.addEventListener(t, e => e.stopPropagation());
    document.body.append(box); draw(); if (ios) carry().catch(() => {});
  }
  function shut() { box.remove(); box = null; clearTimeout(late); if (ios) document.cookie = "mk_go=; path=" + location.pathname + "; max-age=0"; if (seen().v !== "done") remember("later"); state = ""; }
  chip = document.createElement("button"); chip.id = "insb"; chip.textContent = "התקנה לטלפון"; chip.onclick = open; chip.dataset.f = ""; chip.type = "button";
  /* למטה, לכל הרוחב, מתחת לכפתורי המשחק. למעלה נשאר מקום רק לשם ולסמל */
  const low = document.getElementById("gw"), far = document.getElementById("rc");
  if (low) { low.append(chip); if (far) low.append(far); }
  const s = seen(), invite = /^#\d{6}$/.test(location.hash);
  if (!invite && s.v !== "done" && !(s.v === "later" && Date.now() - s.t < 3 * 864e5)) open();
})();
