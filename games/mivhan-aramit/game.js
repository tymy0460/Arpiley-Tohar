/* מבחן הארמית – אוצר המילים. אין שעון ואין פסילות: הציון הוא רק כמה מילים ידע. */
const ENDPOINT = window.TEST_ENDPOINT || "";   /* כתובת הסקריפט של גיליון הציונים (scores.gs) */
const KEY = "mivhan-aramit-v1", $ = s => document.querySelector(s);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
let S = null, busy = false, sound = true, mem = null;
const save = () => { mem = JSON.stringify(S); try { localStorage.setItem(KEY, mem); } catch { } };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || mem); } catch { return null; } };

function newTest(name) {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(9)), b => "abcdefghijklmnopqrstuvwxyz234567"[b % 32]).join("");
  const q = shuffle(WORDS.map((_, i) => i)).map(w => {
    const g = WORDS[w][2], others = [];
    for (const i of shuffle(WORDS.map((_, i) => i))) {
      const x = WORDS[i][2];
      if (i === w || (g && x === g) || (x && others.some(o => WORDS[o][2] === x))) continue;
      others.push(i); if (others.length === 3) break;
    }
    return { w, o: shuffle([w, ...others]) };
  });
  return { id, name, q, got: [], sent: -1 };
}
const right = () => S.got.filter(Boolean).length;
const done = () => S.got.length === S.q.length;
const score = () => Math.min(100, right() * 4);   /* 4 נקודות למילה: עד 5 טעויות זה עדיין 100 */

/* ---------- שליחה למורה ---------- */
let sending = false, retry = 0;
const payload = () => ({ id: S.id, name: S.name, n: S.got.length, correct: right(), done: done(), wrong: S.q.filter((q, i) => S.got[i] === false).map(q => WORDS[q.w][0]) });
function status(t) { const e = $("#send"); if (e) e.textContent = t; }
async function send() {
  clearTimeout(retry);
  if (!S) return;
  if (!ENDPOINT) return status("הראה את המסך הזה למורה");
  if (sending) return;
  const p = payload(), me = S;
  if (me.sent >= p.n + (p.done ? 1 : 0)) return status("✔ הציון נשלח למורה");
  sending = true; status("שולח את הציון למורה...");
  try {
    const r = await fetch(ENDPOINT, { method: "POST", body: JSON.stringify(p), headers: { "content-type": "text/plain;charset=utf-8" }, signal: AbortSignal.timeout(15000) });
    if (!(await r.json()).ok) throw 0;
    me.sent = p.n + (p.done ? 1 : 0); if (me === S) save();
    sending = false; send();
  } catch {
    sending = false; status("אין חיבור, מנסה שוב... אל תסגור את המסך"); retry = setTimeout(send, 4000);
  }
}

/* ---------- צלילים ---------- */
let ac;
function tone(f, at = 0, len = .18, type = "triangle", vol = .12) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  } catch { }
}
const chime = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .3));
const low = () => { tone(262, 0, .25, "sine"); tone(196, .12, .35, "sine"); };
const fanfare = () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .13, .4));

