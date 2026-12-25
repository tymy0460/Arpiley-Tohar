/* משחק משותף: מי שבחר "לשחק יחד" נכנס לאותו עולם, רואה את האחרים ומתקדם איתם במשימות.
   מי שמשחק לבד לא מתחבר לכלום ולא מושפע מאף אחד.
   נשען על window.__G ועל שלוש נקודות חיבור קטנות ב-game.js: ‏window.__coop.pre/post סביב בניית שלב, ו-__G.men / cols / tell. */
(() => {
  "use strict";
  /* באתר נכנסים בלי חשבון, אז הקוד ארוך יותר וקשה לניחוש */
  const LEN = window.__site ? 6 : 4, DOTS = "·".repeat(LEN), CODE = new RegExp("^\\d{" + LEN + "}$");
  const $ = id => document.getElementById(id);
  const num = v => (typeof v === "number" && isFinite(v) ? v : 0);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const MAX = 8, POSES = ["idle", "walk", "up", "down", "leap", "charge", "fly", "hover", "swing", "glide", "swim", "wave", "run", "sit", "climb"];
  const SHARED = { col: 1, race: 1, wisps: 1, order: 1, chase: 1, find: 1 };
  const plain = v => String(v == null ? "" : v).replace(/[\u0000-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069<>]/g, "").trim().slice(0, 14);

  const css = document.createElement("style");
  css.textContent = `
#mp{position:fixed;inset:0;z-index:70;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;overflow:auto;background:rgba(16,8,22,.72);padding:calc(12px + var(--t)) calc(12px + var(--r)) calc(12px + var(--e)) calc(12px + var(--l));touch-action:pan-y}
#mp>div{box-sizing:border-box;width:min(430px,100%);background:#2b193a;border:2px solid var(--gd);border-radius:18px;padding:16px 20px;color:#ffe9b8}#mp.six output{font-size:50px;letter-spacing:.1em;padding-left:.1em}#mp h2{font-size:28px;margin:0 0 6px;color:var(--cr)}#mp h3{font-size:20px;margin:0;color:#f3c56a}#mp p{margin:2px 0 6px}#mp section{border-top:1px solid #ffffff2b;padding:10px 0 12px;margin-top:10px}
#mp label{display:flex;align-items:center;gap:10px}#mp input{font:500 18px Heebo,Arial,sans-serif;flex:1 1 0;width:0;min-width:0;min-height:46px;border-radius:10px;border:2px solid var(--gd);background:#0005;color:#fff;padding:0 12px;user-select:text;-webkit-user-select:text}#mp input::placeholder{color:#ffffff66}
#mp output{display:block;direction:ltr;text-align:center;font:400 58px/1.05 "Suez One",serif;letter-spacing:.16em;padding-left:.16em;color:#fff;margin:2px 0 10px;user-select:text;-webkit-user-select:text}#mpgo{width:100%;min-height:54px;font-size:22px}#mpgo:disabled{opacity:.5}#mp form{display:flex;gap:10px;margin-top:6px}#mp #mpc{direction:ltr;text-align:center;font:400 28px "Suez One",serif;letter-spacing:.14em}#mp>div{position:relative}#mpx{position:absolute;top:12px;left:12px;width:36px;height:36px;padding:0;display:grid;place-items:center;border:2px solid #fff;border-radius:50%;background:#ffffff1f}#mpx::before{content:"";position:absolute;inset:-8px;border-radius:50%}#mpx svg{width:22px;height:22px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round}
#mps:empty{display:none}#mps{color:#ffd98a}
#mpb{font-size:25px;min-height:44px;padding:11px 44px;background:linear-gradient(#3f8f5a,#1f6a3f);color:#fff7df}
@media (pointer:coarse) and (orientation:landscape){#mp>div{width:min(760px,100%);display:grid;grid-template-columns:1fr 1fr;column-gap:26px;align-items:start;padding:10px 20px}#mp section{margin-top:6px}#mp output{font-size:46px;margin-bottom:6px}#mp h2{margin:0;align-self:center}#mps{grid-column:1/3}#mp label{margin-left:46px}#mp.inv label{margin-left:0}}
#crew{position:fixed;left:14px;top:176px;z-index:4;display:grid;gap:6px;max-width:250px;pointer-events:none}body.title #crew,body.talk #crew{visibility:hidden}#crew .cd{background:none;border:0;padding:0 4px;text-shadow:0 1px 3px #000,0 0 5px #000}#crew .cd b{direction:ltr;display:inline-block;letter-spacing:.08em}
#crew div{background:rgba(31,18,44,.86);border-right:5px solid var(--c,#d9a441);border-radius:10px;padding:5px 11px;font-size:14px;line-height:1.35}#crew b{font:400 17px "Suez One",serif;color:var(--cr)}#crew small{display:block;color:#e6c68a;font-size:13px}
#crew button{pointer-events:auto;margin-top:4px;padding:3px 12px;min-height:34px;font-size:15px}
.crewtag{position:fixed;left:0;top:0;z-index:3;pointer-events:none;font:400 16px "Suez One",serif;color:#fff;text-shadow:0 0 3px #251534,0 2px 4px #251534,0 0 6px #251534;white-space:nowrap;will-change:transform}
body.crew #toasts{top:auto;bottom:90px}
#crew:not(.on){display:none!important}#crew{max-height:min(60vh,420px);overflow:auto;pointer-events:auto;z-index:7}#crb{position:fixed;z-index:6;top:calc(14px + var(--t));left:calc(176px + var(--l));width:44px;height:44px;padding:0;border-radius:50%;border:2px solid rgba(255,255,255,.65);background:rgba(31,18,44,.8);color:#fff;display:grid;place-items:center;cursor:pointer}#crb svg{width:25px;height:25px;fill:currentColor}#crb b{position:absolute;bottom:-5px;right:-5px;min-width:20px;height:20px;border-radius:10px;background:#2f9e58;border:2px solid #fff;font:700 12px/16px sans-serif}#crb.on{background:#7a4a14;border-color:#ffd76a}body.title #crb,body.talk #crb{display:none}@media (pointer:coarse){#crb{left:calc(160px + var(--l));width:40px;height:40px;top:calc(16px + var(--t))}body.ar:not(.arw) #crb{display:none}}
.crewtag.sp::after{content:" 🔊";font-size:14px}
#ml{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;background:#361f4b;border:2px solid var(--gd);border-radius:11px;padding:7px 14px;color:var(--tx)}#ml[hidden]{display:none}#ml>span{display:flex;align-items:center;gap:10px}#ml output{direction:ltr;font:400 32px/1 "Suez One",serif;letter-spacing:.1em;color:#fff;user-select:text;-webkit-user-select:text}#ml small{color:#e6c68a;font-size:14px}
#mlm{display:flex;align-items:center;gap:9px;min-height:44px;padding:4px 16px;font-size:17px}#mlm svg,#micl svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}#mlm{width:50px;height:46px;padding:0;justify-content:center;background:#8c2430;border-color:#ff8d8d;color:#fff}#mlm svg{width:26px;height:26px}#mlm .no{stroke:#fff;stroke-width:2.6}#mlm.on .no,#micl .no{display:none}#mlm.on{background:#1f7a45;border-color:#8fe0a8;color:#fff}#mlm.bz{opacity:.6}#ml small:empty{display:none}#mlt{flex-basis:100%;color:#ffd98a}#mlt:empty{display:none}
#micl{position:fixed;z-index:6;top:calc(14px + var(--t));left:calc(176px + var(--l));display:flex;align-items:center;gap:6px;height:34px;padding:0 11px;border-radius:17px;background:rgba(31,18,44,.8);color:#8fe0a8;font-size:14px;pointer-events:none}#micl[hidden],body.title #micl{display:none}#micl.tk{background:#1f7a45;color:#fff}
@media (pointer:coarse){#ml{padding:5px 10px;gap:6px 12px}#ml output{font-size:26px}#ml .hn{display:none}#micl{left:calc(160px + var(--l));top:calc(19px + var(--t));padding:0 9px}#micl span{display:none}}
@media (pointer:coarse){#crew{left:calc(14px + var(--l));top:calc(112px + var(--t));max-width:180px}body.crew #toasts{top:auto;bottom:calc(14px + var(--e));left:50%;transform:translateX(-50%);width:min(250px,34vw)}#crew .wt{display:none}}@media (pointer:coarse) and (orientation:portrait){body.crew #toasts{bottom:calc(240px + var(--e));width:min(250px,60vw)}}`;
  css.textContent += `
.iv{display:flex;gap:10px;margin:0 0 10px}.iv>*{flex:1 1 0}.iv [hidden],#ml [hidden]{display:none}.wa{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:4px 14px;font-size:18px;text-decoration:none;background:#1f7a45;border-color:#8fe0a8;color:#fff}.wa b{font-weight:400}.wa svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;flex:none}[data-cpy]{min-height:44px;padding:4px 12px;font-size:17px}
#mp.inv>div{display:block;width:min(430px,100%)}#mp.inv #mpgo{margin:12px 0 14px}@media (pointer:coarse){#ml [data-cpy]{display:none}}#ml .wa{width:50px;height:46px;padding:0;margin-inline-start:12px;vertical-align:middle}#ml .wa svg{width:27px;height:27px}#ml .wa b,#ml [data-cpy]{display:none!important}`;
  document.head.append(css);

  const roomP = (async () => { try { return window.__site ? window.__net : await window.claude.use("room"); } catch { return null; } })();
  const started = new Promise(res => { const t = setInterval(() => { if (window.__G) { clearInterval(t); res(window.__G); } }, 200); });

  /* ───────────── "מולטיפלייר": קוד לחבר, או קוד שקיבלתי מחבר ───────────── */
  const ENTRY = document.createElement("button");
  ENTRY.id = "mpb"; ENTRY.className = "b"; ENTRY.dataset.f = ""; ENTRY.textContent = "משחק עם חברים";
  $("go").after(ENTRY);
  const fresh = () => String(10 ** (LEN - 1) + Math.floor(Math.random() * 9 * 10 ** (LEN - 1)));
  const others = r => r.peers().filter(p => !p.sameTab && p.kind === "viewer" && (p.presence.mp || p.presence.w));
  const wait = ms => new Promise(f => setTimeout(f, ms));
  let code = "", box = null, session = null;
  const phoneish = matchMedia("(pointer:coarse)").matches && Math.min(screen.width, screen.height) < 700;
  /* מי שיוצא לוואטסאפ והטלפון סגר לו בינתיים את הדף חוזר לאותו קוד, כדי שהקישור ששלח ימשיך לעבוד */
  const LAST = "mk-crew-code";
  const hold = c => { try { if (window.__site) sessionStorage.setItem(LAST, JSON.stringify({ c, t: Date.now() })); } catch { /* לא חיוני */ } };
  try { const o = window.__site && JSON.parse(sessionStorage.getItem(LAST)); if (o && CODE.test(o.c) && Date.now() - o.t < 36e5) code = o.c; } catch { /* אין */ }

  /* ───────────── "הזמן חבר": קישור שהקוד כבר בתוכו ───────────── */
  const linkTo = c => location.origin + location.pathname + "#" + c;
  const invite = c => "בואו לשחק איתי במשחקודש! לוחצים על הקישור ונכנסים ישר לעולם שלי:\n" + linkTo(c);
  const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 20c.6-4 3-6 6.5-6s5.9 2 6.5 6M18.5 7v7M15 10.5h7"/></svg>';
  const INV = window.__site ? `<a data-f class="b wa" data-inv target="_blank" rel="noopener" hidden>${WA}<b>הזמן חבר</b></a><button data-f type="button" class="b" data-cpy hidden>העתקת קישור</button>` : "";
  function inviting(root, c, say) {
    const a = root.querySelector("[data-inv]"), b = root.querySelector("[data-cpy]"); if (!a) return;
    a.href = "https://wa.me/?text=" + encodeURIComponent(invite(c)); a.hidden = false; if (!b) return; b.hidden = false; a.setAttribute("aria-label", "הזמן חבר"); a.title = "הזמן חבר";
    b.onclick = async () => {
      let ok = false; try { await navigator.clipboard.writeText(linkTo(c)); ok = true; } catch { /* הדפדפן לא מרשה */ }
      say(ok ? "הקישור הועתק. שלחו אותו לחבר." : linkTo(c));
    };
  }
  let guestOf = window.__site && CODE.test(location.hash.slice(1)) ? location.hash.slice(1) : "";
  /* קוד פנוי וחדר שנפתח איתו */
  async function claim(lobby, stop) {
    for (let k = 0; k < 6 && !stop(); k++) {
      const c = code || fresh(), mine = c === code, r = await lobby.join("mp-" + c);
      if (!mine) { await wait(700); if (others(r).length) { r.leave().catch(() => {}); continue; } } /* הקוד כבר תפוס */
      if (stop()) { r.leave().catch(() => {}); return null; }
      code = c; r.presence({ mp: 1 }).catch(() => {}); return r;
    }
    return null;
  }
  ENTRY.onclick = async () => {
    if (box) return;
    const G = await started; if (G.mode !== "title") return;
    const el = box = document.createElement("div");
    el.id = "mp"; if (LEN === 6) el.className = "six"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "משחק עם חברים");
    el.innerHTML = `<div><h2>משחק עם חברים</h2><label>השם שלי <input id="mpn" maxlength="14" autocomplete="off" placeholder="לא חובה"></label>
${window.__split && !phoneish ? `<section class="s2"><button data-f type="button" class="b" id="mp2" style="width:100%;min-height:50px;font-size:20px">מסך מפוצל: שניים על מחשב אחד</button></section>` : ""}
<section><h3>פותחים עולם</h3><p>תנו את הקוד הזה לחבר:</p><output>${DOTS}</output><div class="iv">${INV}</div><button data-f class="b go" id="mpgo" disabled>כניסה לעולם</button></section>
<section><h3>קיבלתם קוד מחבר?</h3><form><input id="mpc" inputmode="numeric" maxlength="${LEN}" autocomplete="off" aria-label="הקוד של החבר" placeholder="${"0".repeat(LEN)}"><button data-f class="b" id="mpj">הצטרפות</button></form></section>
<p id="mps" role="status"></p><button data-f id="mpx" aria-label="חזרה"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div>`;
    document.body.append(el);
    const say = t => { $("mps").textContent = t; }, nick = $("mpn"), cin = $("mpc");
    try { nick.value = localStorage.getItem("mk-crew-name") || ""; } catch { /* לא חיוני */ }
    for (const t of ["keydown", "keyup"]) el.addEventListener(t, e => { if (e.target.tagName === "INPUT") { if (t === "keydown" && e.key === "Escape") shut(); e.stopPropagation(); } });
    cin.oninput = () => { cin.value = cin.value.replace(/\D/g, "").slice(0, LEN); };
    let room = null, off = null, gone = false;
    const drop = () => { off && off(); off = null; const r = room; room = null; if (r) r.leave().catch(() => {}); };
    const shut = () => { gone = true; drop(); el.remove(); box = null; G.nav.set($("title"), ENTRY); };
    $("mpx").onclick = shut;
    if ($("mp2")) $("mp2").onclick = () => { gone = true; drop(); window.__split.open(); };
    G.nav.set(el, $("mpx"));
    const lobby = await roomP;
    if (gone) return;
    if (!lobby) { say("אין כרגע חיבור לשחקנים אחרים. צריך להיכנס לקישור עם חשבון Claude שהמשחק שותף איתו."); return; }
    const enter = (r, c, guest) => {
      if (gone || G.mode !== "title") return;
      const n = plain(nick.value);
      try { localStorage.setItem("mk-crew-name", n); } catch { /* לא חיוני */ }
      gone = true; off && off(); el.remove(); box = null;
      play(G, lobby, r, n, c, guest); G.start();
    };
    async function open() {
      if (window.__site) say("מתחברים…");
      let r; try { r = await claim(lobby, () => gone); } catch { if (!gone) say(window.__site ? "אין כרגע חיבור לשחקנים אחרים. בדקו את האינטרנט, סגרו ונסו שוב." : "החיבור נכשל. סגרו ונסו שוב."); return; }
      if (!r) return;
      room = r; el.querySelector("output").textContent = code; hold(code); inviting(el, code, say);
      $("mpgo").disabled = false; if (window.__site) say("");
      if (document.activeElement === $("mpx")) $("mpgo").focus({ preventScroll: true });
      off = r.onPeers(() => { const n = others(r).length; if (!gone && n) say(n === 1 ? "חבר אחד כבר נכנס עם הקוד שלכם. היכנסו גם אתם!" : n + " חברים כבר נכנסו עם הקוד שלכם. היכנסו גם אתם!"); }, () => {});
    }
    $("mpgo").onclick = () => { if (room) enter(room, code, false); };
    let trying = false;
    el.querySelector("form").onsubmit = async e => {
      e.preventDefault(); if (trying) return;
      const c = cin.value;
      if (c.length < LEN) { say(LEN === 6 ? "הקוד הוא שש ספרות." : "הקוד הוא ארבע ספרות."); return; }
      if (c === code) { say("זה הקוד שלכם. כאן מקלידים את הקוד של החבר."); return; }
      trying = true; say("מחפשים את החבר…");
      let r = null; try { r = await lobby.join("mp-" + c); } catch { /* נכשל */ }
      for (let k = 0; r && !gone && k < 12 && !others(r).length; k++) await wait(400);
      trying = false;
      const n = r ? others(r).length : 0;
      if (gone || !n || n >= MAX) { r && r.leave().catch(() => {}); if (!gone) say(!r ? "החיבור נכשל. נסו שוב." : n ? "העולם הזה מלא. יש מקום לשמונה שחקנים." : "לא מצאנו עולם פתוח עם הקוד " + c + ". החבר צריך לפתוח ״משחק עם חברים״ ולהשאיר את המשחק פתוח."); return; }
      drop(); code = c; enter(r, c, true);
    };
    open();
  };
  /* הגעתי מקישור של חבר: רק שם (לא חובה) וכניסה. לא צריך לדעת או להקליד קוד */
  async function invited() {
    const G = await started; if (box || !guestOf || G.mode !== "title") return;
    const c = guestOf, el = box = document.createElement("div");
    el.id = "mp"; el.className = "inv"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "הזמנה מחבר");
    el.innerHTML = `<div><h2>חבר מזמין אתכם לשחק!</h2><p>נכנסים ישר לעולם שלו, בלי קוד ובלי חשבון.</p><label>השם שלי <input id="mpn" maxlength="14" autocomplete="off" placeholder="לא חובה"></label><button data-f class="b go" id="mpgo">כניסה לעולם של החבר</button><p id="mps" role="status"></p><button data-f class="b" id="mpx">לשחק לבד</button></div>`;
    document.body.append(el);
    const say = t => { $("mps").textContent = t; }, nick = $("mpn"), go = $("mpgo"); let gone = false;
    nick.value = myName();
    for (const t of ["keydown", "keyup"]) el.addEventListener(t, e => { if (e.target.tagName === "INPUT") { if (t === "keydown" && e.key === "Enter") go.click(); if (t === "keydown" && e.key === "Escape") shut(); e.stopPropagation(); } });
    const forget = () => { guestOf = ""; try { history.replaceState(null, "", location.pathname + location.search); } catch { /* לא חיוני */ } };
    const shut = () => { gone = true; forget(); el.remove(); box = null; G.nav.set($("title"), $("go")); };
    $("mpx").onclick = shut;
    G.nav.set(el, go);
    go.onclick = async () => {
      if (go.disabled) return; go.disabled = true; say("נכנסים…");
      const lobby = await roomP; let r = null; try { r = await lobby.join("mp-" + c); } catch { /* נכשל */ }
      for (let k = 0; r && !gone && k < 6 && !others(r).length; k++) await wait(300);
      if (gone || G.mode !== "title") { r && r.leave().catch(() => {}); return; }
      if (!r || others(r).length >= MAX) { r && r.leave().catch(() => {}); say(r ? "העולם הזה מלא. יש מקום לשמונה שחקנים." : "אין כרגע חיבור. בדקו את האינטרנט ולחצו שוב."); go.disabled = false; return; }
      const n = plain(nick.value), alone = !others(r).length;
      try { localStorage.setItem("mk-crew-name", n); } catch { /* לא חיוני */ }
      gone = true; code = c; hold(c); forget(); el.remove(); box = null;
      r.presence({ mp: 1 }).catch(() => {}); play(G, lobby, r, n, c, true); G.start();
      if (alone) G.tell("החבר עוד לא בעולם. ברגע שייכנס תעברו אליו.", "gold", 6000);
    };
  }

  /* ───────────── תפריט Esc: הקוד של המשחק, והמיקרופון ───────────── */
  /* חצי מסך: ברגע שמתחילים לשחק נכנסים לעולם המשותף עם החצי השני */
  if (window.__lp) started.then(G => { const t = setInterval(() => { if (G.mode === "title" || session) return; clearInterval(t); const r = window.__lpRoom(); r.presence({ mp: 1 }); play(G, null, r, "שחקן " + window.__lp, "", false); strip.hidden = true; }, 100); });
  const V = window.__voice, MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/><path class="no" d="M4 3.5 20 20.5"/></svg>';
  const strip = document.createElement("div"); strip.id = "ml"; strip.hidden = true;
  strip.innerHTML = `<span>קוד המשחק <output>${DOTS}</output><a data-f class="b wa" data-inv target="_blank" rel="noopener" aria-label="הזמן חבר" title="הזמן חבר">${WA}</a></span><button data-f class="b" id="mlm" aria-pressed="false">${MIC}</button><small id="mlw"></small><small id="mlt" role="status"></small>`;
  $("bar").after(strip);
  /* הסמל הירוק להזמנת חבר מוצג תמיד. עד שיש קוד: באתר מחכים לו, ובגרסה שבתוך Claude נשלח הקישור למשחק */
  const wa0 = strip.querySelector("[data-inv]");
  if (window.__site) wa0.addEventListener("click", e => { if (wa0.getAttribute("href")) return; e.preventDefault(); $("mlt").textContent = "המשחק מתחבר. נסו שוב בעוד רגע."; solo(); });
  else wa0.href = "https://wa.me/?text=" + encodeURIComponent("בואו לשחק במשחקודש:\nhttps://tymy0460.github.io/Arpiley-Tohar/games/olam-haaramit/");
  const lamp = document.createElement("div"); lamp.id = "micl"; lamp.hidden = true; lamp.innerHTML = MIC; document.body.append(lamp);
  const mic = () => { const b = $("mlm"); b.className = "b" + (V.live ? " on" : ""); b.setAttribute("aria-pressed", V.live); b.classList.toggle("bz", !!V.busy); b.setAttribute("aria-label", V.live ? "המיקרופון פתוח. לסגור" : "המיקרופון סגור. לפתוח"); lamp.hidden = !V.live; lamp.classList.toggle("tk", V.talking); };
  const MICOFF = false; /* true סוגר את המיקרופון לכולם */
  if (MICOFF) { V.off(); V.on = async () => "no"; V.hear = () => false; $("mlm").hidden = true; }
  V.watch(mic); mic();
  /* האישור הראשון למיקרופון טוען את הדף מחדש. זוכרים לכמה שניות איפה היינו, וחוזרים לאותו עולם */
  const BACK = "mk-crew-back", keep = (G, on) => { try { on ? localStorage.setItem(BACK, JSON.stringify({ c: code, x: G.p.x, z: G.p.z, m: session && session.awake() ? 1 : 0, t: Date.now() })) : localStorage.removeItem(BACK); } catch { /* לא חיוני */ } };
  async function speak(G) {
    if (V.live) { V.off(); return; }
    if (V.busy) return;
    $("mlt").textContent = "";
    keep(G, true); const t = setInterval(() => keep(G, true), 1000), end = () => { clearInterval(t); keep(G, false); };
    const r = await V.on();
    if (r) { $("mlt").textContent = r === "none" ? "לא נמצא מיקרופון במכשיר הזה." : window.__site ? "המיקרופון לא זמין. צריך לאשר לאתר גישה למיקרופון בהגדרות הדפדפן." : "המיקרופון לא זמין. בדפדפן צריך לאשר גישה למיקרופון. באפליקציית Claude בטלפון אי אפשר לדבר מתוך משחק, רק לשמוע."; setTimeout(end, 6000); }
    else end();
  }
  $("mlm").onclick = async () => speak(await started);
  let opening = false;
  async function solo() { /* משחק רגיל נפתח לחברים ברגע שפותחים את התפריט */
    if (session || opening || window.__lp) return; opening = true;
    if (window.__site) strip.hidden = false;
    try {
      const lobby = await roomP, G = await started; if (!lobby || session) return;
      strip.hidden = false;
      const r = await claim(lobby, () => !!session || G.mode === "title");
      if (r) play(G, lobby, r, myName(), code, false, true);
    } catch { strip.hidden = !session && !window.__site; } finally { opening = false; }
  }
  const myName = () => { try { return plain(localStorage.getItem("mk-crew-name")); } catch { return ""; } };
  new MutationObserver(() => { if ($("menu").classList.contains("on")) solo(); }).observe($("menu"), { attributes: true, attributeFilter: ["class"] });
  if (!MICOFF) (async () => { /* חזרה אחרי אישור המיקרופון */
    let o = null; try { o = JSON.parse(localStorage.getItem(BACK)); localStorage.removeItem(BACK); } catch { /* אין */ }
    if (!o || !CODE.test(o.c) || !(Date.now() - o.t < 20000)) return;
    const lobby = await roomP, G = await started; if (!lobby || G.mode !== "title") return;
    let r; try { r = await lobby.join("mp-" + o.c); } catch { return; }
    if (G.mode !== "title" || session) { r.leave().catch(() => {}); return; }
    if (box) $("mpx").click();
    code = o.c; r.presence({ mp: 1 }).catch(() => {});
    play(G, lobby, r, myName(), code, false, !o.m); G.start(); G.go(num(o.x), num(o.z));
    if (await V.on()) G.tell("המיקרופון עדיין סגור. אפשר לפתוח אותו ב־Esc.", "", 4000); else 0;
  })();

  (async () => { /* הפלגה לאי אחר: נשארים באותו משחק עם החברים */
    let o = null; try { o = JSON.parse(sessionStorage.getItem("mk-room")); sessionStorage.removeItem("mk-room"); } catch { /* אין */ }
    if (!o || !CODE.test(o.c) || Date.now() - o.t > 120000) return;
    const lobby = await roomP, G = await started; if (!lobby || session) return;
    let r; try { r = await lobby.join("mp-" + o.c); } catch { return; }
    if (session) { r.leave().catch(() => {}); return; }
    code = o.c; r.presence({ mp: 1 }).catch(() => {}); play(G, lobby, r, myName(), code, false, true);
  })();

  if (guestOf) invited();
  addEventListener("hashchange", () => { const c = location.hash.slice(1); if (window.__site && CODE.test(c)) { guestOf = c; if (started) started.then(G => { if (G.mode === "title") { if (box) $("mpx").click(); guestOf = c; invited(); } else location.reload(); }); } });

  /* silent: משחק שנפתח לבד. עד שמגיע חבר שום דבר על המסך לא משתנה */
  function play(G, lobby, room, nick, code, guest, silent) {
    /* ── אותה פריסה אצל כולם: בזמן בניית שלב ההגרלות יוצאות מזרע משותף ── */
    const rnd = Math.random;
    const seeded = {
      pre(id, i) { let h = 2166136261; for (const c of id + ":" + i + ":" + new Date().toISOString().slice(0, 10)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); Math.random = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
      post() { Math.random = rnd; }
    };
    const crew = new Map(), men = G.men, V3 = G.p.constructor;
    const panel = document.createElement("div"); panel.id = "crew";
    const crb = document.createElement("button"); crb.id = "crb"; crb.type = "button"; crb.setAttribute("aria-label", "מי נמצא בעולם"); crb.setAttribute("aria-expanded", "false"); crb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="7.5" r="3.8"/><path d="M1.5 20c0-4.4 3-7 7-7s7 2.6 7 7z"/><circle cx="17" cy="8.5" r="3"/><path d="M16.2 13.1c3.700-.6 6.300 1.700 6.300 5.900h-5c-.1-2.300-.5-4.200-1.300-5.900z"/></svg><b>1</b>';
    crb.onclick = () => { const o = panel.classList.toggle("on"); crb.classList.toggle("on", o); crb.setAttribute("aria-expanded", o); crb.blur(); };
    let live = false;
    function wake() {
      if (live) return; live = true;
      window.__coop = seeded; document.body.classList.add("crew"); document.body.append(panel, crb);
      if (!silent) return;
      /* השלב הנוכחי נבנה מחדש באותה פריסה שהחבר רואה */
      const t = setInterval(() => { if (!free()) return; clearInterval(t); const r = G.run; if (r && r.s && SHARED[r.m.st[r.i].t]) G.begin(r.m, r.i); }, 200);
    }
    session = { awake: () => live }; window.__roomCode = () => code;
    const afar = new Set();
    strip.hidden = false; strip.querySelector("output").textContent = code; hold(code); inviting(strip, code, t => { $("mlt").textContent = t; }); V.room(room);
    const missions = Object.fromEntries([...G.MIS, ...G.SIDE].map(m => [m.id, m]));

    /* כמה הושלם בתוך השלב, לפי שורת המשימה */
    function progress() {
      const r = G.run; if (!r || !r.s) return 0;
      const t = r.m.st[r.i].t, o = $("obj");
      if (t === "order") { const e = o.querySelector(".bld"); return e ? e.textContent.split(" ").filter(w => w.trim()).length : 0; }
      if (t === "col" || t === "wisps" || t === "race") { const b = o.querySelector("p b"), n = b ? parseInt(b.textContent, 10) || 0 : 0; return t === "race" ? Math.max(0, n - 1) : n; }
      return 0;
    }

    /* ── ציור ── */
    let mine = null, drawing = false;
    const raw = men.raw, end = men.end;
    men.raw = function (t, p, f, w, a, col, sc, lean, roll, x, y) {
      if (t === "hero" && !drawing && Math.hypot(p.x - G.p.x, p.z - G.p.z) < .6) mine = { x: p.x, y: p.y, z: p.z, f, w: POSES.reduce((o, k, i) => { const v = num(w[k]); if (v > .03) o.push(i, Math.round(v * 50) / 50); return o; }, []), ph: num(a.ph), amp: num(a.amp), sp: num(a.sp), vy: num(a.vy), ch: num(a.ch), lean: num(lean), roll: num(roll) };
      return raw.call(this, t, p, f, w, a, col, sc, lean, roll, x, y);
    };
    let last = performance.now();
    men.end = function () {
      const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
      if (G.mode === "play") {
        if (mine && G.vs.k) { mine.x = G.p.x; mine.y = G.p.y; mine.z = G.p.z; mine.f = G.st.f; } /* ברכב הגיבור עצמו לא מצויר */
        const hand = men.hand.clone(), back = men.back.clone(); drawing = true;
        try { for (const c of crew.values()) paint(c, now, dt); } finally { drawing = false; men.hand.copy(hand); men.back.copy(back); }
        try { together(now); } catch (e) { console.error(e); }
      }
      return end.call(this);
    };
    const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
    function paint(c, now, dt) {
      const s = c.s, ahead = clamp((now - c.at) / 1000, 0, .25);
      const tx = s.x + s.vx * ahead, ty = s.y + (s.air ? s.vy2 * ahead : 0), tz = s.z + s.vz * ahead;
      if (Math.hypot(tx - c.p.x, tz - c.p.z) > 25 || !c.seen) { c.p.set(s.x, s.y, s.z); c.seen = true; c.ph = s.ph; }
      const k = 1 - Math.exp(-dt * 14);
      c.p.x += (tx - c.p.x) * k; c.p.y += (ty - c.p.y) * k; c.p.z += (tz - c.p.z) * k;
      c.f = turn(c.f, s.f, k); c.lean = turn(c.lean, s.lean, k); c.roll += (s.roll - c.roll) * k; c.vz = turn(c.vz, s.vr[2], k);
      c.ph += s.dph * dt; c.ph += (s.ph + s.dph * ahead - c.ph) * Math.min(1, dt * 4);
      for (const n of POSES) c.w[n] = (c.w[n] || 0) + ((s.w[n] || 0) - (c.w[n] || 0)) * k;
      const d = Math.hypot(c.p.x - G.p.x, c.p.z - G.p.z);
      if (s.out) { c.d = d; c.it.off(); c.tag.style.display = "none"; return; } /* יצא מהקרב ורק צופה */
      if (d >= 420 || (s.k ? false : d >= 260)) c.it.off();
      else { if (!s.k) men.raw("hero", c.p, c.f, c.w, { ph: c.ph, ph0: 0, amp: s.amp, sp: s.sp, vy: s.vy, t: now / 1000, ch: s.ch }, s.sk >= 0 ? G.skPal(s.sk, G.HEROES[s.h].id) : G.cols[G.HEROES[s.h].id], 1.04, c.lean, c.roll, s.air ? 1 : 0); c.it.draw(c, s); if (s.rd) { const R = G.rk[s.rd], v = Math.hypot(s.vx, s.vz); c.rp = (c.rp || 0) + dt * (3 + v * .62); const a = c.lean, q = R.y * Math.sin(a); /* a bicycle turns over together with its rider */ G.drawRide(s.rd, c.p.x - Math.sin(c.f) * q, c.p.y - R.y * Math.cos(a), c.p.z - Math.cos(c.f) * q, c.f, c.rp, v > .6 ? clamp(v / R.run * 1.15, .25, 1) : 0, a); } }
      /* שם מעל הראש */
      const v = new V3(c.p.x, c.p.y + 2.25, c.p.z).project(G.R.cam), on = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && !G.talk.live;
      c.tag.style.display = on ? "" : "none"; c.tag.classList.toggle("sp", now - (c.tk || -9999) < 450);
      if (on) c.tag.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%) scale(${clamp(1.25 - d / 90, .7, 1.15).toFixed(2)})`;
      c.d = d;
    }

    /* ── משימות יחד ── */
    let behind = 0, nudge = 0;
    function together(now) {
      const r = G.run; if (!r || !r.m) { behind = 0; return; }
      let step = -1, most = 0, who = null;
      const end_ = r.m.st.length - 1;
      for (const c of crew.values()) if (c.s.mi === r.m.id) { step = Math.max(step, c.s.st); if (c.s.st === r.i && c.s.n > most) { most = c.s.n; who = c; } }
      step = Math.min(step, end_);
      /* חבר סיים את השלב: עוברים איתו לשלב הבא */
      if (step > r.i) {
        if (G.busy || G.talk.live) { behind = now; return; }
        if (!behind) behind = now;
        if (now - behind > 900) {
          behind = 0; const t = r.m.st[r.i].t;
          if (t === "tower" && r.s && G.towers[r.m.st[r.i].k] && !G.towers[r.m.st[r.i].k].lit) G.light(r.m.st[r.i].k); else G.begin(r.m, step);
          G.tell("החבורה התקדמה לשלב הבא!", "gold", 2600);
        }
        return;
      }
      behind = 0;
      /* חבר אסף פריט, מילה או שער: נספר גם אצלנו. מפעילים את השלב כאילו עמדנו במקום של הפריט */
      if (!who || !r.s || r.wait != null || !r.s.aim || !SHARED[r.m.st[r.i].t] || most <= progress() || now < nudge) return;
      nudge = now + 120;
      const p = G.p.clone(), v = G.v.clone(), g = G.goal && G.goal.clone();
      try {
        if (r.m.st[r.i].t === "col") G.p.copy(who.p);
        const a = r.s.aim(); if (!a) return;
        G.p.set(num(a[0]), num(a[1]) + .4, num(a[2])); r.s.up(0);
      } finally { G.p.copy(p); G.v.copy(v); if (g && G.goal) G.goal.copy(g); }
    }
    function join(c) {
      const m = missions[c.s.mi];
      G.go(c.s.x + 1.6, c.s.z + 1.6);
      if (m && (!G.run || G.run.m !== m)) G.begin(m, clamp(c.s.st, 0, m.st.length - 1));
      G.tell("הצטרפתם אל " + c.name, "gold", 2600);
    }
    const free = () => G.mode === "play" && !G.busy && !G.talk.live && !(window.__ar && window.__ar.A);
    const nearest = () => [...crew.values()].filter(c => c.can).sort((a, b) => a.d - b.d)[0];
    addEventListener("keydown", e => { if (e.code === "KeyJ" && !e.repeat && free()) { if (window.__brJoin && window.__brJoin()) return; const c = nearest(); if (c) join(c); } });
    window.__crewJoin = () => { const c = free() && nearest(); if (c) join(c); return !!c; };

    /* ── שידור: 12 פעמים בשנייה בתנועה, פעם בשנייה בעמידה ── */
    let sent = "", sentAt = 0;
    if (!silent) wake();
    setInterval(() => {
      if (!mine) mine = { x: G.p.x, y: G.p.y, z: G.p.z, f: G.st.f, w: [0, 1], ph: 0, amp: 0, sp: 0, vy: 0, ch: 0, lean: 0, roll: 0 };
      const r = G.run, f2 = v => Math.round(v * 100) / 100;
      const w = { name: nick || G.HEROES[G.S.hero].n, wd: G.WID || "ara", h: G.S.hero, sk: G.S.skin, rd: G.riding() || 0, x: f2(mine.x), y: f2(mine.y), z: f2(mine.z), f: f2(mine.f), vx: f2(G.v.x), vz: f2(G.v.z), vy2: f2(G.v.y), air: G.st.gr ? 0 : 1, w: mine.w, ph: f2(mine.ph), amp: f2(mine.amp), sp: f2(mine.sp), vy: f2(mine.vy), ch: f2(mine.ch), lean: f2(mine.lean), roll: f2(mine.roll), mi: r ? r.m.id : "", st: r ? r.i : 0, n: progress(), k: G.vs.k, vr: G.vs.k ? [f2(G.VG.rotation.x), f2(G.vs.yaw), f2(G.VG.rotation.z)] : 0, vo: G.vs.k ? f2(G.VG.position.y - G.p.y) : 0, op: f2(num(G.st.op)), fl: G.st.fly ? 1 : 0, ra: G.st.rope ? [f2(G.st.rope.a.x), f2(G.st.rope.a.y), f2(G.st.rope.a.z)] : 0, g: G.mode === "game" ? 1 : 0, br: window.__br ? window.__br() : 0 };
      const moving = Math.hypot(w.vx, w.vz) > .2 || w.air, now = performance.now();
      const key = [w.x, w.y, w.z, w.mi, w.st, w.n, w.h, w.g, w.w.join()].join("|");
      if (key === sent && !moving && !w.br && now - sentAt < 1000) return;
      if (!crew.size && now - sentAt < 1000) return; /* אף אחד עוד לא כאן */
      sent = key; sentAt = now;
      if (V.talking) V.take(w); else room.presence({ w }).catch(() => {}); /* בזמן דיבור המיקום נוסע יחד עם הקול */
    }, 85);

    /* ── קליטה ── */
    room.onPeers(({ peers }) => {
      const here = new Set();
      for (const p of peers) {
        if (p.sameTab) window.__crewMe = p.peer;
        const w = p.presence.w; if (p.sameTab || p.kind !== "viewer" || !w || typeof w !== "object") continue;
        /* חבר שהפליג לאי אחר: לא מציירים אותו כאן, רק אומרים איפה הוא */
        const wd = w.wd === "hal" ? "hal" : "ara";
        if (wd !== (G.WID || "ara")) { if (!afar.has(p.peer)) { afar.add(p.peer); G.tell((plain(w.name) || "חבר") + (wd === "hal" ? " נמצא באי ההלכה. מפליגים לשם מהתפריט" : " נמצא באי הארמית. מפליגים לשם מהתפריט"), "gold", 5000); } continue; }
        afar.delete(p.peer);
        if (!here.has(p.peer) && here.size >= MAX - 1) break;
        here.add(p.peer);
        let c = crew.get(p.peer);
        if (c && p.presence.v && V.hear(p.peer, p.presence.v)) c.tk = performance.now();
        if (c && c.raw === w) continue;
        const now = performance.now(), hero = clamp(Math.round(num(w.h)), 0, G.HEROES.length - 1), pose = {};
        if (Array.isArray(w.w)) for (let i = 0; i + 1 < Math.min(w.w.length, 26); i += 2) if (POSES[w.w[i]]) pose[POSES[w.w[i]]] = clamp(num(w.w[i + 1]), 0, 1);
        const s = { h: hero, sk: Number.isInteger(w.sk) && w.sk >= 0 && w.sk < G.skl.length ? w.sk : -1, rd: typeof w.rd === "string" && Object.hasOwn(G.rk, w.rd) ? w.rd : "", x: num(w.x), y: num(w.y), z: num(w.z), f: num(w.f), vx: clamp(num(w.vx), -90, 90), vz: clamp(num(w.vz), -90, 90), vy2: clamp(num(w.vy2), -60, 60), air: !!w.air, w: pose, ph: num(w.ph), dph: 0, amp: clamp(num(w.amp), 0, 2), sp: num(w.sp), vy: num(w.vy), ch: num(w.ch), lean: clamp(num(w.lean), -3, 3), roll: clamp(num(w.roll), -3, 3), mi: missions[w.mi] ? w.mi : "", st: Math.max(0, Math.round(num(w.st))), n: Math.max(0, Math.round(num(w.n))), g: !!w.g };
        const tri = v => (Array.isArray(v) && v.length === 3 ? v.map(num) : null);
        Object.assign(s, { k: [0, 1, 2, 3].includes(w.k) ? w.k : 0, vr: tri(w.vr) || [0, 0, 0], vo: clamp(num(w.vo), -2, 3), op: clamp(num(w.op), 0, 1.25), fl: !!w.fl, ra: tri(w.ra), out: !!w.br && w.br.st === "P" && num(w.br.hp) <= 0 });
        if (!c) {
          wake();
          c = { p: new V3(s.x, s.y, s.z), f: s.f, ph: s.ph, lean: 0, roll: 0, vz: 0, w: {}, d: 0, it: G.ghost(), tag: document.createElement("div"), seen: false };
          c.tag.className = "crewtag"; document.body.append(c.tag); crew.set(p.peer, c);
          G.tell((plain(w.name) || "חבר") + " בעולם איתכם", "gold", 3200);
        } else { const gap = (now - c.at) / 1000; if (gap > .03 && gap < .6 && s.ph >= c.s.ph) s.dph = clamp((s.ph - c.s.ph) / gap, 0, 30); }
        c.raw = w; c.s = s; c.at = now; c.name = plain(w.name) || G.HEROES[hero].n; c.tag.textContent = c.name;
      }
      for (const [id, c] of crew) if (!here.has(id)) { c.tag.remove(); c.it.kill(); crew.delete(id); V.gone(id); G.tell(c.name + " יצא מהעולם", "", 2600); }
    }, () => { for (const c of crew.values()) { c.tag.remove(); c.it.kill(); } crew.clear(); });

    /* ── לוח החבורה ── */
    let shown = "";
    setInterval(() => {
      const w = $("mlw"), names = [...crew.values()].map(c => c.name + (performance.now() - (c.tk || -9999) < 900 ? " 🔊" : "")).join(", "), wt = names ? "איתכם: " + names : "";
      if (w.textContent !== wt) w.textContent = wt;
      const list = [...crew.values()].sort((a, b) => a.d - b.d), run = G.run;
      for (const c of list) c.can = !!(c.s.mi && (!run || run.m.id !== c.s.mi)) || c.d > 90;
      const first = list.find(c => c.can);
      crb.querySelector("b").textContent = list.length + 1;
      const rows = list.map(c => ({ c, t: c.s.g ? "במשחק מילים" : c.s.mi ? missions[c.s.mi].n : "מסתובב באי", d: Math.round(c.d / 10) * 10, j: c === first }));
      const key = rows.map(r => [r.c.name, r.c.s.h, r.t, r.d, r.j].join()).join("|") + list.length;
      if (key === shown) return; shown = key;
      panel.replaceChildren(...(rows.length ? rows : [null]).map(r => {
        const d = document.createElement("div"), b = document.createElement("b"), s = document.createElement("small");
        if (!r) { b.textContent = "מחכים לחבר"; s.className = "wt"; s.textContent = "החבר פותח את המשחק, לוחץ ״משחק עם חברים״ ומקליד את הקוד."; d.append(b, s); return d; }
        d.style.setProperty("--c", G.HEROES[r.c.s.h].c); b.textContent = r.c.name; s.textContent = r.t + (r.d > 20 ? " · " + r.d + " מ׳" : ""); d.append(b, s);
        if (r.j) { const j = document.createElement("button"); j.className = "b"; j.textContent = matchMedia("(pointer:coarse)").matches ? "להצטרף" : "להצטרף (J)"; j.onclick = () => { if (free()) join(r.c); }; d.append(j); }
        return d;
      }));
      const cd = document.createElement("div"), cb = document.createElement("b");
      cd.className = "cd"; cb.textContent = code; cd.append("קוד העולם: ", cb); panel.append(cd);
      if (rows.length && window.__brGo) { const f = document.createElement("button"); f.className = "b"; f.textContent = "👑 קרב המילים יחד"; f.onclick = () => { f.blur(); if (free()) window.__brGo(); }; panel.append(f); }
    }, 400);
    /* מי שהצטרף עם קוד מתחיל ליד החבר שלו */
    if (guest) { const t = setInterval(() => { const c = [...crew.values()].find(q => !q.s.g); if (c && free()) { clearInterval(t); c.d = 0; join(c); } }, 300); }
    addEventListener("pagehide", () => room.leave().catch(() => {}));
    window.__crew = crew;
  }
})();
