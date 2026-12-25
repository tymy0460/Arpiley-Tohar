/* שלט משחק (פלייסטיישן, וגם כל שלט אחר שהדפדפן מכיר) שמחובר למחשב בכבל או ב-Bluetooth.
   הקובץ עצמאי: הוא קורא את השלט בכל פריים ומתרגם אותו למקשים, לג׳ויסטיק ולמצלמה של game.js, ולמקשים של משחקי הצד.
   במסך מפוצל השלט הראשון הוא של שחקן 1 והשני של שחקן 2. */
(() => {
  "use strict";
  if (!navigator.getGamepads || !window.__keys) return;
  const KS = window.__keys;
  const $ = id => document.getElementById(id), G = () => window.__G, lp = window.__lp || 0;
  /* סדר הכפתורים במיפוי הרגיל של הדפדפן */
  const X = 0, O = 1, SQ = 2, TR = 3, L1 = 4, R1 = 5, L2 = 6, R2 = 7, SHARE = 8, OPT = 9, L3 = 10, R3 = 11, UP = 12, DN = 13, LT = 14, RT = 15, TOUCH = 17;
  const ARROWS = { [UP]: "ArrowUp", [DN]: "ArrowDown", [LT]: "ArrowLeft", [RT]: "ArrowRight" };
  const CODE = { " ": "Space", Enter: "Enter", Escape: "Escape", Control: "ControlLeft", Shift: "ShiftLeft" };
  const NUM = { Enter: 13, Escape: 27, " ": 32, Control: 17, Shift: 16, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
  let blocked = false;

  /* ───────────── קריאת השלט ───────────── */
  const dz = (x, y) => { const l = Math.hypot(x, y); if (l < .16) return [0, 0]; const k = Math.min(1, (l - .16) / .8) / l; return [x * k, y * k]; };
  /* דפדפן שלא זיהה את השלט (Firefox ב-Windows) נותן את הכפתורים לפי הסדר של סוני, ואת החיצים כציר אחד */
  function sony(p) {
    const b = i => p.buttons[i] ? p.buttons[i].value || +p.buttons[i].pressed : 0, a = p.axes, h = a.length > 9 ? a[9] : 9;
    const at = (...v) => +v.some(q => Math.abs(h - q) < .08);
    return { b: [b(1), b(2), b(0), b(3), b(4), b(5), b(6), b(7), b(8), b(9), b(10), b(11), at(-1, -.714, 1), at(-.143, .143, .429), at(.429, .714, 1), at(-.714, -.429, -.143), b(12), b(13)], a: [a[0], a[1], a[2], a.length > 5 ? a[5] : a[3]] };
  }
  function read() {
    let all;
    try { all = [...navigator.getGamepads()].filter(p => p && p.connected && p.buttons.length > 9 && p.axes.length > 1); blocked = false; } catch { blocked = true; return null; }
    const p = all[lp ? lp - 1 : 0];
    if (!p) return null;
    const r = p.mapping !== "standard" && /054c|sony|playstation|dual(sense|shock)|wireless controller/i.test(p.id) ? sony(p) : { b: p.buttons.map(b => b.value || +b.pressed), a: p.axes };
    const n = v => (isFinite(v) ? +v : 0);
    return { p, b: r.b, l: dz(n(r.a[0]), n(r.a[1])), r: dz(n(r.a[2]), n(r.a[3])) };
  }

  /* ───────────── שליחת מקשים ───────────── */
  const frame = () => { const f = document.querySelector("#gf iframe"); try { return f && f.contentDocument && f.contentDocument.body ? f.contentWindow : null; } catch { return null; } };
  function key(type, k, game) {
    const w = game ? frame() : window;
    if (!w) return;
    const d = w.document, el = d.activeElement && d.activeElement !== d.documentElement ? d.activeElement : d.body;
    const code = CODE[k] || (/^Arrow/.test(k) ? k : "Key" + k.toUpperCase());
    const open = el.dispatchEvent(new w.KeyboardEvent(type, { key: k, code, bubbles: true, cancelable: true, keyCode: NUM[k] || k.toUpperCase().charCodeAt(0) }));
    /* לחיצה מלאכותית אינה מפעילה כפתור מעצמה */
    if (game && type === "keydown" && k === "Enter" && open && /^(BUTTON|A)$/.test(el.tagName) && el.isConnected) el.click();
  }
  /* מה כל כפתור מחזיק כרגע. משחררים בדיוק את מה שנלחץ, גם אם בינתיים נפתח תפריט */
  const held = {};
  const press = (i, k, game) => { free(i); held[i] = [k, game]; key("keydown", k, game); };
  const free = i => { const h = held[i]; if (h) { delete held[i]; key("keyup", ...h); } };
  const letAll = () => { for (const i in held) free(i); const g = G(); if (g) { if (moving) g.stick(0, 0); if (ran) g.keys.Shift = false; aim(false); } moving = ran = false; };
  let moving = false, ran = false, aimed = false;
  const race = () => { const A = window.__ar && window.__ar.A; return A && A.pedals ? A : null; };
  const ar = () => { const A = window.__ar && window.__ar.A; return A && A.world ? A : null; };
  const aim = on => { if (on === aimed) return; aimed = on; const A = ar(); if (A && A.dbg && "aim" in A.dbg) A.dbg.aim = on; };

  /* איפה נמצאים: בעולם, בתפריט, או בתוך משחק צד */
  const mode = () => {
    const g = G();
    if (!g) return "load";
    if (g.mode === "game") { const w = frame(); if (!w) return "load"; try { return w.__K && w.__K.play && w.__K.play() ? "game" : "gmenu"; } catch { return "gmenu"; } }
    if ($("fsk")) return "film";
    if (g.mode !== "play" || g.talk.live || $("card").classList.contains("on") || $("news") || $("lrn")) return "ui";
    return "play";
  };

  /* שאלה בקרב: שלוש תשובות, וכל אחת בחץ שבצד שלה */
  const asks = () => { const q = $("arq"); if (!q || q.hidden || !ar()) return null; const L = [...q.querySelectorAll("[data-l]")].filter(b => b.offsetWidth); return L.length ? L : null; };
  const seats = L => {
    const c = L.map(b => { const r = b.getBoundingClientRect(); return { b, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    const row = Math.max(...c.map(o => o.x)) - Math.min(...c.map(o => o.x)) > 60;
    c.sort((a, b) => (row ? a.x - b.x : a.y - b.y));
    const D = c.length === 2 ? (row ? [LT, RT] : [UP, DN]) : row ? [LT, UP, RT] : [UP, RT, DN];
    return c.map((o, i) => [D[i], o.b]);
  };
  const SIDE = { [UP]: "למעלה", [DN]: "למטה", [LT]: "שמאלה", [RT]: "ימינה" };

  function slot(d) {
    const A = ar(), v = A.dbg && A.dbg.inv, n = v ? v.length : 0;
    if (n < 2) return;
    let i = [...document.querySelectorAll("#brs .sl button")].findIndex(b => b.classList.contains("on"));
    A.dbg.pickSlot(((i < 0 ? 0 : i) + d + n) % n);
  }

  /* ───────────── לחיצה על כפתור ───────────── */
  function down(i, m) {
    const g = G();
    if (m === "ui") {
      if (i === X || i === TR) press(i, "Enter");
      else if (i === O || i === OPT) press(i, "Escape");
      else if (i === SHARE || i === TOUCH) press(i, "m");
      return;
    }
    if (m === "film") { /* סרטון ההדרכה: מדלגים או מתחילים */
      if (!$("fgo").hidden) { if (i === X || i === OPT) $("fgo").click(); } else if (i === O || i === OPT) $("fsk").click();
      return;
    }
    if (m === "gmenu") {
      if (i === X || i === TR) press(i, "Enter", true);
      else if (i === O || i === OPT) press(i, "Escape", true);
      else if (i === SHARE) g.leave();
      return;
    }
    const A = ar(), fight = m === "play" && A && A.dbg && A.dbg.pickSlot, a = (fight ? KS.b : KS.w)[i];
    if (m === "game") { /* במשחקי הצד: אותן פעולות, במקשים שלהם */
      const k = { jump: " ", power: "z", act: "Enter", down: "c", ride: "x", hero: "x", sprint: "Shift", menu: "Escape" }[a];
      if (ARROWS[i]) return; /* מוחזקים כחיצים */
      if (k) press(i, k, true); else if (a === "map") g.leave();
      return;
    }
    if (m !== "play") return;
    if (fight) { /* קרב המילים */
      const q = asks();
      if (q && ARROWS[i]) { const s = seats(q).find(s => s[0] === i); if (s) A.pick(+s[1].dataset.l); return; }
      if (a === "next") return slot(1);
      if (a === "back") return slot(-1);
      const k = { fire: "Enter", load: "r", wall: "f", ramp: "g", heal: "t", super: "q", jump: " ", down: "c", power: "z", map: "m", menu: "Escape" }[a];
      if (k) press(i, k);
      return;
    }
    if (race() && (i === L2 || i === R2)) return; /* במרוץ: גז ובלם */
    if (A && ARROWS[i]) return press(i, ARROWS[i]); /* באירועים החיצים בוחרים מסלול */
    if (a === "act" && $("act").hidden && window.__crewJoin && window.__crewJoin()) return;
    const k = { jump: " ", power: "z", act: "Enter", down: "c", hero: "Control", ride: "x", mine: "r", map: "m", heroes: "h", shop: "b", menu: "Escape" }[a];
    if (k) press(i, k);
  }
  const holds = (a, fight) => KS.btns(a, fight).some(i => prev[i]);

  /* ───────────── כל פריים ───────────── */
  let was = "", on = false, prev = [], last = 0, navAt = 0, navDir = "", shook = 0, rumAt = 0, used = false;
  const HOLD = .3;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (window.__rc || (!lp && window.__split && window.__split.on)) { if (on) { letAll(); on = false; } return; }
    const s = read();
    if (!s) { if (on) { on = false; prev = []; letAll(); say("השלט התנתק.", 3500); mark(); } return; }
    if (!on) { on = used = true; names(s.p.id); prev = s.b.map(v => v > HOLD); hello(); }
    const m = mode(), g = G();
    if (m !== was) { letAll(); was = m; navAt = now + 260; navDir = ""; }
    const busy = s.b.some(v => v > HOLD) || Math.hypot(...s.l) > .35 || Math.hypot(...s.r) > .35;
    if (busy && !used) { used = true; mark(); }
    s.b.forEach((v, i) => {
      const p = prev[i] ? v > HOLD * .6 : v > HOLD;
      if (p !== !!prev[i]) { prev[i] = p; if (p) { if (!((m === "ui" || m === "gmenu") && ARROWS[i])) down(i, m); } else free(i); }
    });
    KS.show(prev, s.l[0] || s.l[1], s.r[0] || s.r[1]);
    if (m === "load" || m === "film") return;
    const [[x, y], [cx, cy]] = KS.o.swap && m === "play" ? [s.r, s.l] : [s.l, s.r];
    if (m === "play") {
      const go = !!(x || y);
      if (go || moving) g.stick(x, y);
      moving = go;
      const A = ar(), fight = !!(A && A.dbg), run = go && (Math.hypot(x, y) > .92 || holds("sprint", fight));
      const rc = race(); if (rc) rc.pedals(s.b[R2] || 0, s.b[L2] || 0);
      if (run !== ran) { g.keys.Shift = run; ran = run; }
      if (fight) aim(holds("aim", true)); else if (aimed) aim(false);
      if (cx || cy) {
        const k = (aimed ? .45 : 1) * [.6, 1, 1.55][KS.o.sp], c = v => v * (.45 + .55 * Math.abs(v));
        g.cam.yaw -= c(cx) * 3.1 * k * dt;
        g.cam.pitch = Math.max(-1.25, Math.min(.7, g.cam.pitch - (KS.o.inv ? -1 : 1) * c(cy) * 1.9 * k * dt));
        g.cam.drag = 1.6;
      }
      /* רטט קצר כשהמצלמה רועדת: נחיתה, זינוק, פגיעה */
      const sh = g.cam.sh || 0;
      if (sh > .09 && sh > shook + .03 && now > rumAt) { rumAt = now + 180; const q = Math.min(1, sh * 2.4); try { s.p.vibrationActuator?.playEffect("dual-rumble", { duration: 90 + q * 130, strongMagnitude: q * .7, weakMagnitude: q * .5 })?.catch?.(() => {}); } catch { /* אין רטט */ } }
      shook = sh;
      return;
    }
    const L = { ArrowLeft: x < -.5 || prev[LT], ArrowRight: x > .5 || prev[RT], ArrowUp: y < -.5 || prev[UP], ArrowDown: y > .5 || prev[DN] };
    if (m === "game") { /* במשחקי הצד החיצים מוחזקים */
      for (const a in L) { const id = "s" + a; if (L[a] && !held[id]) press(id, a, true); else if (!L[a] && held[id]) free(id); }
      return;
    }
    /* תפריטים: צעד, ואז חזרה מהירה כשמחזיקים */
    const pad = [LT, RT, UP, DN].find(i => prev[i]);
    const d = pad !== undefined ? ARROWS[pad] : Math.max(Math.abs(x), Math.abs(y)) < .5 ? "" : Math.abs(x) > Math.abs(y) ? (x < 0 ? "ArrowLeft" : "ArrowRight") : (y < 0 ? "ArrowUp" : "ArrowDown");
    if (!d) navDir = "";
    else if (d !== navDir || now > navAt) { if (now > navAt || navDir) { key("keydown", d, m === "gmenu"); key("keyup", d, m === "gmenu"); navAt = now + (d === navDir ? 130 : 360); navDir = d; } }
    if (cy) { /* הסטיק הימני גולל טקסט ארוך */
      const w = m === "gmenu" ? frame() : window; let e = w && w.document.elementFromPoint(w.innerWidth / 2, w.innerHeight / 2);
      while (e && !(e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(w.getComputedStyle(e).overflowY))) e = e.parentElement;
      if (e) e.scrollTop += cy * 900 * dt;
    }
  }

  /* ───────────── מה שרואים ───────────── */
  const box = document.createElement("div");
  box.id = "joyb"; box.setAttribute("role", "status"); box.hidden = true;
  const css = document.createElement("style");
  css.textContent = `#joyb{position:fixed;z-index:95;left:50%;top:14px;transform:translateX(-50%);max-width:min(620px,92vw);padding:10px 20px;border-radius:14px;background:#251534;border:2px solid #d9a441;color:#ffe9b8;font:500 17px/1.5 Heebo,Arial,sans-serif;text-align:center;pointer-events:none}#joyb b{font:400 21px "Suez One",serif;color:#fff}#joyb[hidden]{display:none}
.joyk{display:inline-block;direction:ltr;min-width:22px;padding:0 6px;margin:0 2px 0 5px;border-radius:7px;background:#fff;color:#251534;font:700 15px/1.6 Arial,sans-serif;text-align:center}
html.joy #brs .sl kbd{display:none}html.joy #act kbd{display:inline-block;min-width:26px;box-sizing:border-box;text-align:center;font-size:18px;line-height:1.25}html.joy #dq [data-n] i{font-size:24px;line-height:1.2;min-width:40px;text-align:center}html.joy #tb button::before{content:attr(data-j);position:absolute;top:-6px;right:-4px;min-width:26px;padding:2px 5px;border-radius:9px;background:#fff;color:#251534;font:700 15px/1.3 Arial,sans-serif;text-shadow:none;direction:ltr}`;
  /* מצב סלון: משחקים בשלט על מסך גדול, ולכן כל הסימנים שעל המסך גדלים בפרופורציה. zoom מצייר אותם מחדש, כך שהכתב נשאר חד.
     תיבת שם הגיבור לא גדלה */
  css.textContent += `@media (pointer:fine) and (min-width:1100px) and (min-height:620px){html.joy :is(#mb,#top,#obj,#toasts,#act,#dlg,#boss,#arq,#joyb){zoom:1.4}}`;
  document.head.append(css); document.body.append(box);
  let boxT = 0;
  const say = (h, ms) => { clearTimeout(boxT); box.innerHTML = h; box.hidden = false; boxT = setTimeout(() => { box.hidden = true; }, ms); };
  const k = t => `<span class="joyk">${t}</span>`;
  function hello() {
    const quiet = navigator.userActivation && !navigator.userActivation.hasBeenActive;
    const p = [["jump", "קפיצה"], ["power", "כוח"], ["act", "פעולה"], ["down", "למטה"]].filter(([a]) => KS.btn(a)).map(([a, t]) => `${k(KS.btn(a))} ${t}`).join(" ");
    say(`<b>השלט מחובר</b><br>${p}<br>את הכפתורים משנים בהגדרות.${quiet ? "<br>כדי לשמוע צלילים, לחצו פעם אחת בעכבר." : ""}`, 6000);
    mark();
  }
  /* שלט Xbox: אותם מקומות, שמות אחרים */
  const SONY = KS.NAME.slice(), XBOX = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "View", "Menu"];
  function names(id) { const x = /xbox|xinput|045e/i.test(id); SONY.forEach((n, i) => { KS.NAME[i] = x && XBOX[i] || n; }); }
  const pairs = L => L.map(([b, t]) => `<span style="white-space:nowrap;margin-inline-end:12px">${b.split(" ").map(k).join("")} ${t}</span>`).join(" ");
  /* ── הסימנים בכל הטקסטים שעל המסך ──
     כששלט מחובר, כל מקש שמוזכר (Enter, רווח, Z…) מוצג ככפתור של השלט. חוזרים למקלדת ברגע שלוחצים בה */
  const seen = new Set(), eyes = new Map();
  const KEYW = /(?<![\w<\/&#"'=.א-ת-])(Enter|Shift|Ctrl|Esc|[ZXCRM])(?![\w"'=א-ת-])|(?<![א-ת])רווח(?![א-ת])|(?<![א-ת])([בה]?)(?:(?<!(?:מטח|ירי|יורה|קשת) [בה]?)חיצים(?! (?:בוערים|עפים))|(?<=(?:זזים|מכוונים) ב)חצים|חצים(?= ל(?:נהוג|שוט)|:))(?![א-ת])|(?<=(?<![א-ת])(?:עם|בלי) )חץ(?![א-ת])/g;
  const ACTS = { Enter: "act", Shift: "sprint", Ctrl: "hero", Esc: "menu", Z: "power", X: "ride", C: "down", R: "mine", M: "map", "רווח": "jump" };
  const word = (w, pre, ui) => pre !== undefined ? pre + "סטיק" : w === "חץ" ? "סטיק" : w === "Enter" && ui ? KS.NAME[X] : KS.btn(ACTS[w]) || w;
  /* במשחקי הצד: מה שהשלט באמת מפעיל שם. גם WASD, E ו־Q */
  const side = t => t.replace(/שליטה במקלדת/g, "שליטה בשלט").replace(/מקשי חצים או WASD|(?:חצים|חיצים) או WASD|W A S D|WASD/g, "סטיק").replace(/\(גם החצים\)/g, "(גם הסטיק)")
    .replace(/עכבר לכיוון וירי|עכבר לכיוון ולחיצה לירי/g, KS.btn("power") + " לירי").replace(/(?<![\w"'])E(?= (?:לפתיחת|— ))/g, KS.btn("act")).replace(/(?<![\w"'])Q(?= ל)/g, KS.btn("ride"));
  const CAP = () => ({ W: "↑", S: "↓", A: "←", D: "→", Space: KS.btn("jump"), Q: KS.btn("ride"), E: "סטיק" });
  function swap(n) {
    const e = n.parentElement; if (!e || e.closest("script,style,textarea,#kset,.joyh,#joyb,#brs kbd,#act kbd,.ky,#dq [data-n]")) return;
    const v = n.nodeValue; if (n._t === v || !/\S/.test(v)) return; const out = e.ownerDocument !== document, one = out && /^(KBD|B)$/.test(e.tagName) && v.trim();
    const ui = !out && !!e.closest("#menu,#title,#u7,#card,#news,#lrn,#dlg");
    const cap = one && (e.tagName === "KBD" ? (one === "E" && e.previousElementSibling?.tagName !== "KBD" ? KS.btn("act") : CAP()[one]) : one === "WASD" && /^\s*— ירי/.test(e.nextSibling?.nodeValue || "") ? KS.btn("power") : "");
    KEYW.lastIndex = 0; const t = cap || (out ? side(v) : v).replace(KEYW, (w, a, pre) => out && /^[RM]$/.test(w) ? w : word(w, pre, ui));
    if (t !== v) { n._o = v; n._t = t; seen.add(n); n.nodeValue = t; }
  }
  const walk = (e, d) => { if (e.nodeType === 3) return void (KEYW.lastIndex = 0, swap(e)); if (e.nodeType !== 1) return; const w = d.createTreeWalker(e, 4); let n; while ((n = w.nextNode())) { KEYW.lastIndex = 0; swap(n); } };
  /* הרשימה בראש ההגדרות, והתשובות בדו־קרב */
  const LIST = () => [["סטיק שמאל", "הליכה"], ["סטיק ימין", "סיבוב המבט"], ...[["jump", "קפיצה"], ["power", "כוח־על"], ["act", "פעולה"], ["hero", "החלפת גיבור במקום"], ["sprint", "ריצה"], ["down", "למטה"], ["ride", "עלייה על רכב וירידה"], ["mine", "הרכב שלכם"], ["map", "מפה"], ["menu", "תפריט"]].map(([a, t]) => [KS.btn(a), t]).filter(q => q[0])];
  function special(pad) {
    document.querySelectorAll(".ky").forEach(u => {
      if (pad) { const h = LIST().map(([b, t]) => `<li><kbd>${b}</kbd><span>${t}</span></li>`).join(""); if (u._j !== h) { if (!u._j) u._k = u.innerHTML; u._j = h; u.innerHTML = h; } }
      else if (u._j) { u.innerHTML = u._k; u._j = ""; }
    });
    let two = 0; try { two = [...navigator.getGamepads()].filter(Boolean).length > 1; } catch { /* אין */ }
    document.querySelectorAll("#dq [data-n]").forEach(b => { const g = [KS.NAME[O], KS.NAME[X], KS.NAME[SQ]][+b.dataset.n]; put(b.querySelector(".k0"), pad ? g : ""); put(b.querySelector(".k1"), pad && two ? g : ""); });
    const f = !!(ar() && ar().dbg); for (const [id, a] of [["tj", "jump"], ["tp", "power"], ["td", "down"], ["ts", "hero"]]) { const e = $(id); if (e) e.dataset.j = KS.btn(a, f) || KS.btn(a); }
  }
  function look(d, pad) {
    if (!d || !d.body) return;
    if (pad && !eyes.has(d)) {
      const m = new d.defaultView.MutationObserver(L => { let q = 0; for (const x of L) { if (x.type === "characterData") walk(x.target, d); else for (const n of x.addedNodes) { walk(n, d); q = 1; } } if (q && d === document) special(true); });
      m.observe(d.body, { childList: true, subtree: true, characterData: true }); eyes.set(d, m); walk(d.body, d);
    }
  }
  function signs(pad) {
    if (pad) { special(true); for (const d of eyes.keys()) if (d !== document && !d.defaultView) eyes.delete(d); look(document, true); const w = frame(); if (w) try { look(w.document, true); } catch { /* עוד נטען */ } if (seen.size > 400) for (const n of seen) if (!n.isConnected) seen.delete(n); }
    else if (eyes.size) { for (const m of eyes.values()) m.disconnect(); eyes.clear(); for (const n of seen) if (n.nodeValue === n._t) { n.nodeValue = n._o; n._t = ""; } seen.clear(); special(false); }
  }
  if (!lp) addEventListener("keydown", e => { if (e.isTrusted && used && on) { used = false; mark(); } }, true);
  const HELP = () => `<p class="joyh"><b>שלט פלייסטיישן:</b> ${pairs([["jump", "קפיצה"], ["power", "כוח־על"], ["act", "פעולה"], ["hero", "החלפת גיבור"], ["ride", "רכב"], ["map", "מפה"]].map(([a, t]) => [KS.btns(a).map(i => KS.NAME[i]).filter(n => n[0] !== "מ").join(" "), t]).filter(q => q[0]))} את כל הכפתורים רואים ומשנים ב״כפתורי השלט״.</p>`;
  const TL = { q: "super", f: "wall", g: "ramp", t: "heal", r: "load" }, KT = { q: "KeyQ", f: "KeyF", g: "KeyG", t: "KeyT", r: "KeyR" }, orig = new WeakMap();
  const put = (e, t) => { if (!e) return; if (t) { if (!orig.has(e)) orig.set(e, e.textContent); if (e.textContent !== t) e.textContent = t; } else if (orig.has(e)) { e.textContent = orig.get(e); orig.delete(e); } };
  /* הסימנים שעל המסך מתחלפים לסימני השלט כשמשחקים איתו */
  function mark() {
    document.documentElement.classList.toggle("joy", on && used);
    const pad = on && used, fight = !!(ar() && ar().dbg), own = KS.custom() && !lp;
    document.querySelectorAll("#brs [data-t] kbd").forEach(e => { const q = e.parentElement.dataset.t; if (TL[q]) put(e, pad ? KS.btn(TL[q], true) || " " : own ? KS.real(KT[q]) : ""); });
    document.querySelectorAll(".kh").forEach(h => { const old = h.querySelector(".joyh"), v = JSON.stringify([KS.w, KS.b, KS.o]); if (old && old.dataset.v !== v) old.remove(); if ((on && !h.querySelector(".ky") || (blocked && !matchMedia("(pointer:coarse)").matches)) && !h.querySelector(".joyh")) h.insertAdjacentHTML("beforeend", blocked ? `<p class="joyh"><b>שלט פלייסטיישן:</b> כאן הדפדפן חוסם שלטים. באתר של המשחק השלט עובד.</p>` : HELP()); const n = h.querySelector(".joyh"); if (n) n.dataset.v = v; });
    signs(pad);
    const note = ar() && ar().dbg && document.querySelector("#arq > i"), q = note && asks();
    if (q) put(note, "בשלט: חץ " + seats(q).map(([i]) => SIDE[i]).join(", ").replace(/, ([^,]*)$/, " או $1"));
  }
  setInterval(mark, 250);
  /* מי שעוזב את החלון לא נשאר עם כפתור תקוע */
  addEventListener("blur", e => { if (e.target === window) letAll(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) letAll(); });
  window.__joy = { get on() { return on; }, key: ride => on && used ? KS.btn(ride ? "ride" : ar() && ar().dbg ? "fire" : "act", !ride && !!(ar() && ar().dbg)) || " " : "", get blocked() { return blocked; }, get mode() { return mode(); } };
  requestAnimationFrame(tick);
})();