/* ---------- ציורים ---------- */
const gem = (ok, cls = "") => {
  const c = ok ? ["#7dffb0", "#16b755", "#0b7a37"] : ["#ff9a9a", "#e23b3b", "#981b1b"];
  return `<svg class="gem ${cls}" viewBox="-24 -20 48 44"><path d="M-12-16H12L23-4 0 22-23-4Z" fill="${c[1]}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M-12-16L-7-4 0 22 7-4 12-16Z" fill="${c[0]}" opacity=".55"/><path d="M-23-4H23M-7-4L0-16 7-4" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/><path d="M7-4L23-4 0 22Z" fill="${c[2]}" opacity=".6"/></svg>`;
};
const hole = `<svg class="gem" viewBox="-24 -20 48 44"><path d="M-12-16H12L23-4 0 22-23-4Z" fill="#0007" stroke="#fff4" stroke-width="3"/></svg>`;
function chest() {
  let coins = "";
  for (let i = 0; i < 44; i++) coins += `<ellipse cx="${108 + (i * 47) % 184}" cy="${134 + (i * 11) % 30}" rx="13" ry="9" fill="url(#gd)" stroke="#9a620a" stroke-width="1.5"/>`;
  const bands = (y, h) => [118, 262].map(x => `<rect x="${x}" y="${y}" width="20" height="${h}" fill="url(#gd)"/>`).join("");
  return `<svg id="chest" viewBox="0 0 400 260" aria-hidden="true"><defs>
  <linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset="1" stop-color="#c47f0a"/></linearGradient>
  <linearGradient id="wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bd7032"/><stop offset="1" stop-color="#5e2d0f"/></linearGradient>
  <radialGradient id="gl"><stop offset="0" stop-color="#ffd34d" stop-opacity=".75"/><stop offset="1" stop-color="#ffd34d" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="200" cy="232" rx="180" ry="24" fill="#0008"/><circle class="glow" cx="200" cy="140" r="130" fill="url(#gl)"/>
  <g class="inside"><path d="M92 128Q96 40 200 40T308 128Z" fill="#43210c" stroke="url(#gd)" stroke-width="9"/><ellipse cx="200" cy="146" rx="106" ry="30" fill="#ffd34d"/>${coins}</g>
  <g class="lid"><path d="M92 140Q96 52 200 52T308 140Z" fill="url(#wd)" stroke="url(#gd)" stroke-width="9"/><path d="M128 68v72h20V60ZM252 60v80h20V68Z" fill="url(#gd)"/></g>
  <rect x="90" y="140" width="220" height="90" rx="12" fill="url(#wd)" stroke="url(#gd)" stroke-width="9"/>${bands(142, 86)}
  <rect x="90" y="134" width="220" height="16" rx="7" fill="url(#gd)"/>
  <g class="lock"><rect x="180" y="132" width="40" height="48" rx="9" fill="url(#gd)" stroke="#7a4d16" stroke-width="3"/><circle cx="200" cy="151" r="7" fill="#4a2a08"/><path d="M196 154h8v16h-8Z" fill="#4a2a08"/></g></svg>`;
}

/* ---------- זיקוקים ואבנים מתעופפות ---------- */
const cv = $("#fx"), cx = cv.getContext("2d"); let parts = [], running = false;
function burst(x, y, colors, n = 40, power = 6) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = Math.random() * power + 1; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, l: 50 + Math.random() * 40, c: colors[i % colors.length], r: 2 + Math.random() * 4 }); }
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  const d = devicePixelRatio || 1;
  if (cv.width !== innerWidth * d || cv.height !== innerHeight * d) { cv.width = innerWidth * d; cv.height = innerHeight * d; }
  cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => --p.l > 0);
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += .14; p.vx *= .98; cx.globalAlpha = Math.min(1, p.l / 30); cx.fillStyle = p.c; cx.beginPath(); cx.moveTo(p.x, p.y - p.r * 1.6); cx.lineTo(p.x + p.r, p.y); cx.lineTo(p.x, p.y + p.r * 1.6); cx.lineTo(p.x - p.r, p.y); cx.fill(); }
  if (parts.length) requestAnimationFrame(tick); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
}
async function fly(ok, slot) {
  const from = $("#chest").getBoundingClientRect(), to = slot.getBoundingClientRect(), box = document.createElement("div");
  box.className = "fly"; box.innerHTML = gem(ok); document.body.append(box);
  const sx = from.left + from.width / 2 - 45, sy = from.top + from.height * .3 - 40;
  box.style.left = sx + "px"; box.style.top = sy + "px";
  burst(sx + 45, sy + 40, ok ? ["#7dffb0", "#ffe27a", "#fff"] : ["#ff9a9a", "#e23b3b"], ok ? 46 : 18, ok ? 7 : 3);
  try {
    await box.animate([{ transform: "translateY(30px) scale(.2)", opacity: 0 }, { transform: "translateY(-14px) scale(1.15)", opacity: 1, offset: .3 }, { transform: "translateY(-14px) scale(1)", offset: .6 },
    { transform: `translate(${to.left + to.width / 2 - sx - 45}px,${to.top + to.height / 2 - sy - 40}px) scale(${to.width / 90})` }], { duration: 1000, easing: "ease-in-out", fill: "forwards" }).finished;
  } catch { }
  box.remove(); slot.innerHTML = gem(ok, "pop");
}

