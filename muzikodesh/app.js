"use strict";
(() => {
const $ = s => document.querySelector(s), au = $("#au"), root = document.body, sheet = $("#sheet"), mini = $("#mini"), page = $("#page");
/* בתוך מסגרת של אתר אחר הדפדפן חוסם את השמירה בטלפון, והנגן עובד גם בלעדיה */
let sw = null; try { sw = navigator.serviceWorker || null; } catch { /* חסום */ }
let songs = [], cur = -1, order = [], shuffle = false, repeat = false, seeking = null, up = false;
const time = s => { s = Math.max(0, Math.round(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const src = s => new URL(`songs/${s.id}.mp3${s.v ? "?v=" + s.v : ""}`, location.href).href;
const cover = (s, kind = "") => `covers/${s.id}${kind}.jpg`; /* -s קטן, -b מטושטש לרקע הנגן */
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
let toastT; const toast = t => { const b = $("#toast"); b.textContent = t; b.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => b.classList.remove("on"), 3200); };

function draw() {
  const s = songs[0], w = el("article", "week fx-" + s.fx, `<div class="fan" aria-hidden="true"></div><div class="fx" aria-hidden="true">${"<i></i>".repeat(16)}</div><span class="tag" aria-hidden="true">חדש<b>השבוע</b></span>
    <div class="cap"><div class="tx"><h3></h3><p></p></div><div class="clock" aria-hidden="true"><span></span><div dir="ltr"></div></div><button class="go"><svg><use/></svg><span>להאזנה לשיר</span></button></div>`);
  /* המניפה: השיר החדש מקדימה, ומאחוריו עוד שניים */
  songs.slice(0, 3).reverse().forEach(x => { const m = el("img"); m.alt = ""; m.src = cover(x); w.querySelector(".fan").append(m); });
  s.colors.forEach((c, i) => w.style.setProperty("--c" + (i + 1), c));
  w.querySelectorAll(".fx i").forEach((e, i) => { const r = k => (Math.sin((i + 1) * k) + 1) / 2; e.style.cssText = `left:${(i * 61 + 7) % 100}%;--s:${(.5 + r(3.1)).toFixed(2)};--d:${(6 + r(7.7) * 7).toFixed(1)}s;--w:${(-r(5.3) * 13).toFixed(1)}s;--x:${Math.round(r(9.1) * 60 - 30)}px`; });
  w.querySelector("h3").textContent = s.title; w.querySelector("p").textContent = s.parasha;
  w.onclick = () => pick(0); $("#week").append(w); clock(0, true); setTimeout(tick, 1300);
  songs.forEach((x, i) => {
    const li = el("li"), b = el("button", "song", `<span class="pic"><img alt="" loading="lazy"><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span><span class="tx"><b></b><small></small></span><time></time>`);
    b.querySelector("img").src = cover(x, "-s"); b.querySelector("b").textContent = x.title; b.querySelector("small").textContent = x.parasha; b.querySelector("time").textContent = x.soon && !x.suno ? "בקרוב" : time(x.dur);
    b.onclick = () => pick(i); li.append(b); $("#list").append(li);
  });
  paint();
  /* התמונות הגדולות נטענות מראש, כדי שהנגן ייפתח מיד וגם בלי אינטרנט */
  const early = () => songs.slice(0, 12).forEach(x => ["", "-b"].forEach(k => { new Image().src = cover(x, k); }));
  document.readyState === "complete" ? early() : addEventListener("load", early);
}
/* שעון ספרות מתהפכות על כרטיס השיר החדש: משך השיר, ובזמן ניגון הזמן שנשאר */
let shown = "";
function clock(sec, fresh) {
  const box = document.querySelector(".clock div"); if (!box) return;
  const v = Math.max(0, Math.round(sec)), txt = String(Math.floor(v / 60)).padStart(2, "0") + String(v % 60).padStart(2, "0");
  if (fresh || !box.children.length) { box.innerHTML = [0, 1, 2, 3].map(i => (i === 2 ? "<em>:</em>" : "") + "<span class=\"dg\"><i></i><i></i><i></i><i></i></span>").join(""); shown = "0000"; box.querySelectorAll(".dg i").forEach(e => { e.textContent = "0"; }); }
  if (txt === shown) return;
  box.querySelectorAll(".dg").forEach((d, i) => {
    if (txt[i] === shown[i]) return;
    const [top, low, fall, rise] = d.children; clearTimeout(d.t); d.classList.remove("turn"); void d.offsetWidth;
    low.textContent = fall.textContent = shown[i]; top.textContent = rise.textContent = txt[i]; d.classList.add("turn");
    d.t = setTimeout(() => { low.textContent = txt[i]; d.classList.remove("turn"); }, 620);
  });
  shown = txt;
}
/* עד שיש קובץ שיר, מתנגן הנגן הרשמי של סונו בתוך הבר */
const ext = s => !!(s && s.soon && s.suno);
function pick(i) { if (i === cur) { if (!ext(songs[i])) toggle(); } else load(i); }
function load(i) {
  cur = i; const s = songs[i];
  const box = $("#ext"); box.replaceChildren(); mini.classList.toggle("is-ext", ext(s)); $("#open").disabled = ext(s);
  if (ext(s)) { const f = el("iframe"); f.title = `נגן השיר: ${s.title}`; f.allow = "autoplay; encrypted-media"; f.src = "https://suno.com/embed/" + s.suno; box.append(f); }
  if (s.soon) { au.removeAttribute("src"); au.load(); if (!ext(s)) toast("השיר יעלה לכאן בקרוב."); } else { au.src = src(s); play(); }
  $("#m-img").src = cover(s, "-s"); $("#s-img").src = cover(s); $("#s-bg").src = $("#m-bg").src = cover(s, "-b");
  $("#m-title").textContent = $("#s-title").textContent = s.title; $("#s-par").textContent = $("#m-par").textContent = s.parasha;
  $("#open").setAttribute("aria-label", `פתיחת הנגן: ${s.title}`);
  mini.hidden = false; root.classList.add("dock"); tick(); paint();
  if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: "מוזיקודש", album: s.parasha, artwork: [{ src: new URL(cover(s), location.href).href, sizes: "800x800", type: "image/jpeg" }] });
}
function play() { const p = au.play(); if (p) p.catch(e => { if (e.name === "NotAllowedError") paint(); }); }
function toggle() { if (cur < 0) return load(0); if (au.error || songs[cur].soon) return load(cur); au.paused ? play() : au.pause(); }
function step(d) {
  if (!songs.length) return;
  if (d < 0 && au.currentTime > 4) { au.currentTime = 0; return; }
  if (shuffle) { let k = order.indexOf(cur) + d; if (k >= order.length || k < 0) { mix(); k = d > 0 ? 1 % order.length : order.length - 1; } return load(order[k]); }
  load((cur + d + songs.length) % songs.length);
}
/* השיר הנוכחי תמיד ראשון בערבוב, כדי שכל השאר יבואו אחריו */
function mix() { order = songs.map((_, i) => i).filter(i => i !== cur); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } order.unshift(cur); }
function paint() {
  const on = cur >= 0 && !au.paused; root.classList.toggle("playing", on);
  document.querySelectorAll('[data-do="toggle"]').forEach(b => { b.setAttribute("aria-label", on ? "השהיה" : "ניגון"); b.querySelector("use").setAttribute("href", on ? "#i-pause" : "#i-play"); });
  document.querySelectorAll(".song").forEach((b, i) => { b.classList.toggle("on", i === cur); i === cur ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); });
  const g = document.querySelector(".week .go"), mine = on && cur === 0;
  if (g) { g.querySelector("use").setAttribute("href", mine ? "#i-pause" : "#i-play"); g.querySelector("span").textContent = mine ? "השהיה" : "להאזנה לשיר"; }
  if ("mediaSession" in navigator) navigator.mediaSession.playbackState = cur < 0 ? "none" : on ? "playing" : "paused";
}
const len = () => isFinite(au.duration) && au.duration > 0 ? au.duration : cur >= 0 ? songs[cur].dur : 0;
function tick() {
  const d = len(), t = seeking !== null ? seeking / 100 * d : au.currentTime, p = d ? t / d * 100 : 0;
  document.querySelectorAll(".sk").forEach(k => { k.value = p; k.parentNode.style.setProperty("--p", p + "%"); k.setAttribute("aria-valuetext", `${time(t)} מתוך ${time(d)}`); });
  document.querySelectorAll(".t1").forEach(e => { e.textContent = time(t); }); document.querySelectorAll(".t2").forEach(e => { e.textContent = "-" + time(d - t); });
  const lab = document.querySelector(".clock > span");
  if (lab) { lab.textContent = cur === 0 && t > 0 ? "נשאר לשיר" : "משך השיר"; clock(cur === 0 ? d - t : songs[0].dur); }
}
au.addEventListener("timeupdate", tick); au.addEventListener("durationchange", tick);
["play", "pause"].forEach(e => au.addEventListener(e, paint));
au.addEventListener("ended", () => { if (repeat) { au.currentTime = 0; play(); } else step(1); });
const lost = () => { paint(); toast(navigator.onLine ? "השיר לא נטען. נסו שוב בעוד רגע." : "אין אינטרנט, והשיר הזה עוד לא נשמר בטלפון."); };
au.addEventListener("error", () => { if (navigator.onLine && au.src && !au.src.startsWith("blob:")) whole(0); else lost(); });
/* אחרי עשר שניות האזנה השיר נשמר בטלפון, כדי שיתנגן גם בלי אינטרנט */
let kept = ""; au.addEventListener("timeupdate", () => { const c = sw && sw.controller; if (c && au.currentTime > 10 && kept !== au.src && !au.src.startsWith("blob:")) { kept = au.src; c.postMessage({ keep: kept }); } });
/* מעבר לנקודה בשיר. אם השרת לא יודע לשלוח שיר מהאמצע, מורידים את כולו וממשיכים מאותה נקודה */
function jump(t) {
  if (cur < 0 || songs[cur].soon) return tick();
  const s = au.seekable, far = s.length ? s.end(s.length - 1) : 0;
  if (au.readyState > 0 && far + 1 < t && !au.src.startsWith("blob:")) return whole(t);
  au.currentTime = t; tick();
}
let blob = "";
async function whole(t) {
  const i = cur, was = !au.paused || !!au.error;
  try {
    const r = await fetch(src(songs[i])); if (!r.ok) throw 0; const b = await r.blob(); if (cur !== i) return;
    if (blob) URL.revokeObjectURL(blob); blob = URL.createObjectURL(b); au.src = blob;
    au.addEventListener("loadedmetadata", () => { au.currentTime = t; tick(); }, { once: true }); was ? play() : au.load();
  } catch { if (cur === i) lost(); }
}
/* הפס: נוגעים או גוררים בכל מקום לאורכו */
document.querySelectorAll(".rail").forEach(box => {
  const k = box.querySelector(".sk"); let on = null;
  const at = e => { const r = box.getBoundingClientRect(); seeking = Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)); tick(); };
  const end = ok => { if (on === null) return; on = null; box.classList.remove("held"); const t = seeking / 100 * len(); seeking = null; ok ? jump(t) : tick(); };
  box.addEventListener("pointerdown", e => { if (on !== null || e.button) return; e.preventDefault(); on = e.pointerId; box.setPointerCapture(on); box.classList.add("held"); at(e); });
  box.addEventListener("pointermove", e => { if (e.pointerId === on) at(e); });
  box.addEventListener("pointerup", e => { if (e.pointerId === on) end(true); });
  box.addEventListener("pointercancel", e => { if (e.pointerId === on) end(false); });
  k.addEventListener("input", () => jump(k.value / 100 * len()));
});

