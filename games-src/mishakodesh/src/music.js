/* מוזיקת רקע: כמה מנגינות, החלפה והשתקה מתוך ההגדרות */
(() => {
  const F = ['theme', 1, 2, 3, 4, 5], N = ['משחקודש', 'העולם הפתוח א', 'העולם הפתוח ב', 'העולם הפתוח ג', 'מסע ודרך א', 'מסע ודרך ב'], KEY = 'mk-music2';
  let s = { t: 0, on: true, v: 1 }; try { Object.assign(s, JSON.parse(localStorage.getItem(KEY))); } catch {}
  s.t = N[s.t] ? s.t : 0; s.v = [0, 1, 2].includes(s.v) ? s.v : 1; if (window.__lp === 2) s.on = false; /* מסך מפוצל: המוזיקה רק מחצי אחד */
  const VOL = [0.06, 0.14, 0.3], VN = ['חלשה', 'בינונית', 'חזקה'], a = new Audio(); a.loop = true; a.preload = 'none';
  let sfx = true, started = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const side = () => { const g = document.getElementById('game'); return !!(g && g.classList.contains('on')); };
  const want = () => started && s.on && sfx && !document.hidden && !side() && !document.body.classList.contains('title');
  /* iPhone and iPad ignore an audio element's volume, so there the music goes through a gain node */
  const fixed = (() => { const t = new Audio(); try { t.volume = 0.5; } catch {} return t.volume !== 0.5; })();
  const AC = window.AudioContext || window.webkitAudioContext, session = navigator.audioSession, md = navigator.mediaDevices;
  let ac = null, gain = null;
  const route = () => {
    if (!fixed || !AC) return;
    if (!ac) try {
      if (session) session.type = 'playback'; /* keeps the music audible with the ringer off, as before */
      ac = new AC(); gain = ac.createGain(); ac.createMediaElementSource(a).connect(gain); gain.connect(ac.destination);
    } catch { ac = null; return; }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  };
  if (fixed && session && md && md.getUserMedia) { const gum = md.getUserMedia.bind(md); md.getUserMedia = c => { if (c && c.audio) session.type = 'play-and-record'; return gum(c); }; }
  const sync = () => {
    const src = 'm/' + F[s.t] + '.mp3'; if (!a.src.endsWith(src) && want()) a.src = src;
    if (gain) gain.gain.value = VOL[s.v]; else a.volume = VOL[s.v];
    if (want()) { if (a.paused) a.play().catch(() => {}); } else if (!a.paused) a.pause();
  };
  const gesture = () => { started = true; route(); sync(); };
  for (const e of ['click', 'keyup', 'touchend']) addEventListener(e, gesture);
  document.addEventListener('visibilitychange', sync);
  const label = () => ({ mk1: ['מוזיקת רקע', s.on ? (sfx ? 'פועלת' : 'הצלילים כבויים') : 'מושתקת'], mk2: ['החלפת מנגינה', N[s.t] + ' · ' + (s.t + 1) + ' מתוך ' + N.length], mk3: ['עוצמת המוזיקה', VN[s.v]] });
  const paint = () => { for (const [id, [h, t]] of Object.entries(label())) { const b = document.getElementById(id); if (!b) continue; b.querySelector('b').textContent = h; const m = b.querySelector('small'); if (m.textContent !== t) m.textContent = t; } };
  const ACT = { mk1: () => { s.on = !s.on; }, mk2: () => { s.t = (s.t + 1) % N.length; s.on = true; }, mk3: () => { s.v = (s.v + 1) % 3; } };
  const add = () => {
    const first = document.getElementById('s1'); if (!first || document.getElementById('mk1')) return;
    let after = first;
    for (const id of Object.keys(ACT)) {
      const b = document.createElement('button'); b.id = id; b.dataset.f = ''; b.innerHTML = '<b></b><small></small>';
      b.onclick = () => { ACT[id](); save(); paint(); started = true; route(); sync(); };
      after.after(b); after = b;
    }
    paint();
  };
  const watch = () => { new MutationObserver(() => { add(); sync(); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); };
  document.body ? watch() : addEventListener('DOMContentLoaded', watch);
  window.mkMusic = { sfx(v) { sfx = !!v; sync(); paint(); }, el: a, state: s, get gain() { return gain && gain.gain.value; } };
})();