/* ---------- מסכים ---------- */
const app = $("#app");
const shelf = () => `<div id="shelf">${Array.from({ length: 30 }, (_, i) => `<i>${i < S.got.length ? gem(S.got[i]) : hole}</i>`).join("")}</div>`;
const esc = t => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function home(left) {
  app.className = "home";
  app.innerHTML = `<h1>מבחן<br>הארמית</h1><p class="sub">30 המילים הראשונות בגמרא</p>${chest()}
  <form id="join"><label for="name">איך קוראים לך? (שם פרטי ומשפחה)</label><input id="name" maxlength="30" autocomplete="off" enterkeyhint="go"><button class="big-btn">מתחילים!</button></form>
  <p class="note">${left ? `<b class="left">יצאת מהמשחק, ולכן המבחן מתחיל מההתחלה.</b>` : ""}אין שעון ואין פסילות. רק ידע.<br>יציאה מהמשחק באמצע המבחן מתחילה אותו מחדש.</p>`;
  $("#join").onsubmit = e => {
    e.preventDefault(); const n = $("#name").value.trim().replace(/\s+/g, " ");
    if (n.length < 2) { $("#name").focus(); $("#name").classList.add("shake"); setTimeout(() => $("#name")?.classList.remove("shake"), 500); return; }
    const exits = load()?.exits || 0; S = newTest(n); S.exits = exits; save(); chime(); question(); send();
  };
}
function question() {
  busy = false;
  const i = S.got.length, q = S.q[i], w = WORDS[q.w];
  app.className = "play";
  app.innerHTML = `<header><span class="pill">מילה ${i + 1} מתוך 30</span><button class="pill" id="mute" aria-label="צליל">${sound ? "🔊" : "🔇"}</button></header>
  <div class="card"><small>מה פירוש המילה?</small><b>${w[0]}</b></div>${shelf()}
  <div id="stage">${chest()}<div id="msg" aria-live="polite"></div></div>
  <div class="ans">${q.o.map((o, k) => `<button class="a${k + 1}" data-w="${o}">${WORDS[o][1]}</button>`).join("")}</div>`;
  $("#mute").onclick = e => { sound = !sound; e.currentTarget.textContent = sound ? "🔊" : "🔇"; };
  app.querySelectorAll(".ans button").forEach(b => b.onclick = () => answer(b));
}
async function answer(btn) {
  if (busy) return; busy = true;
  const me = S, i = S.got.length, q = S.q[i], ok = +btn.dataset.w === q.w;
  S.got.push(ok); save(); send();
  app.querySelectorAll(".ans button").forEach(b => { const w = +b.dataset.w; b.classList.add(w === q.w ? "good" : b === btn ? "bad" : "dim"); b.disabled = true; });
  $("#chest").classList.add("open", ok ? "ok" : "no");
  const msg = $("#msg"); msg.className = ok ? "ok" : "no";
  msg.textContent = ok ? "מצוין! אבן ירוקה לאוצר" : `״${WORDS[q.w][0]}״ – ${WORDS[q.w][1]}`;
  ok ? chime() : low();
  await fly(ok, $("#shelf").children[i]);
  if (S !== me) return;   /* יצא מהמשחק באמצע, והמבחן אופס */
  const next = () => S !== me ? null : done() ? finish() : S.got.length % 5 ? question() : milestone();
  if (ok) return setTimeout(next, 500);
  /* אחרי טעות התלמיד ממשיך כשהוא מוכן, בלי לחץ זמן */
  const b = document.createElement("button"); b.className = "big-btn next"; b.textContent = "הבנתי, ממשיכים"; b.onclick = next;
  $(".ans").append(b);
}
function milestone() {
  app.className = "mile";
  app.innerHTML = `<h2>אוצר מיוחד!</h2><p class="sub">עברת ${S.got.length} מילים מתוך 30</p>${shelf()}<div id="stage">${chest()}</div><button class="big-btn">ממשיכים</button>`;
  $("#chest").classList.add("open", "ok"); fanfare();
  const r = $("#chest").getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 3, ["#7dffb0", "#ffe27a", "#45e0ff", "#ff8fb0"], 130, 9);
  app.querySelector("button").onclick = question;
}
function finish() {
  const s = score(), wrong = S.q.filter((q, i) => S.got[i] === false);
  app.className = "finish";
  app.innerHTML = `<h2>${s >= 85 ? "מדהים" : s >= 60 ? "כל הכבוד" : "סיימת את המבחן"}, ${esc(S.name)}!</h2>${shelf()}<div id="stage">${chest()}<svg class="crown" viewBox="0 0 180 110"><path d="M20 100L6 20l48 40L90 6l36 54 48-40-14 80Z" fill="#f5b81f" stroke="#fff3b0" stroke-width="5" stroke-linejoin="round"/>${[[50, 82], [90, 76], [130, 82]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#16b755" stroke="#fff" stroke-width="2"/>`).join("")}</svg></div>
  <div class="result"><div class="num" id="num">0</div><div class="of">מתוך 100</div><div>${right()} תשובות נכונות מתוך 30</div><div id="send" role="status"></div></div>
  <div class="exits ${S.exits ? "bad" : ""}">${S.exits ? `⚠ יציאות מהמשחק באמצע המבחן: ${S.exits}` : "✔ בלי יציאות מהמשחק"}</div>
  ${wrong.length ? `<div class="review"><b>כדאי לחזור על:</b>${wrong.map(q => `<p>״${WORDS[q.w][0]}״ – ${WORDS[q.w][1]}</p>`).join("")}</div>` : `<div class="review"><b>ידעת את כל המילים!</b></div>`}
  <button class="link" id="other">תלמיד אחר בטלפון הזה</button>`;
  $("#chest").classList.add("open", "ok"); fanfare(); send();
  $("#other").onclick = () => {
    if (ENDPOINT && S.sent < 31) return status("רגע, הציון עדיין נשלח. אפשר להחליף תלמיד אחרי שיישלח");
    S = null; mem = null; try { localStorage.removeItem(KEY); } catch { } home();
  };
  const t0 = performance.now(), el = $("#num");
  (function up(t) { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(s * k); if (k < 1) requestAnimationFrame(up); })(t0);
  let n = 0; const fire = setInterval(() => { burst(innerWidth * (.15 + Math.random() * .7), innerHeight * (.12 + Math.random() * .4), ["#7dffb0", "#ffe27a", "#45e0ff", "#ff8fb0", "#fff"], 60, 7); if (++n > 7) clearInterval(fire); }, 420);
}

/* ---------- יציאה מהמשחק באמצע המבחן מאפסת אותו. אחרי הסיום הציון נשאר ---------- */
function reset() {
  if (!S || done()) return;
  S = { left: true, exits: (S.exits || 0) + 1 }; save(); S = null;   /* נשאר רק סימן שיצא, כדי להסביר לו גם אחרי רענון */
  home(true);
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") reset(); });
addEventListener("pagehide", reset);
addEventListener("blur", () => setTimeout(() => { if (!document.hasFocus()) reset(); }, 300));   /* מעבר לחלון אחר במחשב */

S = load();
if (!S || !S.q) { home(S?.left); S = null; } else if (done()) finish(); else reset();   /* מבחן שנקטע (רענון או סגירה) מתחיל מחדש */
addEventListener("online", send);
