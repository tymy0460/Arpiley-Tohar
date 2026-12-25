/* כל אחד קובע לעצמו מה עושה כל מקש במקלדת וכל כפתור בשלט. הבחירה נשמרת במכשיר, ולכל שחקן במסך מפוצל יש בחירה משלו לשלט.
   המשחק עצמו ממשיך להכיר רק את מקשי ברירת המחדל: כאן מתרגמים את מה שנלחץ אליהם. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id), G = () => window.__G, lp = window.__lp || 0, STORE = "mk-keys-1" + (lp === 2 ? "-2" : "");
  const coarse = matchMedia("(pointer:coarse)").matches;

  /* ───────────── מה אפשר לקבוע ───────────── */
  const KB = [["ArrowUp", "הליכה קדימה"], ["ArrowDown", "הליכה אחורה"], ["ArrowLeft", "שמאלה"], ["ArrowRight", "ימינה"], ["Space", "קפיצה"], ["KeyZ", "כוח־על"], ["Enter", "פעולה"], ["ShiftLeft", "ריצה"], ["KeyC", "למטה"], ["ControlLeft", "החלפת גיבור"], ["KeyX", "עלייה על רכב וירידה"], ["KeyR", "הרכב שלכם. בקרב: טעינה"], ["KeyM", "מפה"], ["KeyH", "גיבורים"], ["KeyB", "חנות"], ["KeyF", "בקרב: חומה"], ["KeyG", "בקרב: רמפה"], ["KeyT", "בקרב: רפואה"], ["KeyQ", "בקרב: כוח־על"]];
  const ACT = { jump: "קפיצה", power: "כוח־על", act: "פעולה", down: "למטה", sprint: "ריצה", hero: "החלפת גיבור", ride: "עלייה על רכב וירידה", mine: "הרכב שלכם", map: "מפה", heroes: "גיבורים", shop: "חנות", menu: "תפריט", none: "לא עושה כלום" };
  const FIGHT = { fire: "ירי", aim: "כיוון", load: "טעינה", next: "הכלי הבא", back: "הכלי הקודם", wall: "חומה", ramp: "רמפה", heal: "רפואה", super: "כוח־על של הקרב", jump: "קפיצה", down: "למטה", sprint: "ריצה", power: "כוח הגיבור", map: "מפה", menu: "תפריט", none: "לא עושה כלום" };
  /* לפי מספר הכפתור בדפדפן */
  const W0 = ["jump", "down", "power", "act", "ride", "hero", "down", "power", "map", "menu", "sprint", "none", "heroes", "shop", "mine", "hero", "none", "map"];
  const B0 = ["jump", "down", "load", "next", "wall", "ramp", "aim", "fire", "map", "menu", "sprint", "power", "super", "heal", "back", "next", "none", "map"];
  const NAME = ["✕", "○", "□", "△", "L1", "R1", "L2", "R2", "Share", "Options", "L3", "R3", "↑", "↓", "←", "→", "PS", "משטח המגע"];
  const FULL = { 8: "Share / Create", 10: "L3 · לחיצה על סטיק שמאל", 11: "R3 · לחיצה על סטיק ימין", 12: "חץ למעלה", 13: "חץ למטה", 14: "חץ שמאלה", 15: "חץ ימינה" };

  /* ───────────── שמירה ───────────── */
  const M = { k: {}, w: W0.slice(), b: B0.slice(), o: { swap: 0, inv: 0, sp: 1 } };
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || "{}");
    for (const [t] of KB) if (s.k && typeof s.k[t] === "string" && /^\w{1,20}$/.test(s.k[t])) M.k[t] = s.k[t];
    for (let i = 0; i < 18; i++) { if (s.w && ACT[s.w[i]]) M.w[i] = s.w[i]; if (s.b && FIGHT[s.b[i]]) M.b[i] = s.b[i]; }
    if (s.o) M.o = { swap: +!!s.o.swap, inv: +!!s.o.inv, sp: [0, 1, 2].includes(s.o.sp) ? s.o.sp : 1 };
  } catch { /* מתחילים מברירת המחדל */ }
  /* from: איזה מקש אמיתי מפעיל איזה מקש של המשחק */
  let from = {};
  const build = () => { from = {}; for (const [t] of KB) from[M.k[t] || t] = t; };
  const save = () => { build(); try { localStorage.setItem(STORE, JSON.stringify(M)); } catch { /* מצב פרטי */ } };
  build();
  const custom = () => Object.keys(M.k).length > 0;

  /* ───────────── מקלדת ───────────── */
  const EV = { Space: " ", Enter: "Enter", ShiftLeft: "Shift", ControlLeft: "Control" };
  const NUM = { Space: 32, Enter: 13, ShiftLeft: 16, ControlLeft: 17, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
  const norm = c => (c === "ShiftRight" ? "ShiftLeft" : c === "ControlRight" ? "ControlLeft" : c);
  const LAB = { Space: "רווח", Enter: "Enter", ShiftLeft: "Shift", ControlLeft: "Ctrl", AltLeft: "Alt", AltRight: "Alt ימני", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Tab: "Tab", Backspace: "Backspace", CapsLock: "Caps Lock", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Backslash: "\\", BracketLeft: "[", BracketRight: "]", Minus: "-", Equal: "=", Backquote: "`", NumpadEnter: "Enter במספרים" };
  const lab = c => LAB[c] || c.replace(/^Key|^Digit/, "").replace(/^Numpad/, "מספרים ");
  const real = t => lab(M.k[t] || t);
  const playing = () => { const g = G(); if (!g) return false; if (g.mode === "game") { try { const w = document.querySelector("#gf iframe").contentWindow; return !!(w.__K && w.__K.play && w.__K.play()); } catch { return false; } } return g.mode === "play" && !g.talk.live && !$("card").classList.contains("on") && !$("news") && !$("lrn"); };
  const ALWAYS = /^(Arrow(Up|Down|Left|Right)|Enter|Space|Escape|Tab)$/;
  /* w: החלון של העולם, או החלון של משחק צד */
  function hook(w) {
    if (lp) return;
    const down = {};
    const go = e => {
      if (!e.isTrusted || !custom() || (window.__split && window.__split.on)) return;
      const c = norm(e.code), t = e.target;
      if (t && (/^(TEXTAREA|SELECT)$/.test(t.tagName) || (t.tagName === "INPUT" && !/^(checkbox|radio|range|button)$/.test(t.type)))) return;
      let k;
      if (e.type === "keyup") { if (!(c in down)) return; k = down[c]; delete down[c]; }
      else {
        if (e.metaKey || e.altKey && !/^Alt/.test(c) || e.ctrlKey && c !== "ControlLeft" && !("ControlLeft" in down)) return;
        if (c in down) k = down[c];
        else {
          if (!playing() && ALWAYS.test(c)) return;
          k = from[c]; if (k === undefined) { if (!KB.some(q => q[0] === c)) return; k = null; } /* מקש ברירת מחדל שעבר למקום אחר */
          if (k === c) return;
          down[c] = k;
        }
      }
      e.preventDefault(); e.stopImmediatePropagation();
      if (k) (t && t.isConnected ? t : w.document.body).dispatchEvent(new w.KeyboardEvent(e.type, { key: EV[k] || (/^Arrow/.test(k) ? k : k.slice(3).toLowerCase()), code: k, repeat: e.repeat, bubbles: true, cancelable: true, keyCode: NUM[k] || k.charCodeAt(3) }));
    };
    w.addEventListener("keydown", go, true); w.addEventListener("keyup", go, true);
    w.addEventListener("blur", () => { for (const c in down) delete down[c]; });
  }

  /* הסברים שמזכירים מקשים */
  const WORD = { Z: "KeyZ", X: "KeyX", C: "KeyC", R: "KeyR", F: "KeyF", G: "KeyG", T: "KeyT", Q: "KeyQ", M: "KeyM", Enter: "Enter", Shift: "ShiftLeft", Ctrl: "ControlLeft", "רווח": "Space" };
  const tip = t => (!custom() || lp || document.documentElement.classList.contains("joy") ? t : String(t).replace(/(?<![\w<\/&#"'=.א-ת-])(Enter|Shift|Ctrl|[ZXCRFGTQM])(?![\w"'=א-ת-])|(?<![א-ת])רווח(?![א-ת])/g, w => real(WORD[w])));

  /* ───────────── שלט ───────────── */
  const btns = (a, fight) => (fight ? M.b : M.w).map((x, i) => (x === a && i !== 16 ? i : -1)).filter(i => i >= 0);
  const btn = (a, fight) => { const i = btns(a, fight)[0]; return i === undefined ? "" : NAME[i]; };

  /* ───────────── המסך עצמו ───────────── */
  const css = document.createElement("style");
  css.textContent = `#kset{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;gap:12px;padding:14px max(16px,env(safe-area-inset-left));box-sizing:border-box;overflow:auto;background:#1d1029;color:#ffe9b8;font:500 17px/1.4 Heebo,Arial,sans-serif;direction:rtl}
#kset header{display:flex;flex-wrap:wrap;align-items:center;gap:10px}#kset h2{margin:0;margin-inline-end:auto;font:400 28px "Suez One",serif;color:#fff}
#kset button{font:inherit;color:inherit;cursor:pointer;border:2px solid #6a4a8a;background:#372049;border-radius:12px;min-height:44px;padding:6px 16px}#kset button:hover{border-color:#d9a441}#kset button:focus-visible,#kset button:focus{outline:3px solid #ffd76a;outline-offset:2px}
#kset button.on{background:#a8562a;border-color:#ffd76a;color:#fff}#kset .msg{min-height:26px;color:#ffd76a;font-size:18px}
#kset .kl{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:9px}#kset .kl button{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:54px;text-align:start}
#kset kbd{flex:none;min-width:38px;padding:3px 11px;box-sizing:border-box;border-radius:8px;background:#fff;color:#251534;font:700 18px/1.5 Heebo,Arial,sans-serif;text-align:center;direction:ltr}#kset .mine kbd{background:#ffd76a}#kset .wait kbd{background:#59f0ff}
#kset .st{position:relative;direction:ltr;flex:none;margin:0 auto;aspect-ratio:1000/590;width:min(100%,calc((100dvh - 196px)*1.695));min-width:min(100%,560px);container-type:inline-size}#kset .st svg{position:absolute;inset:0;width:100%;height:100%}
#kset .st button{position:absolute;direction:rtl;display:flex;align-items:center;gap:.8cqw;width:25.6cqw;height:6cqw;min-height:0;padding:0 1cqw;border-radius:1.1cqw;font-size:clamp(10px,2.05cqw,24px);line-height:1.1;text-align:start;transform:translateY(-50%)}#kset .st button b{flex:none;direction:ltr;min-width:3.4cqw;padding:.25cqw .6cqw;box-sizing:border-box;border-radius:.7cqw;background:#fff;color:#251534;text-align:center;font:700 1em/1.35 Heebo,Arial,sans-serif}#kset .st button.mine b{background:#ffd76a}#kset .st button.hit{background:#1f7f8f;border-color:#59f0ff}
#kset line,#kset polyline{fill:none;stroke:#d9a441;stroke-width:2}#kset .hit{stroke:#59f0ff}#kset polyline.hit{stroke-width:5}#kset .c{fill:#4a3160;stroke:#ffe9b8;stroke-width:3}#kset .c.hit{fill:#59f0ff}#kset .c.hit+.g{fill:#251534}#kset .g{fill:#ffe9b8;font:700 17px Arial,sans-serif;text-anchor:middle;dominant-baseline:central;pointer-events:none}
#kset .pk{position:fixed;inset:0;display:grid;place-content:center;background:#0b0512cc;padding:14px}#kset .pk section{width:min(760px,92vw);max-height:92dvh;overflow:auto;box-sizing:border-box;padding:18px;border-radius:18px;background:#2a173a;border:2px solid #d9a441}#kset .pk h3{margin:0 0 12px;font:400 24px "Suez One",serif;color:#fff}#kset .pk div{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px}
#kset .ops{display:flex;flex-wrap:wrap;gap:9px;justify-content:center}`;
  document.head.append(css);

  let box = null, tab = "w", wait = null, picker = null, back = null, msg = "", hot = "";
  const nav = (r, f) => { const g = G(); g && g.nav.set(r, f || undefined); };
  const foc = q => { const e = box && box.querySelector(q); if (e) { nav(box, e); e.focus(); } };

  function open(kind) {
    if (box) return;
    back = document.activeElement; msg = ""; hot = "";
    box = document.createElement("div"); box.id = "kset"; box.dataset.kind = kind; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", kind === "kb" ? "מקשי המקלדת" : "כפתורי השלט");
    document.body.append(box); draw(kind === "kb" ? "[data-t]" : "[data-i]");
  }
  function shut() { if (!box) return; box.remove(); box = picker = wait = null; const g = G(); if (g) nav($("menu"), back && back.isConnected ? back : $("menu").querySelector("#" + (back && back.id || "x"))); inject(); }
  const esc = () => { if (wait) { wait = null; msg = ""; draw(); } else if (picker) { const i = picker.i; picker.el.remove(); picker = null; foc(`[data-i="${i}"]`); } else shut(); };

  /* ציור השלט: מיקום כל כפתור, ובאיזה צד ובאיזו שורה התווית שלו */
  const P = { 6: [362, 88], 4: [362, 124], 8: [420, 168], 12: [362, 192], 14: [334, 220], 15: [390, 220], 13: [362, 248], 10: [430, 306], 7: [638, 88], 5: [638, 124], 9: [580, 168], 3: [638, 188], 1: [670, 220], 2: [606, 220], 0: [638, 252], 11: [570, 306], 17: [500, 178] };
  const LEFT = [6, 4, 8, 12, 14, 15, 13, 10], RIGHT = [7, 5, 9, 3, 1, 2, 0, 11], Y = r => 42 + r * 68;
  function art() {
    const line = (i, x, r, dx) => `<polyline data-l="${i}" points="${x},${Y(r)} ${x + dx},${Y(r)} ${P[i]}"/>`;
    const c = (i, r, t = "") => `<circle class="c" data-c="${i}" cx="${P[i][0]}" cy="${P[i][1]}" r="${r}"/>${t ? `<text class="g" x="${P[i][0]}" y="${P[i][1]}">${t}</text>` : ""}`;
    const bar = (i, h) => `<rect class="c" data-c="${i}" x="${P[i][0] - 38}" y="${P[i][1] - h / 2}" width="76" height="${h}" rx="10"/><text class="g" x="${P[i][0]}" y="${P[i][1]}">${NAME[i]}</text>`;
    /* כפתורי החיצים: ארבעה חלקים נפרדים שמצביעים פנימה */
    const petal = (i, a) => { const [x, y] = P[i]; return `<path class="c" data-c="${i}" transform="rotate(${a} ${x} ${y})" d="M${x - 11} ${y - 14}H${x + 11}Q${x + 14} ${y - 14} ${x + 14} ${y - 10}V${y + 2}L${x + 3} ${y + 13}Q${x} ${y + 16} ${x - 3} ${y + 13}L${x - 14} ${y + 2}V${y - 10}Q${x - 14} ${y - 14} ${x - 11} ${y - 14}Z"/><text class="g" x="${x}" y="${y}">${NAME[i]}</text>`; };
    /* שלט בסגנון הדור החדש, מצויר מחדש: שני גוונים, ידיות ארוכות, משטח מגע רחב. בלי לוגו ובלי שם של חברה */
    return `<svg viewBox="0 0 1000 590" aria-hidden="true">
<path d="M372 138C400 130 430 134 446 140H554C570 134 600 130 628 138C668 146 694 172 708 214C726 268 750 366 752 428C754 480 736 514 710 514C684 514 668 488 650 446C634 408 620 378 590 372H410C380 378 366 408 350 446C332 488 316 514 290 514C264 514 246 480 248 428C250 366 274 268 292 214C306 172 332 146 372 138Z" fill="#f4f0fa" stroke="#251534" stroke-width="5" stroke-linejoin="round"/>
<path d="M420 140C424 190 428 222 440 236C420 246 392 268 386 306C382 336 392 360 410 372H590C608 360 618 336 614 306C608 268 580 246 560 236C572 222 576 190 580 140Z" fill="#251534"/>
<path d="M292 214C276 262 258 350 254 410M708 214C724 262 742 350 746 410" fill="none" stroke="#c9bfda" stroke-width="3"/>
<path d="M436 148L441 208Q443 224 458 227M564 148L559 208Q557 224 542 227" fill="none" stroke="#59f0ff" stroke-width="4" stroke-linecap="round"/>
<circle cx="430" cy="306" r="36" fill="#120a1b" stroke="#c9bfda" stroke-width="3"/><circle cx="570" cy="306" r="36" fill="#120a1b" stroke="#c9bfda" stroke-width="3"/>
<circle cx="500" cy="300" r="7" fill="#6a4a8a"/><rect x="486" y="338" width="28" height="7" rx="3.5" fill="#6a4a8a"/>
${LEFT.map((i, r) => line(i, 262, r, 14)).join("")}${RIGHT.map((i, r) => line(i, 738, r, -14)).join("")}<polyline data-l="17" points="500,60 500,150"/>
${bar(6, 34)}${bar(7, 34)}${bar(4, 26)}${bar(5, 26)}
<path class="c" data-c="17" d="M448 146H552Q566 146 564 160L558 206Q556 220 542 220H458Q444 220 442 206L436 160Q434 146 448 146Z"/>
${c(10, 26, "L3")}${c(11, 26, "R3")}${petal(12, 0)}${petal(13, 180)}${petal(14, -90)}${petal(15, 90)}${[0, 1, 2, 3].map(i => c(i, 15, NAME[i])).join("")}
${[8, 9].map(i => `<rect class="c" data-c="${i}" x="${P[i][0] - 6}" y="${P[i][1] - 15}" width="12" height="28" rx="6" transform="rotate(${i === 8 ? -14 : 14} ${P[i][0]} ${P[i][1]})"/>`).join("")}
</svg>`;
  }
  function draw(f) {
    if (!box) return;
    const a = document.activeElement, keep = f || (box.contains(a) ? a.dataset.t ? `[data-t="${a.dataset.t}"]` : a.dataset.i ? `[data-i="${a.dataset.i}"]` : a.dataset.o ? `[data-o="${a.dataset.o}"]` : "" : ""), y = box.scrollTop;
    if (box.dataset.kind === "kb") {
      box.innerHTML = `<header><h2>מקשי המקלדת</h2><button data-f data-o="kr">חזרה לברירת המחדל</button><button data-f data-o="x">סגירה</button></header><div class="msg" role="status">${msg || "בוחרים פעולה, ואז לוחצים על המקש שרוצים."}</div><div class="kl">${KB.map(([t, n]) => `<button data-f data-t="${t}" class="${wait === t ? "wait" : M.k[t] ? "mine" : ""}"><span>${n}</span><kbd>${wait === t ? "?" : real(t)}</kbd></button>`).join("")}</div><div>בתפריטים תמיד עובדים החיצים, Enter ו־Esc. גם W, A, S, D נשארים להליכה, אלא אם נתתם להם תפקיד אחר. במסך מפוצל המקשים קבועים.</div>`;
    } else {
      const L = tab === "w" ? M.w : M.b, D = tab === "w" ? W0 : B0, N = tab === "w" ? ACT : FIGHT;
      const b = (i, x, y, w = "") => `<button data-f data-i="${i}" class="${L[i] !== D[i] ? "mine" : ""}" style="left:${x / 10}cqw;top:${y / 10}cqw${w}" aria-label="${FULL[i] || NAME[i]}: ${N[L[i]]}"><b>${NAME[i]}</b><span>${N[L[i]]}</span></button>`;
      const sp = ["איטי", "רגיל", "מהיר"][M.o.sp];
      box.innerHTML = `<header><h2>כפתורי השלט</h2><button data-f data-o="w" class="${tab === "w" ? "on" : ""}">בעולם</button><button data-f data-o="b" class="${tab === "b" ? "on" : ""}">בקרב המילים</button><button data-f data-o="pr">חזרה לברירת המחדל</button><button data-f data-o="x">סגירה</button></header><div class="msg" role="status">${msg || "בוחרים כפתור כדי לשנות מה הוא עושה. לחיצה על השלט מאירה את הכפתור בציור."}</div>
<div class="st">${art()}${LEFT.map((i, r) => b(i, 6, Y(r))).join("")}${RIGHT.map((i, r) => b(i, 738, Y(r))).join("")}${b(17, 372, 30)}</div>
<div class="ops"><button data-f data-o="swap">סטיק שמאל: ${M.o.swap ? "מבט" : "הליכה"} · סטיק ימין: ${M.o.swap ? "הליכה" : "מבט"}</button><button data-f data-o="inv">מבט למעלה ולמטה: ${M.o.inv ? "הפוך" : "רגיל"}</button><button data-f data-o="sp">מהירות המבט: ${sp}</button></div>`;
      hot = "";
    }
    box.scrollTop = y;
    box.onclick = e => {
      const q = e.target.closest("button"); if (!q) return;
      const o = q.dataset.o;
      if (q.dataset.a) return choose(q.dataset.a);
      if (picker) return;
      if (q.dataset.t) { wait = q.dataset.t; msg = `לחצו עכשיו על המקש החדש עבור ״${KB.find(k => k[0] === wait)[1]}״. ביטול: Esc.`; return draw(); }
      if (q.dataset.i) return pick(+q.dataset.i);
      msg = "";
      if (o === "x") return shut();
      if (o === "w" || o === "b") tab = o;
      if (o === "swap" || o === "inv") M.o[o] = +!M.o[o];
      if (o === "sp") M.o.sp = (M.o.sp + 1) % 3;
      if (o === "kr") { M.k = {}; msg = "כל המקשים חזרו לברירת המחדל."; }
      if (o === "pr") { if (tab === "w") M.w = W0.slice(); else M.b = B0.slice(); M.o = { swap: 0, inv: 0, sp: 1 }; msg = "הכפתורים חזרו לברירת המחדל."; }
      save(); draw();
    };
    if (keep) foc(keep); else nav(box);
  }
  function pick(i) {
    const L = tab === "w" ? M.w : M.b, N = tab === "w" ? ACT : FIGHT, el = document.createElement("div");
    el.className = "pk"; el.innerHTML = `<section><h3>מה יעשה ${FULL[i] ? `״${FULL[i]}״` : NAME[i]}?</h3><div>${Object.entries(N).map(([a, n]) => `<button data-f data-a="${a}" class="${L[i] === a ? "on" : ""}">${n}</button>`).join("")}</div></section>`;
    box.append(el); picker = { i, el }; const f = el.querySelector(".on"); nav(el, f); f.focus();
    el.onpointerdown = e => { if (e.target === el) esc(); };
  }
  function choose(a) {
    const { i, el } = picker, L = tab === "w" ? M.w : M.b, N = tab === "w" ? ACT : FIGHT, old = L[i];
    L[i] = a; el.remove(); picker = null; msg = `${NAME[i]}: ${N[a]}.`;
    if (old !== a && old !== "none" && !L.some((x, j) => x === old && j !== 16)) msg += old === "menu" ? " Options ימשיך לפתוח את התפריט אם אין כפתור אחר." : ` שימו לב, עכשיו אין כפתור ל״${N[old]}״.`;
    if (!L.includes("menu")) { L[9] = "menu"; if (i === 9) msg = "Options נשאר לתפריט, כי אין כפתור אחר שפותח אותו. קבעו קודם כפתור אחר לתפריט."; }
    save(); draw(`[data-i="${i}"]`);
  }
  /* השלט מדווח מה לחוץ, והציור נדלק */
  const show = (P_, l, r) => {
    if (!box || box.dataset.kind !== "pad") return;
    const n = [...P_.keys()].filter(i => P_[i]); if (l) n.push(10); if (r) n.push(11);
    const s = n.join(); if (s === hot) return; hot = s;
    box.querySelectorAll("[data-c],[data-l],.st [data-i]").forEach(e => e.classList.toggle("hit", n.includes(+(e.dataset.c || e.dataset.l || e.dataset.i))));
  };

  /* מקשים כשהמסך פתוח */
  addEventListener("keydown", e => {
    if (!box) return;
    const c = norm(e.code || e.key);
    if (wait && e.isTrusted) {
      e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
      if (c === "Escape") return esc();
      if (!c || /^F\d+$|^Meta|^OS|^ContextMenu$|^PrintScreen$|^Digit1$/.test(c)) { msg = "המקש הזה שמור לדפדפן או למסך מלא. בחרו מקש אחר."; return draw(); }
      const t = wait, was = M.k[t] || t, o = KB.find(([q]) => q !== t && (M.k[q] || q) === c); wait = null;
      const put = (q, v) => { if (v === q) delete M.k[q]; else M.k[q] = v; };
      put(t, c); if (o) put(o[0], was);
      msg = `${KB.find(k => k[0] === t)[1]}: ${lab(c)}.` + (o && was !== c ? ` ״${o[1]}״ עבר ל־${lab(was)}.` : "");
      save(); draw(`[data-t="${t}"]`); return;
    }
    if (c === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) esc(); }
    else if (!/^Arrow|^Enter$|^Space$|^Tab$|^NumpadEnter$/.test(c)) e.stopImmediatePropagation();
  }, true);
  hook(window);

  /* ───────────── הכניסה מההגדרות, והסימנים שעל המסך ───────────── */
  function inject() {
    const s = document.querySelector("#menu .ls.st");
    if (s && !$("kbs") && (!coarse || (window.__joy && window.__joy.on))) {
      const t = (id, b, m, k) => { const e = document.createElement("button"); e.id = id; e.dataset.f = ""; e.innerHTML = `<b>${b}</b><small>${m}</small>`; e.onclick = () => open(k); return e; };
      s.prepend(...(coarse || lp ? [] : [t("kbs", "מקשי המקלדת", "לבחור מקש לכל פעולה", "kb")]), t("pds", "כפתורי השלט", "ציור השלט, ומה עושה כל כפתור", "pad"));
      if (coarse || lp) $("pds").insertAdjacentHTML("afterend", '<i id="kbs" hidden></i>');
    }
    /* ההסבר בהגדרות מראה את המקשים שנבחרו */
    if (lp || document.documentElement.classList.contains("joy")) return;
    document.querySelectorAll(".kh > p:not(.joyh) > kbd, .ky kbd").forEach(e => { const t = { "רווח": "Space", Z: "KeyZ", Ctrl: "ControlLeft", Enter: "Enter", Shift: "ShiftLeft", X: "KeyX", R: "KeyR", M: "KeyM" }[e.dataset.k || e.textContent]; if (t) { e.dataset.k = e.dataset.k || e.textContent; const v = real(t); if (e.textContent !== v) e.textContent = v; } });
  }
  const start = () => { const m = $("menu"); if (m) new MutationObserver(inject).observe(m, { childList: true, subtree: true }); };
  start();
  window.__keys = { get w() { return M.w; }, get b() { return M.b; }, get o() { return M.o; }, NAME, ACT, FIGHT, btn, btns, real, tip, hook, open, show, custom, get isOpen() { return !!box; } };
})();
