/* שלט מהטלפון למשחקודש.
   אותו ארטיפקט נפתח בשני מכשירים: במחשב רץ המשחק (מארח), ובטלפון אפשר לבחור "שלט".
   לכל מחשב קוד בן ארבע ספרות. השלט מפעיל רק את המחשב שהקוד שלו הוקלד, ולא אף משחק אחר.
   הטלפון משדר מצב מלא (ג׳ויסטיק, מצלמה, כפתורים) דרך room.presence, והמחשב מתרגם אותו לקלט של המשחק.
   הקובץ עצמאי: הוא נשען רק על window.__G ועל מאזיני המקלדת והג׳ויסטיק הקיימים ב-game.js. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const num = v => (typeof v === "number" && isFinite(v) ? v : 0);
  const touch = matchMedia("(pointer:coarse)").matches;
  const phone = touch && Math.min(screen.width, screen.height) < 600;
  /* אותו קובץ בארטיפקט ובאתר. באתר אין חשבון Claude, ולכן מתחברים דרך net.js, והקוד ארוך יותר וקשה לניחוש */
  const SITE = !!window.__site, LEN = SITE ? 6 : 4, CODE = new RegExp("^\\d{" + LEN + "}$");
  const none = async () => {};
  const siteLobby = SITE && window.__net ? { join: n => window.__net.join("rc-" + n.slice(4)), peers: () => [{ peer: window.__net.id || "me", sameTab: true, presence: {} }], onPeers: () => () => {}, on: () => () => {}, presence: none, emit: none, leave: none } : null;
  const roomP = (async () => { try { return SITE ? siteLobby : await window.claude.use("room"); } catch { return null; } })();

  /* המקש 1: מסך מלא, וגם יציאה ממנו. נתפס לפני המשחק, שבו 1 בחר את הגיבור הראשון */
  function fullKey(e) {
    if (e.code !== "Digit1" && e.code !== "Numpad1" && e.key !== "1") return;
    if (e.ctrlKey || e.altKey || e.metaKey || window.__lp) return;
    if (window.__ar && window.__ar.A && window.__ar.A.world && !$("arq").hidden) return; /* בקרב 1 הוא תשובה */
    const el = e.target, d = (el && el.ownerDocument) || document;
    if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return;
    const quiz = d !== document && d.getElementById("quiz");
    if (quiz && quiz.offsetWidth) return; /* בחידון של משחק־משנה 1 הוא תשובה */
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    if (window.__G) { window.__G.full(!window.__G.fsOn()); return; }
    const root = document.documentElement, on = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      const p = on ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      /* נעילת Esc: כדי שבמסך מלא הוא יפתח את ההגדרות ולא יסגור את המסך */
      if (p && p.then) p.then(() => { if (!on) return navigator.keyboard?.lock?.(["Escape"]); }).catch(() => {});
    } catch { /* הדפדפן לא מאפשר */ }
  }
  addEventListener("keydown", fullKey, true);
  /* גם כשהפוקוס בתוך משחק־משנה */
  new MutationObserver(() => {
    const f = document.querySelector("#gf iframe");
    if (f) f.addEventListener("load", () => { try { f.contentWindow.addEventListener("keydown", fullKey, true); } catch { /* אין גישה */ } });
  }).observe($("gf"), { childList: true });

  /* סדר הכפתורים בשידור */
  const BTN = ["jump", "power", "act", "down", "hero", "map", "menu", "exit", "tap"];
  const KEY = {
    jump: [" ", "Space"], power: ["z", "KeyZ"], act: ["Enter", "Enter"], down: ["c", "KeyC"],
    hero: ["Control", "ControlLeft"], map: ["m", "KeyM"], menu: ["Escape", "Escape"]
  };
  const ARROWS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];

  /* חדר נפרד לכל קוד. אם הפלטפורמה לא מאפשרת חדרים נפרדים, נשארים בלובי והקוד עדיין מסנן */
  const nap = ms => new Promise(f => setTimeout(f, ms));
  const channel = async (lobby, code) => {
    for (let k = 0; k < 4; k++) {
      try { return await lobby.join("pad-" + code); } catch (e) { if (e && e.code === "not_permitted") break; await nap(700 + k * 900); } /* תקלה רגעית: מנסים שוב, ולא נתקעים בחדר אחר מהטלפון */
    }
    return lobby;
  };

  /* ───────────── צד המחשב ───────────── */
  async function host() {
    const lobby = await roomP;
    if (!lobby) return;
    const fresh = () => String(10 ** (LEN - 1) + Math.floor(Math.random() * 9 * 10 ** (LEN - 1)));
    const keep = c => { try { sessionStorage.setItem("mk-pad-code", c); } catch { /* לא חיוני */ } return c; };
    let code = "";
    try { code = sessionStorage.getItem("mk-pad-code") || ""; } catch { /* לא חיוני */ }
    if (!CODE.test(code)) code = keep(fresh());
    let room = await channel(lobby, code), off = null;
    const me = () => lobby.peers().find(p => p.sameTab)?.peer;
    const born = Date.now();
    let pad = null, cur = null, base = null, seen = 0, sent = "";
    let sx = 0, sy = 0, lx = 0, ly = 0, stickOn = false, navAt = 0, navDir = "";
    const down = {}, upAt = {};

    /* סמן לתפריטים ולמשחקי העכבר */
    const dot = document.createElement("div");
    dot.style.cssText = "position:fixed;z-index:90;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#ffd23f;border:4px solid #251534;box-shadow:0 0 0 3px #fff;pointer-events:none;display:none";
    document.body.append(dot);
    const badge = document.createElement("div");
    badge.setAttribute("role", "status");
    badge.id = "rcb"; badge.style.cssText = "position:fixed;z-index:50;left:14px;bottom:14px;padding:9px 16px;border-radius:12px;background:#251534;color:#ffe9b8;border:2px solid #d9a441;font:500 15px/1.35 Heebo,Arial,sans-serif;pointer-events:none;max-width:min(270px,23vw)";
    document.body.append(badge);
    if (touch) badge.style.display = "none"; /* במסך מגע הקוד מופיע רק בתפריט */
    let badgeT = 0;
    const place = up => { badge.style.top = up ? "68px" : "auto"; badge.style.bottom = up ? "auto" : "14px"; };
    const say = (t, ms) => { clearTimeout(badgeT); place(false); badge.textContent = t; badge.hidden = !t; if (ms) badgeT = setTimeout(() => { badge.hidden = true; }, ms); };
    const invite = () => {
      say("לשחק עם הטלפון כשלט? פתחו בו את המשחק, לחצו למעלה על ״שליטה מרחוק במחשב״ והקלידו:");
      const b = document.createElement("b");
      b.textContent = code;
      b.style.cssText = "display:block;direction:ltr;text-align:center;font:400 " + (SITE ? "clamp(20px,3.1vw,34px)" : "38px") + "/1.15 'Suez One',serif;letter-spacing:.16em;color:#fff";
      badge.append(b); place(true); /* במסך הפתיחה למעלה, כדי לא להסתיר את בחירת הגיבור */
    };
    if (SITE && room === lobby) say("אין כרגע חיבור לשלט. מנסים שוב…"); else invite();

    const G = () => window.__G;
    const mode = () => {
      const g = G();
      if (!g) return "load";
      if (g.mode === "game") return "game";
      if (g.mode !== "play" || g.talk.live || $("card").classList.contains("on")) return "ui";
      return "play";
    };
    /* הקוד מוצג רק בטעינה ובמסך הפתיחה, לא במהלך המשחק */
    const atStart = () => !G() || G().mode === "title";
    const frameEl = () => $("gf").querySelector("iframe");
    /* המסמך שמקבל את הקלט כרגע, וההזחה שלו על המסך */
    const target = () => {
      if (mode() === "game") {
        const f = frameEl();
        try { if (f && f.contentDocument && f.contentDocument.body) { const r = f.getBoundingClientRect(); prep(f.contentWindow); return { w: f.contentWindow, d: f.contentDocument, x: r.left, y: r.top, W: r.width, H: r.height }; } } catch { /* אין גישה */ }
        return null;
      }
      return { w: window, d: document, x: 0, y: 0, W: innerWidth, H: innerHeight };
    };

    /* אירועים מלאכותיים אינם יכולים לתפוס או לנעול את העכבר, ולכן מדמים את זה בתוך משחק־המשנה */
    let syn = false, cap = null, lock = null;
    function prep(w) {
      if (w.__pad) return;
      w.__pad = true; cap = lock = null;
      const E = w.Element.prototype, d = w.document;
      const oc = E.setPointerCapture, or = E.releasePointerCapture, ol = E.requestPointerLock, ox = d.exitPointerLock;
      E.setPointerCapture = function (id) { if (syn) cap = this; else return oc.call(this, id); };
      E.releasePointerCapture = function (id) { if (syn) cap = null; else return or.call(this, id); };
      const real = Object.getOwnPropertyDescriptor(w.Document.prototype, "pointerLockElement");
      if (real) Object.defineProperty(d, "pointerLockElement", { configurable: true, get: () => lock || real.get.call(d) });
      const tell = () => d.dispatchEvent(new w.Event("pointerlockchange"));
      if (ol) E.requestPointerLock = function (...a) { if (!syn) return ol.apply(this, a); lock = this; setTimeout(tell, 0); return Promise.resolve(); };
      if (ox) d.exitPointerLock = function () { if (!lock) return ox.call(d); lock = null; setTimeout(tell, 0); };
    }

    function key(type, k, code) {
      const t = target();
      if (!t) return;
      const el = t.d.activeElement || t.d.body;
      const codes = { Enter: 13, Escape: 27, " ": 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
      const e = new t.w.KeyboardEvent(type, { key: k, code, bubbles: true, cancelable: true, keyCode: codes[k] || k.toUpperCase().charCodeAt(0) });
      const free = el.dispatchEvent(e);
      if (type === "keydown" && k === "Enter" && free && t.w !== window && /^(BUTTON|A)$/.test(el.tagName) && el.isConnected) el.click();
    }
    function press(b) { if (!down[b]) { down[b] = true; key("keydown", ...KEY[b]); } }
    function release(b) { if (down[b]) { down[b] = false; key("keyup", ...KEY[b]); } }
    function releaseAll() {
      for (const b in KEY) release(b);
      for (const a of ARROWS) if (down[a]) { down[a] = false; key("keyup", a, a); }
      if (mouse.on) mouseBtn(false);
      stick(0, 0);
      if (G()) G().keys.Shift = false;
    }

    /* ג׳ויסטיק: ישר לתוך המשחק, בלי אירועי מגע מדומים */
    function stick(x, y) {
      const on = Math.hypot(x, y) > .12;
      if (!on && !stickOn) return;
      G()?.stick(on ? x : 0, on ? y : 0);
      stickOn = on;
    }

    /* עכבר */
    const mouse = { x: innerWidth / 2, y: innerHeight / 2, on: false, el: null, hide: 0 };
    function fire(t, el, types, dx, dy) {
      const o = { bubbles: true, cancelable: true, composed: true, view: t.w, clientX: mouse.x - t.x, clientY: mouse.y - t.y, screenX: mouse.x, screenY: mouse.y, movementX: dx, movementY: dy, button: 0, buttons: mouse.on ? 1 : 0 };
      syn = true;
      try { for (const n of types) el.dispatchEvent(n.startsWith("pointer") ? new t.w.PointerEvent(n, { ...o, pointerId: 978, pointerType: "mouse", isPrimary: true }) : new t.w.MouseEvent(n, o)); }
      finally { syn = false; }
    }
    const under = t => lock || cap || t.d.elementFromPoint(mouse.x - t.x, mouse.y - t.y) || t.d.body;
    function mouseMove(dx, dy) {
      const t = target();
      if (!t || (!dx && !dy)) return;
      if (!lock) { mouse.x = clamp(mouse.x + dx, t.x + 2, t.x + t.W - 2); mouse.y = clamp(mouse.y + dy, t.y + 2, t.y + t.H - 2); }
      mouse.hide = performance.now() + 5000;
      const el = under(t);
      fire(t, el, ["pointermove", "mousemove"], dx, dy);
    }
    function mouseBtn(on) {
      const t = target();
      if (!t) { mouse.on = false; return; }
      mouse.hide = performance.now() + 5000;
      const el = under(t);
      if (on) { mouse.on = true; mouse.el = el; fire(t, el, ["pointerdown", "mousedown"], 0, 0); }
      else {
        mouse.on = false;
        fire(t, el, ["pointerup", "mouseup"], 0, 0);
        cap = null;
        if (!lock) { const e2 = under(t); if (mouse.el && (e2 === mouse.el || mouse.el.contains(e2))) { syn = true; try { e2.focus?.({ preventScroll: true }); e2.dispatchEvent(new t.w.MouseEvent("click", { bubbles: true, cancelable: true, view: t.w, clientX: mouse.x - t.x, clientY: mouse.y - t.y })); } finally { syn = false; } } }
      }
    }

    /* מי מחזיק בשלט: הטלפון הראשון שהקליד את הקוד של המחשב הזה */
    let dup = 0, offPad = null, mending = false;
    /* החדר נסגר (המחשב ישן, הרשת נפלה): נכנסים אליו מחדש עם אותו קוד, כדי שהקוד שעל המסך תמיד יעבוד */
    async function mend() {
      if (mending) return; mending = true;
      off?.(); offPad?.(); off = offPad = null; pad = cur = base = null; releaseAll();
      for (let k = 0; ; k++) {
        await nap(Math.min(1500 + k * 1500, 10000));
        try { room = await lobby.join("pad-" + code); break; } catch (e) { if (e && /^(revoked|not_granted|not_permitted|capability_)/.test(e.code || "")) { say("החיבור לשלט נותק. רעננו את הדף."); return; } }
      }
      sent = ""; mending = false; if (atStart()) invite(); listen();
    }
    /* המצב מגיע בשני נתיבים: הודעה מיידית (pad) ונוכחות (גיבוי). לוקחים תמיד את החדש ביותר לפי המונה h */
    function take(v) {
      if (cur && num(v.h) <= num(cur.h)) return;
      cur = v; seen = 0;
      if (!base) base = { n: (Array.isArray(v.n) ? v.n : []).slice(0, BTN.length), lx: num(v.lx), ly: num(v.ly) };
    }
    const clash = peers => !pad && peers.some(p => !p.sameTab && p.presence.g?.host === 1 && p.presence.g.code === code && (num(p.presence.g.t) < born || (num(p.presence.g.t) === born && p.peer < me())));
    function listen() {
      offPad = room.on("pad", msg => {
        const v = msg.data;
        if (msg.peer !== pad || !v || typeof v !== "object" || v.to !== me() || v.code !== code) return;
        take(v);
        if (v.ping) room.emit("pad", { pong: num(v.ping), to: pad }).catch(() => {});
      }, () => {});
      off = room.onPeers(({ peers }) => {
        const mine = me();
        /* שני מחשבים שהגרילו אותו קוד: המאוחר מחליף קוד */
        if (clash(peers)) dup ||= setTimeout(() => { dup = 0; if (clash(room.peers())) change(); }, 4000); /* המתנה: אולי זה רק הדף הזה לפני רענון */
        const ok = peers.filter(p => !p.sameTab && p.kind === "viewer" && p.presence.p && typeof p.presence.p === "object" && p.presence.p.to === mine && p.presence.p.code === code && Date.now() - num(p.updatedAt) < 3000);
        const p = ok.find(q => q.peer === pad) || (pad && peers.some(q => q.peer === pad) ? null : ok[0]);
        if (!p) { if (pad && !peers.some(q => q.peer === pad)) { pad = cur = base = null; releaseAll(); if (atStart()) invite(); else say("השלט התנתק.", 3000); } return; }
        if (p.peer !== pad) { releaseAll(); pad = p.peer; cur = base = null; lx = ly = 0; say("השלט מחובר. לשמיעת צלילים לחצו פעם אחת במחשב.", 4000); }
        take(p.presence.p);
      }, () => { mend(); });
    }
    async function change() {
      off?.(); offPad?.(); off = offPad = null; const old = room;
      code = keep(fresh()); sent = "";
      if (old !== lobby) old.leave().catch(() => {});
      room = await channel(lobby, code);
      if (atStart() && !pad) invite();
      listen();
    }
    if (SITE && room === lobby) mend(); else listen();

    function handleButtons(s, now, m) {
      BTN.forEach((b, i) => {
        const held = !!(num(s.d) & (1 << i)), finger = !!(num(s.d) & (1 << BTN.indexOf("down"))), hits = num(s.n?.[i]) - num(base.n[i]);
        base.n[i] = num(s.n?.[i]);
        if (b === "exit") { if (hits > 0 && G()?.mode === "game") { releaseAll(); lock = cap = null; G().leave(); } return; }
        if (b === "tap" || (b === "down" && m !== "play")) {
          if (hits > 0) { if (mouse.on) mouseBtn(false); mouseBtn(true); upAt.mouse = now + 60; }
          if (mouse.on && !finger && now > (upAt.mouse || 0)) mouseBtn(false);
          return;
        }
        if (b === "act" && hits > 0 && m === "play" && $("act").hidden && window.__crewJoin && window.__crewJoin()) return;
        if (hits > 0) { release(b); press(b); upAt[b] = now + 80; }
        if (down[b] && !held && now > upAt[b]) release(b);
      });
    }

    let last = 0, was = "";
    /* כשהמשחק רץ הוא קורא ל-tick בתחילת כל פריים, כך שמה שהגיע מהטלפון נכנס עוד באותו פריים */
    let called = 0;
    window.__pre = now => { called = now; tick(now); };
    const spare = now => { requestAnimationFrame(spare); if (now - called > 100) tick(now); };
    function tick(now) {
      const m = mode(), k = Math.min(3, (now - last) / 16.7); seen += Math.min(100, now - last); last = now; /* seen: זמן מאז העדכון האחרון, בלי לספור תקיעות של המחשב */
      if (m !== was) { releaseAll(); sx = sy = 0; if (m === "play" || m === "load") mouse.hide = 0; if (m !== "game") lock = cap = null; was = m; if (m === "ui" || m === "game") { navAt = now + 250; } if (!pad) { if (atStart()) invite(); else say(""); } }
      dot.style.display = pad && !lock && now < mouse.hide && m !== "play" ? "block" : "none";
      dot.style.left = mouse.x + "px"; dot.style.top = mouse.y + "px";
      if (pad && seen > 3000) { pad = cur = base = null; releaseAll(); if (atStart()) invite(); else say("השלט התנתק.", 3000); } /* טלפון שנסגר משחרר את המחשב לשלט אחר */
      if (!pad || !cur || !base || m === "load") return;
      const g = G(), live = seen < 1600, s = live ? cur : { x: 0, y: 0, d: 0, n: cur.n, lx: cur.lx, ly: cur.ly };
      handleButtons(s, now, m);
      const tx = clamp(num(s.x), -1, 1), ty = clamp(num(s.y), -1, 1);
      sx = tx; sy = ty; /* בלי החלקה: כל החלקה כאן מורגשת כהשהיה */
      /* מצלמה או סמן */
      lx += num(s.lx) - base.lx; ly += num(s.ly) - base.ly; base.lx = num(s.lx); base.ly = num(s.ly);
      const dx = lx, dy = ly; lx = ly = 0;
      const moved = Math.abs(dx) + Math.abs(dy) > .02;
      if (m === "play") {
        stick(sx, sy);
        g.keys.Shift = Math.hypot(sx, sy) > .92;
        if (moved) { g.cam.yaw -= dx * .0075; g.cam.pitch = clamp(g.cam.pitch - dy * .006, -1.25, .7); g.cam.drag = 1.6; }
        return;
      }
      if (moved) { const z = lock ? 2.2 : Math.max(1.6, innerWidth / 480); mouseMove(dx * z, dy * z); }
      const dirs = { ArrowLeft: tx < -.45, ArrowRight: tx > .45, ArrowUp: ty < -.45, ArrowDown: ty > .45 };
      if (m === "game") {
        for (const d of ARROWS) if (!!dirs[d] !== !!down[d]) { down[d] = !!dirs[d]; key(down[d] ? "keydown" : "keyup", d, d); }
      } else {
        const d = Math.max(Math.abs(tx), Math.abs(ty)) < .45 ? "" : Math.abs(tx) > Math.abs(ty) ? (tx < 0 ? ARROWS[0] : ARROWS[1]) : (ty < 0 ? ARROWS[2] : ARROWS[3]);
        if (!d) { navDir = ""; }
        else if (now > navAt) { key("keydown", d, d); key("keyup", d, d); navAt = now + (d === navDir ? 170 : 380); navDir = d; }
      }
    }
    requestAnimationFrame(spare);
    window.__pad = { get ready() { return !(SITE && room === lobby); }, get code() { return code; }, get on() { return !!pad; } };

    /* מה שהשלט צריך להציג */
    setInterval(() => {
      const g = G(), m = mode();
      const h = g ? g.HEROES[g.S.hero] : null;
      const act = m === "play" && !$("act").hidden ? $("actt").textContent : m === "play" && $("crew")?.querySelector("button") ? "להצטרף לחבר" : "";
      const o = { host: 1, code, pad, t: born, m, act: String(act).slice(0, 60), hero: h ? String(h.n).slice(0, 30) : "", c: h ? h.c : "", game: m === "game" ? $("gt").textContent.slice(0, 40) : "" };
      const j = JSON.stringify(o);
      if (j !== sent) { sent = j; if (!mending) room.presence({ g: o }).catch(() => { setTimeout(() => { sent = ""; }, 1000); }); else sent = ""; }
    }, 150);
  }

  /* ───────────── צד הטלפון ───────────── */
  const CSS = `
#pc,#pad{position:fixed;inset:0;z-index:80;background:#1e112a;color:#ffe9b8;font:500 16px/1.4 Heebo,Arial,sans-serif}
#pc{display:flex;flex-direction:column;justify-content:center;gap:16px;padding:calc(20px + var(--t)) calc(22px + var(--r)) calc(20px + var(--e)) calc(22px + var(--l));overflow:auto;background:rgba(24,13,33,.93)}
#pc h1{font:400 32px/1.15 "Suez One",serif;margin:0;color:#ffe9b8}
#pc p{margin:0;font-size:17px;color:#f3e3c4;min-height:48px}
#pc button{font-family:"Suez One",serif;font-size:20px;border-radius:14px;min-height:56px;background:#3d2650;color:#ffe9b8;border:2px solid #6d4a8c;touch-action:manipulation}
#pc button.go{background:#c98a2b;border-color:#ffe08a;color:#fff7df;font-size:23px;min-height:64px}
#pc output{display:flex;direction:ltr;justify-content:center;gap:10px}
#pc output i{width:58px;height:66px;border-radius:12px;border:2px solid #d9a441;background:#0004;font:400 40px/62px "Suez One",serif;text-align:center;color:#fff}
#pc output.n6{gap:7px}#pc output.n6 i{width:min(48px,13vw);height:58px;font-size:34px;line-height:54px}
#pk{display:grid;direction:ltr;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
#pc #pk button{font-size:26px}#pc #pk .w{font-size:17px;background:none}
@media (orientation:landscape){#pc.code{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto auto;align-content:center;column-gap:28px;row-gap:12px}#pc.code #pk{grid-area:1/2/4/3}#pc #pk button{min-height:48px;font-size:23px}}

/* השלט: מסך אחד שלם, בלי מסגרת ובלי ציור של ג׳ויסטיק. רק הלחצנים, במקום שהאגודלים מחפשים אותם */
#pad{container-type:size;overflow:hidden;touch-action:none;direction:ltr}
@media (orientation:portrait){#pad{inset:auto;top:0;left:0;width:100vh;width:100dvh;height:100vw;transform-origin:0 0;transform:translateX(100vw) rotate(90deg)}}
#gp{--u:min(calc(100cqw/900),calc(100cqh/430));position:relative;width:100%;height:100%}
#gp>*{position:absolute}
#pst{left:calc(50% - 160*var(--u));width:calc(320*var(--u));top:calc(12*var(--u));direction:rtl;text-align:center;font-size:max(12px,calc(17*var(--u)));line-height:1.2;color:#ffe9b8;pointer-events:none}
#pst.off{color:#ffb39a;font-weight:700}
#pjoy{left:0;top:0;width:44%;height:100%;touch-action:none}
#pjoy div{position:absolute;left:calc(80*var(--u));top:calc(50% - 88*var(--u));width:calc(220*var(--u));height:calc(220*var(--u));border-radius:50%;border:2px solid #ffffff59;opacity:.35;display:grid;place-items:center;will-change:transform}
#pjoy.on div{opacity:1}
#pjoy i{width:44%;height:44%;border-radius:50%;background:#ffffffa6;will-change:transform}
#plook{left:44%;top:0;right:0;height:100%;touch-action:none}#plook span{display:none}
#gp .pb{padding:0;border:2px solid #ffffff73;background:#ffffff14;color:#fff;font-family:"Suez One",serif;touch-action:none;direction:rtl}
#gp .f{width:calc(128*var(--u));height:calc(128*var(--u));margin:calc(-64*var(--u));border-radius:50%;font-size:max(13px,calc(25*var(--u)));line-height:1;white-space:nowrap}
#gp .f::after{content:"";position:absolute;inset:calc(-12*var(--u));border-radius:50%}
#gp [data-b=hero]{left:calc(100% - 200*var(--u));top:calc(50% - 92*var(--u))}#gp [data-b=power]{left:calc(100% - 304*var(--u));top:calc(50% + 12*var(--u));background:color-mix(in srgb,var(--h,#c33) 55%,transparent)}#gp [data-b=down]{left:calc(100% - 96*var(--u));top:calc(50% + 12*var(--u))}#gp [data-b=jump]{left:calc(100% - 200*var(--u));top:calc(50% + 116*var(--u))}
#gp [data-b=act]{left:calc(50% - 100*var(--u));width:calc(200*var(--u));bottom:calc(24*var(--u));height:calc(66*var(--u));border-radius:calc(33*var(--u));font-size:max(13px,calc(23*var(--u)))}
#gp .s{width:calc(96*var(--u));top:calc(50*var(--u));height:calc(52*var(--u));border-radius:calc(26*var(--u));font-size:max(12px,calc(19*var(--u)))}
#gp [data-b=map],#gp [data-b=exit]{left:calc(50% - 102*var(--u))}#gp [data-b=menu]{left:calc(50% + 6*var(--u))}
#gp .pb.on{background:#ffffff80;color:#1e112a}
#gp .dim{opacity:.35}#gp .hot{background:#c98a2b;border-color:#ffe08a}
`;
  function controller(lobby, room, code) {
    const s = { x: 0, y: 0, lx: 0, ly: 0, d: 0, n: BTN.map(() => 0), h: 0 };
    let hostId = null, info = null, dead = false, busy = false;
    /* הטלפון הוא עכשיו רק שלט: המשחק שמאחור נעצר ומשחרר את הזיכרון ואת המעבד הגרפי */
    window.__rc = window.__hold = true;
    try { const cv = $("cv"); if (window.__G) (cv.getContext("webgl2") || cv.getContext("webgl"))?.getExtension("WEBGL_lose_context")?.loseContext(); cv.style.display = "none"; } catch { /* לא חיוני */ }
    for (const i of ["load", "title", "rc", "hud"]) $(i)?.remove();
    const el = document.createElement("div");
    el.id = "pad";
    const face = (b, t) => `<button class="pb f" data-b="${b}"><span>${t}</span></button>`;
    el.innerHTML = `<div id="gp"><div id="pst" class="off" role="status">מתחברים…</div><div id="plook"><span></span></div><div id="pjoy"><div><i></i></div></div>
${face("hero", "גיבור")}${face("power", "כוח")}${face("down", "למטה")}${face("jump", "קפיצה")}
<button class="pb" data-b="act">פעולה</button><button class="pb s" data-b="map">מפה</button><button class="pb s" data-b="exit" hidden>לעולם</button><button class="pb s" data-b="menu">תפריט</button></div>`;
    document.body.append(el);
    const q = b => el.querySelector(`[data-b=${b}]`), txt = (e, t) => { e = e.querySelector("span") || e; if (e.textContent !== t) e.textContent = t; };
    /* כשהטלפון זקוף השלט מצויר מסובב ברבע סיבוב, ולכן גם התנועות מסתובבות */
    const upright = matchMedia("(orientation:portrait)");
    const turn = (x, y) => (upright.matches ? [y, -x] : [x, y]);
    /* שידור: שינוי כפתור יוצא מיד. תנועה יוצאת מיד ואז לכל היותר כל 34 אלפיות. נוכחות רק כגיבוי, כדי לא לבזבז את מכסת השידור */
    let direct = true, lastOut = 0, later = 0, rtt = 0;
    const state = () => ({ to: hostId, code, ...s, n: s.n.slice(), x: +s.x.toFixed(3), y: +s.y.toFixed(3), lx: Math.round(s.lx * 10) / 10, ly: Math.round(s.ly * 10) / 10 });
    const backup = () => { if (hostId && !busy) { s.h++; room.presence({ p: state() }).catch(() => {}); } };
    function out(extra) {
      clearTimeout(later); later = 0;
      if (!hostId || busy) return;
      lastOut = performance.now();
      if (!direct) { backup(); return; }
      s.h++;
      room.emit("pad", { ...state(), ...extra }).catch(e => { if (e && e.code === "not_permitted") { direct = false; backup(); } });
    }
    /* מכסה: עד כ־34 שידורים בשנייה עם רזרבה קצרה. שינוי גדול (התחלה, עצירה, פנייה) לא מחכה בכלל */
    let fuel = 24, fuelAt = performance.now(), px = 0, py = 0;
    const send = now => {
      const t = performance.now(), w = 32 - (t - lastOut);
      fuel = Math.min(24, fuel + (t - fuelAt) * .034); fuelAt = t;
      const sharp = Math.hypot(s.x - px, s.y - py) > .22;
      if (now === true || w <= 0 || (sharp && fuel > 2)) { fuel--; px = s.x; py = s.y; out(); } else later ||= setTimeout(() => { later = 0; fuel--; px = s.x; py = s.y; out(); }, w);
    };
    const hit = (b, on) => { const i = BTN.indexOf(b); if (on) { s.n[i]++; s.d |= 1 << i; try { navigator.vibrate?.(12); } catch { /* אין רטט */ } } else s.d &= ~(1 << i); send(true); };
    const grab = (e, t) => { e.preventDefault(); try { t.setPointerCapture(e.pointerId); } catch { /* לא חיוני */ } };
    const look = (dx, dy) => { const [a, b] = turn(dx, dy); s.lx += a; s.ly += b; send(); };

    /* כפתורים. "לחיצה" גם גוררת: מחזיקים ומחליקים את האגודל */
    el.querySelectorAll(".pb").forEach(b => {
      const n = b.dataset.b; let id = null, px = 0, py = 0;
      b.addEventListener("pointerdown", e => { if (id !== null) return; id = e.pointerId; px = e.clientX; py = e.clientY; grab(e, b); b.classList.add("on"); hit(n, true); });
      b.addEventListener("pointermove", e => { if (e.pointerId !== id || n !== "down" || !info || info.m === "play") return; look(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; });
      const up = e => { if (e.pointerId !== id) return; id = null; b.classList.remove("on"); hit(n, false); };
      b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
      b.addEventListener("contextmenu", e => e.preventDefault());
    });

    /* ג׳ויסטיק */
    const jz = $("pjoy"), ring = jz.firstElementChild, knob = ring.firstElementChild; let jid = null;
    let ox = 0, oy = 0, rx = 0, ry = 0; /* מרכז הטבעת על המסך, והמקום הקבוע שלה */
    const seat = () => { const [a, b] = turn(ox - rx, oy - ry); ring.style.transform = `translate(${a}px,${b}px)`; };
    const jm = e => {
      const R = ring.offsetWidth * .3; let dx = e.clientX - ox, dy = e.clientY - oy; const far = Math.hypot(dx, dy);
      if (far > R * 1.5) { const k = 1 - R * 1.5 / far; ox += dx * k; oy += dy * k; dx -= dx * k; dy -= dy * k; seat(); } /* הטבעת הולכת אחרי האגודל */
      let [x, y] = turn(dx / R, dy / R);
      const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; knob.style.transform = `translate(${x * R}px,${y * R}px)`;
      if (Math.hypot(x, y) < .14) x = y = 0; s.x = x; s.y = y; send();
    };
    const j0 = () => { jid = null; s.x = s.y = 0; knob.style.transform = ring.style.transform = ""; jz.classList.remove("on"); send(true); };
    jz.addEventListener("pointerdown", e => { if (jid !== null) return; jid = e.pointerId; grab(e, jz); const q = ring.getBoundingClientRect(); rx = q.left + q.width / 2; ry = q.top + q.height / 2; ox = e.clientX; oy = e.clientY; jz.classList.add("on"); seat(); jm(e); });
    jz.addEventListener("pointermove", e => { if (e.pointerId === jid) jm(e); });
    for (const t of ["pointerup", "pointercancel"]) jz.addEventListener(t, e => { if (e.pointerId === jid) j0(); });

    /* פד קטן: מצלמה בעולם, סמן בתפריטים ובמשחקים. הקשה = לחיצה */
    const lk = $("plook"); let lid = null, ax = 0, ay = 0, far = 0, t0 = 0;
    lk.addEventListener("pointerdown", e => { if (lid !== null) return; lid = e.pointerId; ax = e.clientX; ay = e.clientY; far = 0; t0 = e.timeStamp; grab(e, lk); });
    lk.addEventListener("pointermove", e => { if (e.pointerId !== lid) return; const dx = e.clientX - ax, dy = e.clientY - ay; ax = e.clientX; ay = e.clientY; far += Math.abs(dx) + Math.abs(dy); look(dx * 1.4, dy * 1.4); });
    lk.addEventListener("pointerup", e => { if (e.pointerId !== lid) return; lid = null; if (far < 9 && e.timeStamp - t0 < 280 && info && info.m !== "play") { hit("tap", true); hit("tap", false); } });
    lk.addEventListener("pointercancel", e => { if (e.pointerId === lid) lid = null; });

    const calm = () => { s.d = 0; el.querySelectorAll(".pb.on").forEach(b => b.classList.remove("on")); j0(); };
    addEventListener("visibilitychange", () => { if (document.hidden) calm(); else wake(); });
    async function wake() { try { await navigator.wakeLock.request("screen"); } catch { /* לא נתמך */ } }
    wake();

    function draw() {
      const st = $("pst"), m = info?.m, play = m === "play", inGame = m === "game", world = !m || play || m === "load";
      st.classList.toggle("off", !info || dead || busy);
      txt(st, dead ? "החיבור נותק. רעננו את הדף." : !info ? "המחשב " + code + " לא נמצא כרגע" : busy ? "שלט אחר כבר מחובר למחשב הזה" : inGame ? info.game || "במשחק" : play ? "" : m === "load" ? "המשחק נטען במחשב…" : "בוחרים עם הג׳ויסטיק");
      el.style.setProperty("--h", /^#[0-9a-f]{3,8}$/i.test(info?.c || "") ? info.c : "#c33");
      txt(q("act"), play ? info.act || "פעולה" : world || inGame ? "פעולה" : "אישור");
      txt(q("jump"), m === "ui" ? "אישור" : "קפיצה"); txt(q("down"), world ? "למטה" : "לחיצה"); txt(q("menu"), m === "ui" ? "סגירה" : inGame ? "עצירה" : "תפריט");
      q("act").style.fontSize = play && (info.act || "").length > 12 ? "max(10.5px,calc(18*var(--u)))" : "";
      q("act").classList.toggle("hot", !!(play && info.act)); q("exit").hidden = !inGame; q("map").hidden = inGame;
      q("hero").classList.toggle("dim", !world); q("power").classList.toggle("dim", m === "ui");
    }
    el.addEventListener("pointerup", phoneFull, { once: true });
    draw();
    let told = null, drawn = "";
    room.on("pad", msg => { const v = msg.data; if (msg.peer === hostId && v && v.to === lobby.peers().find(p => p.sameTab)?.peer && v.pong) { rtt = Math.max(1, Math.round(performance.now() - num(v.pong))); draw(); } }, () => {});
    room.onPeers(({ peers }) => {
      const h = peers.find(p => !p.sameTab && p.presence.g && p.presence.g.host === 1 && p.presence.g.code === code);
      const id = h ? h.peer : null, g = h ? h.presence.g : null, mine = lobby.peers().find(p => p.sameTab)?.peer;
      info = g ? { m: String(g.m), act: String(g.act || ""), game: String(g.game || ""), c: String(g.c || "") } : null;
      const was = busy;
      busy = !!(g && g.pad && g.pad !== mine);
      if (id !== hostId) { hostId = id; if (!id) room.presence({ p: null }).catch(() => {}); }
      if (busy && !was) room.presence({ p: null }).catch(() => {});
      if (hostId && hostId !== told) { told = hostId; backup(); }
      if (!hostId) told = null;
      const key = JSON.stringify([info, busy, hostId]);
      if (key !== drawn) { drawn = key; draw(); }
    }, () => { dead = true; info = null; draw(); });
    setInterval(() => { if (!document.hidden) backup(); }, 500);
    setInterval(() => { if (!document.hidden && direct) out({ ping: performance.now() }); }, 2500);
  }

  /* מסך מלא בטלפון. הדפדפן מתיר זאת רק מתוך נגיעה, ולכן זה קורה בלחיצה על "שלט למחשב", ושוב בנגיעה הראשונה בשלט אם לא הצליח */
  async function phoneFull() {
    const root = document.documentElement, f = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!f || document.fullscreenElement || document.webkitFullscreenElement) return;
    try { await f.call(root, { navigationUI: "hide" }); await screen.orientation.lock("landscape"); } catch { /* לא נתמך במכשיר */ }
  }

  /* מחפשים מחשב פתוח עם הקוד הזה. מחזיר את החדר שלו, או null */
  async function seek(code, ms) {
    const lobby = await roomP;
    if (!lobby) return null;
    const room = await channel(lobby, code), spots = room === lobby ? [lobby] : [room, lobby];
    const spot = await new Promise(done => {
      const offs = [], fin = r => { clearTimeout(t); setTimeout(() => offs.forEach(f => f()), 0); done(r); };
      const t = setTimeout(() => fin(null), ms);
      for (const r of spots) offs.push(r.onPeers(({ peers }) => { if (peers.some(q => !q.sameTab && q.presence.g?.host === 1 && q.presence.g.code === code)) fin(r); }, () => {}));
    });
    if (spot !== room && room !== lobby) room.leave().catch(() => {});
    return spot ? { lobby, room: spot, code } : null;
  }
  /* הוקלד הקוד של "משחק עם חברים"? אם המשחק ההוא פתוח במחשב של אותו חשבון, ממשיכים לקוד השלט שלו */
  async function viaGame(code) {
    const lobby = await roomP; if (!lobby || SITE) return null;
    let r; try { r = await lobby.join("mp-" + code); } catch { return null; }
    let all = [];
    for (let k = 0; k < 6; k++) { await nap(400); all = r.peers().filter(p => !p.sameTab && (p.presence.mp || p.presence.w)); if (all.some(p => p.presence.rc)) break; }
    r.leave().catch(() => {});
    const own = all.filter(p => p.isMe && /^\d{4}$/.test(p.presence.rc || ""));
    return all.length ? { rc: own.length === 1 ? own[0].presence.rc : "" } : null;
  }
  const NOROOM = SITE ? "אין כרגע חיבור. בדקו את האינטרנט ונסו שוב." : "השלט לא זמין בכניסה הזאת. צריך להיכנס לקישור עם חשבון Claude שהמשחק שותף איתו.";

  /* "שליטה מרחוק במחשב": קודם החיבור האחרון, אם המחשב ההוא עדיין פתוח. אם לא, הקלדת קוד */
  async function remote() {
    if ($("pc")) return;
    phoneFull();
    window.__hold = true;
    if (!$("pcss")) { const st = document.createElement("style"); st.id = "pcss"; st.textContent = CSS; document.head.append(st); }
    const c = document.createElement("div"); c.id = "pc"; c.setAttribute("role", "dialog"); c.setAttribute("aria-label", "שליטה מרחוק במחשב");
    document.body.append(c);
    const shut = () => { c.remove(); window.__hold = false; };
    const join = f => { c.remove(); try { localStorage.setItem("mk-pad-last", f.code); } catch { /* לא חיוני */ } controller(f.lobby, f.room, f.code); };
    let old = ""; try { old = localStorage.getItem("mk-pad-last") || ""; } catch { /* לא חיוני */ }
    if (!CODE.test(old)) return enterCode(c, shut, join, "");
    let left = false, found = null;
    c.innerHTML = `<h1>שליטה מרחוק במחשב</h1><p role="status">בודקים אם המחשב האחרון עדיין פתוח…</p><button class="go" id="pcl" hidden></button><button id="pcn">להקליד קוד אחר</button><button id="pcx">חזרה למשחק</button>`;
    const go = f => { left = true; if (f && f.room !== f.lobby) f.room.leave().catch(() => {}); };
    $("pcx").onclick = () => { go(found); shut(); };
    $("pcn").onclick = () => { go(found); enterCode(c, shut, join, ""); };
    found = await seek(old, 5000);
    if (left) { if (found) go(found); return; }
    if (!found) return enterCode(c, shut, join, "המחשב האחרון כבר לא פתוח.");
    c.querySelector("p").textContent = "המחשב האחרון שלכם עדיין פתוח.";
    const b = $("pcl"); b.textContent = "להתחבר שוב למחשב " + old; b.hidden = false; b.onclick = () => join(found);
  }

  function enterCode(c, shut, join, why) {
    c.className = "code";
    c.innerHTML = `<h1>שליטה מרחוק במחשב</h1><p role="status"></p><output class="n${LEN}">${"<i></i>".repeat(LEN)}</output><div id="pk">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button>${n}</button>`).join("")}<button class="w" data-k="back">חזרה</button><button>0</button><button class="w" data-k="del">מחיקה</button></div>`;
    const p = c.querySelector("p"), box = c.querySelectorAll("output i"); let v = "", wait = false;
    p.textContent = (why ? why + " " : "") + "הקלידו את " + (SITE ? "שש" : "ארבע") + " הספרות שמופיעות על מסך המשחק במחשב.";
    const show = () => box.forEach((b, i) => { b.textContent = v[i] || ""; });
    async function go() {
      wait = true; p.textContent = "מחפשים את המחשב…";
      let f = await seek(v, 5000), g = null;
      if (!f && c.isConnected && (g = await viaGame(v)) && g.rc) f = await seek(g.rc, 6000);
      if (!c.isConnected) { if (f && f.room !== f.lobby) f.room.leave().catch(() => {}); return; }
      if (f) return join(f);
      p.textContent = g ? "זה הקוד לחברים. הקוד לשלט כתוב במחשב, במסך הפתיחה וגם בתפריט Esc ליד ״קוד לשלט״." : (await roomP) ? "לא מצאנו מחשב עם הקוד " + v + ". ודאו שהמשחק פתוח במחשב, רעננו אותו ונסו שוב." : NOROOM;
      v = ""; wait = false; show();
    }
    $("pk").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.k === "back") { shut(); return; }
      if (wait) return;
      if (b.dataset.k === "del") v = v.slice(0, -1); else if (v.length < LEN) v += b.textContent;
      show(); if (v.length === LEN) go();
    };
  }

  if (touch) $("rc").onclick = remote;
  /* הכפתורים הנלווים יושבים למטה, מתחת ל"התחילו לשחק", כדי שלמעלה יישאר רק שם המשחק. לבד: כל הרוחב. שניים: חצי חצי */
  const low = $("gw");
  const lay = document.createElement("style");
  lay.textContent = `#title #gw{flex-wrap:wrap;justify-content:center;width:100%;max-width:460px;gap:10px}
#title #gw #go,#title #gw #mpb{flex:1 1 calc(50% - 5px);min-width:0}
#title #gw #insb,#title #gw #rc,#title #gw #rco,#title #gw #lv{order:2;position:static;flex:1 1 calc(50% - 5px);min-width:0;min-height:48px;margin:0;justify-content:center;border-radius:14px}
#title #gw #lv{font-size:14px}
@media (max-height:480px){#title #gw #go,#title #gw #mpb{min-height:44px}#title #gw #insb,#title #gw #rc,#title #gw #rco,#title #gw #lv{min-height:36px}}`;
  document.head.append(lay);
  if (low && $("rc")) low.append($("rc"));
  if (phone) return;
  if (!SITE || window.__lp) { host(); return; }
  /* באתר מתחברים רק כשמבקשים שלט, כדי לא להחזיק חיבור פתוח לכל מי שמשחק לבד */
  let had = ""; try { had = sessionStorage.getItem("mk-pad-code") || ""; } catch { /* לא חיוני */ }
  if (CODE.test(had)) { host(); return; }
  if (touch) return;
  const b = document.createElement("button"); b.id = "rco"; b.dataset.f = ""; b.type = "button"; b.textContent = "הטלפון כשלט";
  b.style.cssText = "min-height:48px;padding:6px 18px;border-radius:14px;background:#251534;color:#ffe9b8;border:2px solid #d9a441;font:500 17px Heebo,Arial,sans-serif;cursor:pointer";
  b.onclick = () => { b.remove(); $("go").focus(); host(); };
  (low || $("title")).append(b);
})();
