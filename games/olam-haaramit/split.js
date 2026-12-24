/* שניים על מסך אחד: המסך נחצה לשניים, ובכל חצי רץ משחק שלם. שניהם באותו עולם, בלי אינטרנט ביניהם.
   שחקן 1 על צד שמאל של המקלדת, שחקן 2 על החיצים, או כל אחד עם הטלפון שלו כשלט: לכל חצי קוד משלו.
   אותו קובץ רץ בדף הראשי (פותח את החצאים ומחלק את המקשים) ובתוך כל חצי (?lp=1, ?lp=2). */
(() => {
  "use strict";
  let lp = 0; try { if (parent !== window && parent.__split) lp = +new URLSearchParams(location.search).get("lp") || 0; } catch { /* לא אנחנו */ }
  const ARROW = { KeyA: "ArrowLeft", KeyD: "ArrowRight", KeyW: "ArrowUp", KeyS: "ArrowDown" };
  /* מקש במקלדת → [שחקן, המקש שהמשחק מכיר, הקוד שלו] */
  const MAP = {
    Space: [1, " ", "Space"], KeyQ: [1, "z", "KeyZ"], KeyE: [1, "Enter", "Enter"], KeyR: [1, "Control", "ControlLeft"], KeyF: [1, "x", "KeyX"], KeyC: [1, "c", "KeyC"], ShiftLeft: [1, "Shift", "ShiftLeft"], Tab: [1, "m", "KeyM"], Escape: [1, "Escape", "Escape"], Digit1: [1, "1", "Digit1"], Digit2: [1, "2", "Digit2"], Digit3: [1, "3", "Digit3"],
    Slash: [2, " ", "Space"], Period: [2, "z", "KeyZ"], Enter: [2, "Enter", "Enter"], Comma: [2, "Control", "ControlLeft"], KeyM: [2, "x", "KeyX"], KeyN: [2, "c", "KeyC"], ShiftRight: [2, "Shift", "ShiftRight"], KeyP: [2, "m", "KeyM"], Backspace: [2, "Escape", "Escape"], Digit8: [2, "1", "Digit1"], Digit9: [2, "2", "Digit2"], Digit0: [2, "3", "Digit3"],
    Numpad0: [2, " ", "Space"], NumpadDecimal: [2, "z", "KeyZ"], NumpadEnter: [2, "Enter", "Enter"], NumpadAdd: [2, "Control", "ControlLeft"]
  };
  /* הקרב: טעינה, חומה, רמפה, רפואה, כוח־על */
  Object.assign(MAP, { KeyT: [1, "r", "KeyR"], KeyG: [1, "f", "KeyF"], KeyV: [1, "g", "KeyG"], KeyB: [1, "t", "KeyT"], KeyX: [1, "q", "KeyQ"], Digit4: [1, "4", "Digit4"], Digit5: [1, "5", "Digit5"], Semicolon: [2, "r", "KeyR"], KeyL: [2, "f", "KeyF"], KeyK: [2, "g", "KeyG"], KeyO: [2, "t", "KeyT"], KeyI: [2, "q", "KeyQ"], Minus: [2, "4", "Digit4"], Equal: [2, "5", "Digit5"] });
  for (const k in ARROW) MAP[k] = [1, ARROW[k], ARROW[k]];
  for (const k of Object.values(ARROW)) MAP[k] = [2, k, k];
  const KEYS = [0,
    [["W A S D", "תזוזה"], ["רווח", "קפיצה"], ["Q", "כוח"], ["E", "פעולה"], ["R", "גיבור"], ["F", "רכיבה"], ["Esc", "תפריט"]],
    [["חיצים", "תזוזה"], ["/", "קפיצה"], [".", "כוח"], ["Enter", "פעולה"], [",", "גיבור"], ["M", "רכיבה"], ["Backspace", "תפריט"]]];

  if (lp) return half(lp);

  /* ───────────── הדף הראשי ───────────── */
  let on = false; const F = [null, null, null], held = new Map();
  /* חדר מקומי: שני החצאים מדברים זה עם זה ישר, בלי שרת */
  const rooms = new Map(); let serial = 0;
  function join(name) {
    const all = rooms.get(name) || rooms.set(name, new Set()).get(name), id = "p" + ++serial, subs = new Set(), ears = new Set(); let queued = false;
    const me = { id, mine: {}, at: Date.now(), poke() { if (queued) return; queued = true; queueMicrotask(() => { queued = false; const peers = R.peers(); for (const f of subs) { try { f({ peers }); } catch (e) { console.error(e); } } }); }, hear(t, m) { for (const e of ears) if (e.t === t) e.f(m); } };
    const R = {
      name, peers: () => [...all].map(c => ({ peer: c.id, sameTab: c === me, kind: "viewer", presence: c.mine, updatedAt: c.at })),
      async presence(o) { me.mine = { ...me.mine, ...JSON.parse(JSON.stringify(o)) }; me.at = Date.now(); for (const c of all) c.poke(); },
      onPeers(f) { subs.add(f); me.poke(); return () => subs.delete(f); },
      async emit(t, d) { for (const c of all) if (c !== me) c.hear(t, { peer: id, data: d }); },
      on(t, f) { const e = { t, f }; ears.add(e); return () => ears.delete(e); },
      async leave() { all.delete(me); for (const c of all) c.poke(); }
    };
    all.add(me); for (const c of all) c.poke(); return R;
  }
  function route(type, e) {
    const m = MAP[e.code]; if (!m) return false;
    if (type === "keydown") { if (!e.repeat) held.set(e.code, m); } else held.delete(e.code);
    F[m[0]]?.contentWindow?.__key?.(type, m[1], m[2], !!e.repeat); return true;
  }
  const letGo = () => { for (const m of held.values()) F[m[0]]?.contentWindow?.__key?.("keyup", m[1], m[2], false); held.clear(); };
  window.__split = { join, route, letGo, get on() { return on; } };
  function open() {
    if (on) return; on = true;
    /* המשחק שמאחור נעצר ומפנה את הכרטיס הגרפי לשני החצאים */
    window.__rc = window.__hold = true;
    const root = document.documentElement;
    try { (root.requestFullscreen || root.webkitRequestFullscreen).call(root)?.then?.(() => navigator.keyboard?.lock?.(["Escape", "Tab"])).catch(() => {}); } catch { /* לא חיוני */ }
    try { const cv = document.getElementById("cv"); if (window.__G) (cv.getContext("webgl2") || cv.getContext("webgl"))?.getExtension("WEBGL_lose_context")?.loseContext(); cv.style.display = "none"; } catch { /* לא חיוני */ }
    document.getElementById("mp")?.remove();
    for (const i of ["title", "hud", "rcb", "load"]) { const e = document.getElementById(i); if (e) e.inert = true; }
    const el = document.createElement("div"); el.id = "sp2";
    el.innerHTML = '<style>#sp2{position:fixed;inset:0;z-index:99;display:grid;direction:ltr;grid-template-columns:1fr 1fr;gap:6px;background:#1a0d24}#sp2 iframe{width:100%;height:100%;border:0;display:block;background:#1a0d24}#sp2 button{position:absolute;z-index:2;left:50%;top:10px;width:40px;height:40px;margin-left:-20px;padding:0;border-radius:50%;border:2px solid #fff;background:#251534;color:#fff;font:700 19px/1 sans-serif;cursor:pointer}#sp2 div{position:absolute;inset:0;z-index:3;display:grid;place-items:center;background:#000b}#sp2 div[hidden]{display:none}#sp2 section{direction:rtl;background:#2b193a;border:2px solid #ffc531;border-radius:18px;padding:18px 26px;text-align:center;color:#ffe9b8;font:400 24px "Suez One",serif}#sp2 section button{position:static;width:auto;height:auto;margin:14px 6px 0;padding:8px 24px;border-radius:14px;font:400 20px "Suez One",serif}</style>';
    for (const n of [1, 2]) { const f = document.createElement("iframe"); f.src = (window.__site ? "./" : "index.html") + "?lp=" + n; f.title = "שחקן " + n; f.allow = "autoplay; gamepad"; el.append(f); F[n] = f; }
    const x = document.createElement("button"); x.type = "button"; x.textContent = "✕"; x.setAttribute("aria-label", "יציאה ממסך מפוצל"); x.tabIndex = -1;
    const q = document.createElement("div"); q.hidden = true; q.innerHTML = "<section>לצאת מהמשחק לשניים?<br><button>יציאה</button><button>להמשיך לשחק</button></section>";
    x.onclick = () => { letGo(); q.hidden = false; }; const [yes, no] = q.querySelectorAll("button"); yes.onclick = () => { const go = () => location.reload(); document.exitFullscreen && document.fullscreenElement ? document.exitFullscreen().then(go, go) : go(); }; no.onclick = () => { q.hidden = true; };
    el.append(x, q); document.body.append(el);
  }
  window.__split.open = open;
  for (const t of ["keydown", "keyup"]) addEventListener(t, e => { if (on && e.isTrusted) { e.stopImmediatePropagation(); if (route(t, e)) e.preventDefault(); } }, true);
  addEventListener("blur", () => setTimeout(() => { if (on && !document.hasFocus()) letGo(); }, 0));
  document.addEventListener("visibilitychange", () => { if (on && document.hidden) letGo(); });

  /* ───────────── חצי מסך ───────────── */
  function half(n) {
    const up = parent.__split; window.__lp = n;
    document.documentElement.classList.add("lp");
    /* לשחקן 2 התקדמות משלו, ולכל חצי קוד שלט משלו */
    const P = Storage.prototype, own = (s, k) => s === sessionStorage ? "lp" + n + ":" + k : n === 2 ? "lp2:" + k : k;
    for (const f of ["getItem", "setItem", "removeItem"]) { const o = P[f]; P[f] = function (k, ...a) { return o.call(this, own(this, String(k)), ...a); }; }
    if (!window.claude) try { if (parent.claude) window.claude = parent.claude; } catch { /* אין */ }
    /* מקשים אמיתיים הולכים לדף הראשי, והוא מחלק אותם. כאן מגיעים רק המקשים של השחקן הזה */
    for (const t of ["keydown", "keyup"]) addEventListener(t, e => {
      if (!e.isTrusted || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      e.stopImmediatePropagation(); if (up.route(t, e)) e.preventDefault();
    }, true);
    addEventListener("blur", e => { if (e.target === window) e.stopImmediatePropagation(); }, true);
    window.__key = (type, key, code, repeat) => {
      const CODES = { Enter: 13, Escape: 27, " ": 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
      let w = window, d = document; const f = document.querySelector("#gf iframe"); try { if (f && f.contentDocument && f.contentDocument.body) { w = f.contentWindow; d = f.contentDocument; } } catch { /* אין גישה */ }
      const el = d.activeElement && d.activeElement !== d.documentElement ? d.activeElement : d.body;
      const e = new w.KeyboardEvent(type, { key, code, repeat, bubbles: true, cancelable: true, keyCode: CODES[key] || key.toUpperCase().charCodeAt(0) });
      const free = el.dispatchEvent(e); if (w !== window && type === "keydown" && key === "Enter" && free && /^(BUTTON|A)$/.test(el.tagName)) el.click();
    };
    window.__lpk = ride => n === 1 ? ride ? "F" : "E" : ride ? "M" : "Enter";
    const list = () => KEYS[n].map(([k, t]) => `<span style="white-space:nowrap"><kbd>${k}</kbd> ${t}</span>`).join(" ");
    window.__lpHelp = () => `<div class="kh"><p><b>שחקן ${n}</b> ${list()}</p>${window.__pad ? `<p><b>הטלפון כשלט:</b> פותחים בו את המשחק, לוחצים למעלה על ״שליטה מרחוק במחשב״ ומקלידים <b>${__pad.code}</b></p>` : ""}</div>`;
    /* אותו עולם: חדר החברים הוא מקומי, וכל שאר החדרים (שלט מהטלפון) נשארים כמו תמיד */
    let real = window.__net || null; const wrap = { async join(r) { if (r.startsWith("mp-")) return up.join(r); return real.join(r); }, get up() { return !real || real.up; }, get id() { return real ? real.id : ""; } };
    Object.defineProperty(window, "__net", { configurable: true, get: () => real || window.__site ? wrap : undefined, set: v => { real = v; } });
    window.__lpRoom = () => up.join("mp-local");
    const css = document.createElement("style");
    css.textContent = `html.lp #crb,html.lp #title #dock #gw #rc,html.lp #title #dock #gw #mpb,html.lp #rc,html.lp #mpb,html.lp #ml,html.lp #crew,html.lp #insb,html.lp #micl,html.lp #trl,html.lp #s5,html.lp #rcb{display:none!important}
html.lp #lpc{box-sizing:border-box;width:100%;margin-top:8px;display:grid;gap:4px;padding:8px 12px;border-radius:14px;background:#251534;border:2px solid var(--pc);color:#ffe9b8;font:500 15px/1.75 Heebo,Arial,sans-serif;text-align:center}
#lpc b{font:400 25px/1.1 "Suez One",serif;color:#fff}#lpc kbd{display:inline-block;direction:ltr;min-width:20px;padding:0 7px;margin:0 2px 0 6px;border-radius:7px;background:#fff;color:#251534;font:700 15px/1.6 Heebo,Arial,sans-serif}#lpc u{text-decoration:none;direction:ltr;display:inline-block;font:400 23px/1 "Suez One",serif;letter-spacing:.1em;color:#ffd76a}
html.lp #lpn{position:fixed;z-index:3;bottom:8px;left:50%;transform:translateX(-50%);padding:2px 13px;border-radius:12px;background:var(--pc);color:#fff;font:400 17px "Suez One",serif;pointer-events:none}html.lp body.title #lpn{display:none}`;
    document.head.append(css); document.documentElement.style.setProperty("--pc", n === 1 ? "#1f8fd0" : "#d0452f");
    const card = document.createElement("div"); card.id = "lpc"; card.innerHTML = `<b>שחקן ${n}</b><span>${list()}</span><span id="lpq" hidden></span>`;
    const tag = document.createElement("div"); tag.id = "lpn"; tag.textContent = "שחקן " + n;
    const put = () => { (document.getElementById("dock") || document.body).append(card); document.body.append(tag); }; document.body ? put() : addEventListener("DOMContentLoaded", put);
    setInterval(() => { const c = window.__pad && __pad.ready !== false && __pad.code, q = card.querySelector("#lpq"); if (!c || q.dataset.c === c) return; q.dataset.c = c; q.hidden = false; q.innerHTML = `או עם הטלפון כשלט, הקוד: <u>${c}</u>`; }, 500);
  }
})();
