/* דיבור בין שחקנים באותו עולם. השמע עובר דרך אותו חדר שבו עוברות התנועות, בלי שרת נוסף, ולא נשמר בשום מקום.
   שולחים רק בזמן שמדברים. כל עדכון נושא גם את שלוש המסגרות הקודמות, כדי שעדכון שאבד לא יקטע את הדיבור. */
(() => {
  "use strict";
  const RATE = 12000, N = 720, KEEP = 4;
  const IX = [-1, -1, -1, -1, 2, 4, 6, 8], ST = [7];
  { const t = "8 9 10 11 12 13 14 16 17 19 21 23 25 28 31 34 37 41 45 50 55 60 66 73 80 88 97 107 118 130 143 157 173 190 209 230 253 279 307 337 371 408 449 494 544 598 658 724 796 876 963 1060 1166 1282 1411 1552 1707 1878 2066 2272 2499 2749 3024 3327 3660 4026 4428 4871 5358 5894 6484 7132 7845 8630 9493 10442 11487 12635 13899 15289 16818 18500 20350 22385 24623 27086 29794 32767"; for (const v of t.split(" ")) ST.push(+v); }
  const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
  const next = (s, n) => { const q = ST[s.i]; let d = q >> 3; if (n & 4) d += q; if (n & 2) d += q >> 1; if (n & 1) d += q >> 2; s.p = lim(s.p + (n & 8 ? -d : d), -32768, 32767); s.i = lim(s.i + IX[n & 7], 0, 88); return s.p; };
  const enc = { p: 0, i: 0 };
  function pack(f) { /* ADPCM: ארבע סיביות לדגימה, ומצב הפתיחה בראש כל מסגרת */
    const b = new Uint8Array(3 + N / 2); const p0 = enc.p & 0xffff; b[0] = p0 & 255; b[1] = p0 >> 8; b[2] = enc.i;
    for (let k = 0; k < N; k++) {
      const v = lim(Math.round(f[k] * 32767), -32768, 32767); let d = v - enc.p, n = 0, q = ST[enc.i]; if (d < 0) { n = 8; d = -d; }
      if (d >= q) { n |= 4; d -= q; } q >>= 1; if (d >= q) { n |= 2; d -= q; } q >>= 1; if (d >= q) n |= 1;
      next(enc, n); b[3 + (k >> 1)] |= k & 1 ? n << 4 : n;
    }
    let s = ""; for (const c of b) s += String.fromCharCode(c); return btoa(s);
  }
  function unpack(t) {
    if (typeof t !== "string" || t.length !== 484) return null;
    let s; try { s = atob(t); } catch { return null; }
    const st = { p: (s.charCodeAt(0) | s.charCodeAt(1) << 8) << 16 >> 16, i: Math.min(88, s.charCodeAt(2)) }, o = new Float32Array(N);
    for (let k = 0; k < N; k++) { const c = s.charCodeAt(3 + (k >> 1)); o[k] = next(st, k & 1 ? c >> 4 : c & 15) / 32768; }
    return o;
  }

  /* ── השמעה ── */
  let out = null; const from = new Map();
  const wake = () => { for (const c of [out, cap]) if (c && c.state === "suspended") c.resume().catch(() => {}); };
  for (const e of ["pointerdown", "keydown", "touchend"]) addEventListener(e, wake, true);
  function hear(id, v) { /* v = [מספר המסגרת האחרונה, ...מסגרות]. מחזיר true אם נשמע משהו חדש */
    if (!Array.isArray(v) || typeof v[0] !== "number" || !isFinite(v[0]) || v.length > KEEP + 1) return false;
    let s = from.get(id); const last = v[0], cnt = v.length - 1;
    if (!s) { from.set(id, s = { q: last - 1, t: 0 }); }
    if (last < s.q) s.q = last - 1;
    let got = false;
    for (let k = 0; k < cnt; k++) {
      const q = last - cnt + 1 + k; if (q <= s.q) continue; s.q = q;
      const f = unpack(v[1 + k]); if (!f) continue; got = true; heard++;
      try {
        if (!out) { const A = window.AudioContext || window.webkitAudioContext; try { out = new A({ sampleRate: RATE }); } catch { out = new A(); } }
        if (out.state !== "running") { out.resume().catch(() => {}); continue; }
        const now = out.currentTime; if (s.t < now + .01) s.t = now + .14; if (s.t > now + .8) continue;
        const b = out.createBuffer(1, N, RATE); b.copyToChannel(f, 0); const n = out.createBufferSource(); n.buffer = b; n.connect(out.destination);
        s.t = Math.round(s.t * RATE) / RATE; n.start(s.t); s.t += N / RATE;
      } catch { /* אין שמע במכשיר */ }
    }
    return got;
  }

  /* ── מיקרופון ── */
  let cap = null, stream = null, busy = false, room = null, seq = 0, ring = [], quiet = 0, floor = .004, hold = 0, talking = false, patch = {}, heard = 0, node = null;
  const subs = new Set(), tell = () => subs.forEach(f => f());
  const send = o => { if (room) room.presence(o).catch(() => {}); };
  function frame(f) {
    if (!stream) return;
    let e = 0; for (const x of f) e += x * x; e = Math.sqrt(e / N);
    const loud = e > Math.max(.006, floor * 2.6);
    floor = loud ? floor * 1.002 : floor * .95 + e * .05; hold = loud ? 8 : hold - 1;
    ring.push(pack(f)); seq++; if (ring.length > KEEP) ring.shift();
    const was = talking; talking = hold > 0;
    if (talking) { quiet = 0; if (!was || seq % 2 === 0) { send({ ...patch, v: [seq, ...ring] }); patch = {}; } }
    else if (++quiet === 6) { send({ ...patch, v: null }); patch = {}; }
    if (was !== talking) tell();
  }
  async function on() {
    if (stream || busy) return ""; busy = true; tell();
    try {
      if (!navigator.mediaDevices?.getUserMedia) return "no";
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      const A = window.AudioContext || window.webkitAudioContext; cap ||= new A(); cap.resume().catch(() => {});
      const src = cap.createMediaStreamSource(s);
      try { await cap.audioWorklet.addModule("mic.js"); node = new AudioWorkletNode(cap, "mk-mic", { numberOfOutputs: 1 }); node.port.onmessage = m => frame(m.data); }
      catch { /* דפדפן בלי תהליכון שמע */
        node = cap.createScriptProcessor(2048, 1, 1); let a = 0, c = 0, q = 0, n = 0, o = new Float32Array(N); const step = RATE / cap.sampleRate;
        node.onaudioprocess = ev => { const x = ev.inputBuffer.getChannelData(0); for (let i = 0; i < x.length; i++) { a += x[i]; c++; q += step; if (q >= 1) { q -= 1; o[n++] = a / c; a = c = 0; if (n === N) { frame(o); n = 0; } } } };
      }
      const mute = cap.createGain(); mute.gain.value = 0; src.connect(node); node.connect(mute); mute.connect(cap.destination);
      stream = s; stream.src = src; for (const t of s.getAudioTracks()) t.onended = off;
      return "";
    } catch (e) { return e && (e.name === "NotFoundError" || e.name === "OverconstrainedError") ? "none" : "no"; }
    finally { busy = false; tell(); }
  }
  function off() { if (!stream) return; const s = stream; stream = null; s.getTracks().forEach(t => { t.onended = null; t.stop(); }); try { s.src.disconnect(); node.disconnect(); } catch { /* כבר מנותק */ } node = null; talking = false; hold = 0; ring = []; send({ ...patch, v: null }); patch = {}; tell(); }
  addEventListener("pagehide", off);
  window.__voice = { on, off, hear, gone: id => from.delete(id), watch: f => subs.add(f), room: r => { room = r; }, get live() { return !!stream; }, get busy() { return busy; }, get talking() { return talking; }, get heard() { return heard; }, get out() { return out && out.state; }, take: w => { patch.w = w; } };
})();
