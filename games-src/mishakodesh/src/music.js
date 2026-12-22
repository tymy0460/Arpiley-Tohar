/* מוזיקת רקע: כמה מנגינות, החלפה והשתקה מתוך ההגדרות */
(() => {
  const F = ['theme', 1, 2, 3, 4, 5], N = ['משחקודש', 'העולם הפתוח א', 'העולם הפתוח ב', 'העולם הפתוח ג', 'מסע ודרך א', 'מסע ודרך ב'], KEY = 'mk-music2';
  let s = { t: 0, on: true, v: 1 }; try { Object.assign(s, JSON.parse(localStorage.getItem(KEY))); } catch {}
  s.t = N[s.t] ? s.t : 0; s.v = [0, 1, 2].includes(s.v) ? s.v : 1;
  const VOL = [0.14, 0.3, 0.55], VN = ['חלשה', 'רגילה', 'חזקה'], a = new Audio(); a.loop = true; a.preload = 'none';
  let sfx = true, started = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const side = () => { const g = document.getElementById('game'); return !!(g && g.classList.contains('on')); };
  const want = () => started && s.on && sfx && !document.hidden && !side() && !document.body.classList.contains('title');
  const sync = () => {
    const src = 'm/' + F[s.t] + '.mp3'; if (!a.src.endsWith(src) && want()) a.src = src;
    a.volume = VOL[s.v];
    if (want()) { if (a.paused) a.play().catch(() => {}); } else if (!a.paused) a.pause();
  };
  const gesture = () => { started = true; sync(); };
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
      b.onclick = () => { ACT[id](); save(); paint(); started = true; sync(); };
      after.after(b); after = b;
    }
    paint();
  };
  const watch = () => { new MutationObserver(() => { add(); sync(); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); };
  document.body ? watch() : addEventListener('DOMContentLoaded', watch);
  window.mkMusic = { sfx(v) { sfx = !!v; sync(); paint(); }, el: a, state: s };
})();