const acts = { toggle, next: () => step(1), prev: () => step(-1),
  shuffle: b => { shuffle = !shuffle; if (shuffle) mix(); b.setAttribute("aria-pressed", shuffle); },
  repeat: b => { repeat = !repeat; b.setAttribute("aria-pressed", repeat); } };
document.addEventListener("click", e => { const b = e.target.closest("[data-do]"); if (b) acts[b.dataset.do](b); });
if ("mediaSession" in navigator) for (const [k, f] of Object.entries({ play, pause: () => au.pause(), nexttrack: () => step(1), previoustrack: () => step(-1), seekto: d => jump(d.seekTime) })) try { navigator.mediaSession.setActionHandler(k, f); } catch { /* הדפדפן לא תומך בכפתור הזה */ }

function show(v) { up = v; root.classList.toggle("up", v); sheet.style.transform = ""; sheet.inert = !v; page.inert = v; mini.inert = v; (v ? $("#close") : $("#open")).focus({ preventScroll: true }); }
const open = () => { if (up) return; history.pushState({ player: 1 }, ""); show(true); };
const close = () => { if (up) { show(false); history.back(); } };
addEventListener("popstate", () => { if (up) show(false); });
if (history.state && history.state.player) history.replaceState(null, "");
$("#open").onclick = open; $("#close").onclick = close;
addEventListener("keydown", e => { if (e.key === "Escape") close(); });
/* גרירה למטה סוגרת את הנגן */
sheet.addEventListener("dragstart", e => e.preventDefault());
let y0 = null, t0 = 0;
sheet.addEventListener("pointerdown", e => { if (!e.target.closest(".rail,button")) { y0 = e.clientY; t0 = e.timeStamp; sheet.setPointerCapture(e.pointerId); sheet.classList.add("drag"); } });
sheet.addEventListener("pointermove", e => { if (y0 !== null) sheet.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
const drop = e => { if (y0 === null) return; const d = e.clientY - y0, fast = d / Math.max(1, e.timeStamp - t0) > .6; y0 = null; sheet.classList.remove("drag"); if (e.type === "pointerup" && (d > 140 || (fast && d > 40))) close(); else sheet.style.transform = ""; };
sheet.addEventListener("pointerup", drop); sheet.addEventListener("pointercancel", drop);

/* התקנה למסך הבית */
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const app = navigator.standalone === true || matchMedia("(display-mode:standalone)").matches || self !== top, btn = $("#install"), gone = () => { btn.hidden = true; }; let ask = null;
if (ios && !app) btn.hidden = false;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; if (!app) btn.hidden = false; });
addEventListener("appinstalled", gone);
$("#all-play").onclick = () => load(0);
$("#all-mix").onclick = () => { if (!songs.length) return; if (!shuffle) document.querySelector('[data-do="shuffle"]').click(); load(Math.floor(Math.random() * songs.length)); mix(); };
$("#install-go").onclick = async () => {
  if (ask) { const a = ask; ask = null; a.prompt(); const r = await a.userChoice; if (r.outcome === "accepted") gone(); return; }
  $("#steps").innerHTML = '<li><svg><use href="#i-share"/></svg><span>לוחצים על כפתור השיתוף בדפדפן. אם לא רואים אותו, הוא בתפריט שלוש הנקודות</span></li><li><svg><use href="#i-plus"/></svg><span>בוחרים ״הוספה למסך הבית״</span></li>';
  $("#how").showModal();
};
$("#how-x").onclick = () => $("#how").close();
if (sw && self === top) sw.register("sw.js").catch(() => {});
fetch("songs.json", { cache: "no-cache" }).then(r => r.json()).then(j => { songs = j; draw(); }).catch(() => { $("#week").append(el("div", "empty", "רשימת השירים לא נטענה. בדקו את החיבור לאינטרנט ופתחו שוב.")); });
})();
