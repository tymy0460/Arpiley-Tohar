/* דו־קרב מילים בתוך העולם של משחקודש: אותו מנוע, אותן דמויות ואותה רחבה. נשען על window.__G */
import { ColorManagement, Mesh, BufferGeometry, InstancedBufferGeometry, BufferAttribute, InstancedBufferAttribute, ShaderMaterial, PlaneGeometry, CylinderGeometry, IcosahedronGeometry, CanvasTexture, Vector3, Color, DoubleSide, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, DynamicDrawUsage, Group } from "three";
ColorManagement.enabled = false;
const WORDS = __WORDS__, NEAR = __NEAR__;
const rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), out3 = t => 1 - (1 - t) ** 3, any = a => a[Math.random() * a.length | 0];
const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const IDS = ["silon", "nadned", "barak", "zinuk", "daon", "tzur"], GLOW = { silon: "#4fb4ff", nadned: "#ff5a40", barak: "#ffd94a", zinuk: "#5cf08a", daon: "#4fe8ea", tzur: "#ffa050" };

/* ── תנוחות (מעלות): רגל [קדימה, הצידה, ברך, כף], יד [קדימה, הצידה, מרפק, פנימה]. l/la = הצד הקרוב למצלמה ── */
const P = o => ({ l: [26, 6, 36, 0], r: [-26, 7, 34, 16], la: [58, 10, 96, 22], ra: [44, 14, 112, 26], lean: 8, twist: 0, side: 0, hx: -2, hy: 0, dy: 0, w: [0, .02, -.22], ...o });
const POSE = {
  idle: P({}), idle2: P({ l: [30, 6, 46, 0], r: [-26, 7, 44, 18], la: [52, 10, 100, 22], ra: [40, 14, 116, 26], lean: 10 }),
  runA: P({ l: [62, 4, 50, 0], r: [-46, 4, 62, 30], la: [-50, 12, 70, 0], ra: [62, 12, 80, 10], lean: 26, w: [0, .1, -.95] }),
  runB: P({ l: [-46, 4, 62, 30], r: [62, 4, 50, 0], la: [62, 12, 80, 10], ra: [-50, 12, 70, 0], lean: 26, w: [0, .1, -.95] }),
  windup: P({ l: [34, 6, 40, 0], r: [-34, 8, 26, 12], la: [70, 8, 96, 20], ra: [-52, 22, 118, 0], lean: 2, twist: -34, w: [.1, 0, -.1] }),
  jab: P({ l: [44, 5, 46, 0], r: [-40, 6, 12, 20], la: [92, 2, 4, 0], ra: [30, 16, 122, 20], lean: 16, twist: -22, w: [0, .1, -.5] }),
  cross: P({ l: [50, 5, 54, 0], r: [-46, 6, 6, 26], la: [20, 18, 126, 20], ra: [94, 2, 3, 0], lean: 20, twist: 30, w: [0, .1, -.6] }),
  crouch: P({ l: [74, 9, 104, 0], r: [24, 10, 104, 24], la: [10, 14, 96, 0], ra: [-34, 16, 70, 0], lean: 28, twist: -24, w: [0, .1, -.1] }),
  upper: P({ l: [46, 5, 70, 20], r: [-16, 5, 24, 34], la: [-24, 18, 60, 0], ra: [168, 6, 10, 0], lean: -6, twist: 26, hx: 14, w: [0, -.2, -.35] }),
  chamber: P({ l: [82, 6, 112, 0], r: [-4, 6, 14, 0], la: [46, 22, 90, 0], ra: [-20, 26, 80, 0], lean: -6, twist: -14 }),
  kick: P({ l: [96, 4, 4, 0], r: [-12, 6, 10, 10], la: [-30, 34, 46, 0], ra: [40, 30, 80, 0], lean: -24, twist: -26, w: [0, .1, -.5] }),
  spin: P({ l: [104, 8, 6, 0], r: [-20, 6, 88, 30], la: [-46, 50, 30, 0], ra: [60, 50, 40, 0], lean: -16, twist: 40, w: [.2, .2, -.7] }),
  power: P({ l: [24, 16, 34, 0], r: [-18, 16, 30, 10], la: [-16, 44, 78, 34], ra: [-16, 44, 78, 34], lean: -8, hx: 12, w: [0, -.35, -.55] }),
  cup: P({ l: [36, 8, 50, 0], r: [-34, 8, 44, 16], la: [-24, 14, 92, 34], ra: [-34, 14, 92, 34], lean: 14, twist: -30, w: [0, 0, -.3] }),
  blast: P({ l: [48, 6, 56, 0], r: [-46, 6, 4, 26], la: [92, 4, 6, 12], ra: [90, 4, 6, 12], lean: 18, w: [0, .1, -.9] }),
  fly: P({ l: [4, 3, 8, 38], r: [-8, 3, 14, 38], la: [-20, 14, 10, 0], ra: [172, 5, 6, 0], lean: 0, hx: -30, w: [0, .05, -.3] }),
  sky: P({ l: [52, 5, 84, 20], r: [-20, 5, 60, 30], la: [150, 18, 40, 0], ra: [158, 18, 40, 0], lean: -16, hx: 16, w: [0, -.4, -.3] }),
  slam: P({ l: [82, 10, 110, 0], r: [16, 12, 100, 26], la: [52, 22, 8, 0], ra: [66, 6, 4, 0], lean: 44, hx: -22, w: [0, .5, -.2] }),
  stomp: P({ l: [86, 8, 100, 0], r: [-6, 8, 18, 0], la: [120, 40, 60, 0], ra: [120, 40, 60, 0], lean: -4, w: [0, 0, -.3] }),
  swing: P({ l: [78, 5, 20, 20], r: [58, 6, 44, 20], la: [172, 5, 6, 0], ra: [166, 7, 12, 0], lean: -26, w: [0, .1, -.9] }),
  glide: P({ l: [-6, 5, 12, 36], r: [-14, 5, 22, 36], la: [40, 88, 10, 0], ra: [40, 88, 10, 0], lean: 34, hx: -26, w: [0, .1, -.8] }),
  hit: P({ l: [20, 6, 26, 0], r: [-34, 8, 40, 20], la: [-10, 34, 60, 0], ra: [6, 34, 50, 0], lean: -24, hx: 22, w: [0, 0, .25] }),
  air: P({ l: [60, 10, 50, 20], r: [38, 12, 66, 20], la: [120, 34, 24, 0], ra: [104, 40, 30, 0], lean: -14, hx: 20, w: [0, .2, .5] }),
  sit: P({ l: [80, 18, 74, 0], r: [72, 22, 66, 0], la: [-34, 26, 14, 0], ra: [-30, 26, 14, 0], lean: -10, hx: -20, w: [0, .1, -.12] }),
  win: P({ l: [8, 9, 6, 0], r: [-8, 9, 6, 0], la: [-14, 40, 92, 40], ra: [170, 8, 6, 0], lean: -5, hx: 14, w: [.06, -.1, -.55] }),
};
const KA = ["l", "r", "la", "ra", "w"], KN = ["lean", "twist", "side", "hx", "hy", "dy"];
const pmix = (a, b, t) => { const o = {}; for (const k of KA) o[k] = a[k].map((x, i) => mix(x, b[k][i], t)); for (const k of KN) o[k] = mix(a[k], b[k], t); return o; };
const mirror = p => ({ l: p.r, r: p.l, la: p.ra, ra: p.la, lean: p.lean, twist: -p.twist, side: -p.side, hx: p.hx, hy: -p.hy, dy: p.dy, w: [-p.w[0], p.w[1], p.w[2]] });
/* הרגל הנמוכה נוגעת ברצפה */
const TH = .46, SN = .45, FT = .09, D2 = Math.PI / 180;
const ground = p => { const h = q => TH * Math.cos((q[0] - 0) * D2) + SN * Math.cos((q[0] - q[2]) * D2) + FT; return Math.max(h(p.l), h(p.r)) - (TH + SN + FT); };

let G, sc, fx, on = false, F = [], base, t = 0, stop = 0, slow = 0, slowK = .3, shake = 0, night = 0, nightTo = 0, sv = 0, svTo = 0, flash = 0, flashC = "#ffffff", cine = null, camK = null, saved = null, solid = null, rock = null, orb = null, dizzy = null;
let state = "menu", mode = 1, level = 1, sel = [0, 1], round = 1, Q = null, qWait = 0, overT = 0, used = [];
const camP = new Vector3(), camL = new Vector3(), A3 = new Vector3(), B3 = new Vector3();

/* ── אפקטים: מערכת אחת של קטעים זוהרים, טבעות, אותיות וכוכבי פגיעה ── */
const MAX = 900;
function makeFx() {
  const g = new InstancedBufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = (n, s) => { const a = new InstancedBufferAttribute(new Float32Array(MAX * s), s); a.setUsage(DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const a = at("iA", 3), b = at("iB", 3), c = at("iC", 4), w = at("iW", 3);
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec3 iA,iB,iW;attribute vec4 iC;varying vec2 q;varying vec4 c;varying vec3 s;void main(){vec4 a=modelViewMatrix*vec4(iA,1.),b=modelViewMatrix*vec4(iB,1.);vec2 d=b.xy-a.xy;float l=length(d);d=l>1e-4?d/l:vec2(cos(iW.z),sin(iW.z));vec2 n=vec2(-d.y,d.x);vec4 p=position.x<0.?a:b;p.xy+=d*position.x*iW.x+n*position.y*iW.x;q=vec2(position.x*(iW.x+l*.5)/iW.x,position.y);s=vec3(iW.y,l*.5/iW.x,0.);c=iC;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 q;varying vec4 c;varying vec3 s;void main(){float d=length(vec2(max(0.,abs(q.x)-s.y),q.y)),a=0.,ad=1.;vec3 k=c.rgb;
if(s.x<.5){a=pow(max(0.,1.-d),2.2);k=mix(k,vec3(1.),smoothstep(.6,1.,1.-d)*.8)*1.25;ad=.55;}
else if(s.x<1.5){float w=mix(1.,.15,smoothstep(-s.y,s.y,-q.x));a=smoothstep(w,w*.6,abs(q.y))*step(abs(q.x),s.y+1.);k=mix(k*1.1,vec3(1.3),smoothstep(w*.35,w*.1,abs(q.y)));ad=.25;}
else if(s.x<2.5){float r=length(q),e=atan(q.y,q.x);float w=mix(.34,.95,pow(abs(cos(e*2.)),6.));a=step(r,w);k=r>w*.72?vec3(.2,.1,.24):k;ad=0.;}
else if(s.x<3.5){float r=length(q);a=smoothstep(1.,.92,r);k=mix(k*.8,k,step(q.y,.15-q.x*.3));ad=0.;}
a*=c.a;gl_FragColor=vec4(k*a,a*(1.-ad));}` });
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; g.instanceCount = 0;
  const w_ = w, L = [], rings = [], group = new Group(); group.add(mesh);
  for (let i = 0; i < 6; i++) { const r = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { c: { value: new Color() }, k: { value: 1 } }, vertexShader: "varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 q;uniform vec3 c;uniform float k;void main(){float r=length(q),w=.015+.15*(1.-k),e=atan(q.y,q.x);float o=.97+.02*sin(e*7.),a=step(r,o)*step(o-w,r);if(a<.5)discard;vec3 h=abs(r-(o-w*.5))>w*.32?c:vec3(1.4);gl_FragColor=vec4(h*1.15,(1.-k)*1.2);}" })); r.visible = false; r.renderOrder = 4; group.add(r); rings.push({ m: r, t: 9, d: 1 }); }
  return { group, L, rings, a, b, c, w, g,
    add(o) { if (L.length < MAX) L.push({ v: new Vector3(), g: 0, dr: 0, st: 0, sh: 0, w: .1, l: .4, m: o.l || .4, a: 1, rot: 0, ...o }); },
    ring(p, c, s, flat, d = .5) { const r = rings.reduce((x, y) => x.t / x.d > y.t / y.d ? x : y); r.t = 0; r.d = d; r.s = s; r.flat = flat; r.m.position.copy(p); r.m.material.uniforms.c.value.set(c); },
    up(dt, cam) { let n = 0; for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.l -= dt; if (p.l <= 0) { L.splice(i, 1); continue; } p.v.y -= p.g * dt; if (p.dr) p.v.multiplyScalar(Math.exp(-p.dr * dt)); p.p.addScaledVector(p.v, dt); if (p.g && p.p.y < base.y + .03) { p.p.y = base.y + .03; p.v.y *= -.3; p.v.x *= .6; p.v.z *= .6; } }
      for (const p of L) { const k = p.l / p.m, w = p.w * (p.gr ? mix(1 + p.gr, 1, k) : p.kp ? 1 : k); a.setXYZ(n, p.p.x, p.p.y, p.p.z); if (p.q) b.setXYZ(n, p.q.x, p.q.y, p.q.z); else b.setXYZ(n, p.p.x + p.v.x * p.st, p.p.y + p.v.y * p.st, p.p.z + p.v.z * p.st); c.setXYZW(n, p.c.r, p.c.g, p.c.b, p.a * Math.min(1, k * 2.5)); w_.setXYZ(n, w, p.sh, p.rot + (p.rs || 0) * t); n++; }
      g.instanceCount = n; a.needsUpdate = b.needsUpdate = c.needsUpdate = w_.needsUpdate = true;
      for (const r of rings) { r.t += dt; const k = r.t / r.d; r.m.visible = k < 1; if (k < 1) { r.m.material.uniforms.k.value = k; r.m.scale.setScalar(.2 + r.s * out3(k)); if (r.flat) r.m.rotation.set(-Math.PI / 2, 0, 0); else r.m.quaternion.copy(cam.quaternion); } } } };
}
const col = {}; const C = h => col[h] || (col[h] = new Color(h));
const V = (x, y, z) => new Vector3(x, y, z);
function burst(p, c, n, pow, o = {}) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), b = rnd(-1, 1), s = rnd(.35, 1) * pow, r = Math.sqrt(1 - b * b); fx.add({ p: p.clone(), v: V(Math.cos(a) * r * s, b * s + pow * .15, Math.sin(a) * r * s * .7), c: C(c), w: rnd(.025, .06), l: rnd(.2, .5), st: .05, sh: 1, dr: 3, g: 5, ...o }); } }
function dust(p, n, s) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28); fx.add({ p: p.clone().add(V(Math.cos(a) * .2, .08, Math.sin(a) * .2)), v: V(Math.cos(a) * rnd(1, 3) * s, rnd(.2, 1) * s, Math.sin(a) * rnd(1, 3) * s), c: C(Math.random() < .5 ? "#ffe9bd" : "#eacb96"), w: rnd(.1, .22) * s, l: rnd(.35, .7), sh: 3, dr: 4 }); } }

/* כוכב פגיעה מצויר ואותיות: תמונות קטנות מקנבס */
const canv = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); const x = new CanvasTexture(c); return x; };
const pic = (map, o = {}) => { const m = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { map: { value: map }, op: { value: 1 } }, vertexShader: "varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 q;uniform sampler2D map;uniform float op;void main(){vec4 c=texture2D(map,q);if(c.a<.02)discard;gl_FragColor=vec4(c.rgb*1.06,c.a*op);}", ...o }); return m; };
const boom = []; let boomT = null;
function impact(p, c, s) {
  boomT ||= {}; const k = c; boomT[k] ||= canv(256, 256, g => { const star = (r1, r2, f) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? r2 : r1 * (.78 + .22 * Math.sin(i * 5.1)), a = i / 24 * 6.283; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill(); }; star(126, 66, "#33193f"); star(114, 58, c); star(84, 44, "#ffe27a"); star(56, 30, "#ffffff"); });
  const m = new Mesh(new PlaneGeometry(1, 1), pic(boomT[k], { depthTest: false })); m.position.copy(p); m.renderOrder = 6; fx.group.add(m); boom.push({ m, t: 0, d: .2, s, r: rnd(0, 6) });
}
let lets = [];
function letters(word, a) { clearLets(); [...word.replace(/[^א-ת]/g, "")].forEach((ch, i, l) => { const tx = canv(128, 128, g => { g.font = '400 100px "Suez One",serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 18; g.strokeStyle = "#2a1236"; g.strokeText(ch, 64, 66); g.fillStyle = "#ffe27a"; g.fillText(ch, 64, 66); }); const m = new Mesh(new PlaneGeometry(.62, .62), pic(tx)); m.renderOrder = 7; m.scale.setScalar(.001); fx.group.add(m); lets.push({ m, i, n: l.length, v: V(0, 0, 0), a }); }); }
function clearLets() { for (const l of lets) { fx.group.remove(l.m); l.m.material.uniforms.map.value.dispose(); l.m.material.dispose(); l.m.geometry.dispose(); } lets = []; }

/* אבן אמיתית של המשחק: אותו חומר שממנו בנויים הבתים, עם קו דיו וצל */
function makeSolid(geo, hex) { if (!solid) return null; const g0 = geo.index ? geo.toNonIndexed() : geo; g0.computeVertexNormals(); const n = g0.attributes.position.count, cc = new Float32Array(n * 3), id = new Float32Array(n * 4), c = new Color(hex); for (let i = 0; i < n; i++) { const k = .92 + .1 * ((i / 3 | 0) % 3) / 2; cc.set([c.r * k, c.g * k, c.b * k], i * 3); id.set([.37, 0, 0, 0], i * 4); } g0.setAttribute("color", new BufferAttribute(cc, 3)); g0.setAttribute("aid", new BufferAttribute(id, 4)); const m = new Mesh(g0, solid); m.castShadow = m.receiveShadow = true; return m; }

/* ── צליל ── */
let ac = null, mute = false;
const AC = () => { try { ac ||= new AudioContext(); if (ac.state !== "running") ac.resume(); } catch { /* אין שמע */ } return ac; };
function tone(f, to, d, type, v, at = 0) { const c = AC(); if (!c || mute) return; const o = c.createOscillator(), g = c.createGain(), s = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), s + d); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(c.destination); o.start(s); o.stop(s + d); }
function hiss(d, v, f1, f2) { const c = AC(); if (!c || mute) return; const n = c.sampleRate * d | 0, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 1.5; const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = "bandpass"; q.Q.value = .8; q.frequency.setValueAtTime(f1, c.currentTime); q.frequency.exponentialRampToValueAtTime(f2, c.currentTime + d); g.gain.value = v; s.connect(q).connect(g).connect(c.destination); s.start(); }
const S = { hit: p => { tone(170, 40, .18, "triangle", .35); hiss(.14, .5 + p * .3, 1800, 300); }, whoosh: () => hiss(.28, .3, 500, 2400), big: () => { tone(120, 28, .8, "sine", .7); hiss(.7, .9, 900, 80); }, charge: () => { tone(90, 700, 1, "sawtooth", .06); tone(180, 1400, 1, "triangle", .08); }, ok: () => { tone(660, 660, .09, "triangle", .14); tone(990, 990, .14, "triangle", .14, .07); }, no: () => tone(150, 80, .25, "square", .07), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .3, "triangle", .14, i * .12)) };

/* ── לוחמים ── */
const mkF = (i, side) => ({ id: IDS[i], h: G.HEROES.find(h => h.id === IDS[i]), c: GLOW[IDS[i]], side, dir: side ? -1 : 1, home: side ? 1.45 : -1.45, x: side ? 1.45 : -1.45, y: 0, z: 0, tilt: 0, vx: 0, hp: 100, wins: 0, streak: 0, lock: 0, pick: -1, pose: POSE.idle, seq: null, anim: "idle", turn: 0 });
const at = (f, h = 1.1) => V(base.x + f.x, base.y + f.y + h, base.z + f.z);
function play(f, steps, anim, done) { f.seq = { s: steps, i: 0, t: 0, p0: f.pose, x0: f.x, y0: f.y, k0: f.tilt, done }; f.anim = anim; }
function runSeq(f, dt) { const q = f.seq; if (!q) return; const s = q.s[q.i]; q.t += dt; const k = cl(q.t / s.d), x0 = f.x, y0 = f.y;
  f.pose = s.run ? pmix(POSE.runA, POSE.runB, (Math.sin(t * 24) + 1) / 2) : pmix(q.p0, POSE[s.p], out3(cl(q.t / Math.min(s.b || .16, s.d))));
  if (s.x != null) f.x = mix(q.x0, cl(typeof s.x === "function" ? s.x() : s.x, -5, 5), s.e === "out" ? out3(k) : s.e === "in" ? k * k : ease(k));
  if (s.y != null) f.y = s.arc ? mix(q.y0, s.y, k) + s.arc * 4 * k * (1 - k) : mix(q.y0, s.y, ease(k));
  if (s.k != null) f.tilt = mix(q.k0, s.k, ease(k));
  f.vx = (f.x - x0) / Math.max(dt, .004); f.vy = (f.y - y0) / Math.max(dt, .004);
  if (s.ev && !s.z && k >= (s.at ?? .5)) { s.z = 1; s.ev(); if (f.seq !== q) return; }
  if (k >= 1) { q.i++; q.t = 0; q.p0 = f.pose; q.x0 = f.x; q.y0 = f.y; q.k0 = f.tilt; if (q.i >= q.s.length) { f.seq = null; if (f.anim !== "ko" && f.anim !== "win") f.anim = "idle"; q.done && q.done(); } } }
function strike(a, b, d, pow, h = 1.25) { /* פגיעה: עצירה קצרה, כוכב, ניצוצות, רעידה */
  const p = at(b, h).add(V(-a.dir * .22, 0, .3)); b.hp = Math.max(0, b.hp - d); impact(p, a.c, .8 + pow * .9); burst(p, a.c, 14 + pow * 22 | 0, 5 + pow * 6); burst(p, "#fff3b0", 6 + pow * 8 | 0, 4 + pow * 4); stop = .05 + pow * .06; shake = Math.max(shake, .05 + pow * .13); S.hit(pow); if (pow > .6) fx.ring(p, a.c, 1.1 + pow, false, .35); }
const reel = b => play(b, [{ p: "hit", d: .12, x: b.x - b.dir * .16, e: "out", b: .05 }, { p: "idle", d: .3 }], "hit");
function launch(b, far, high, end) { play(b, [{ p: "air", d: .55, b: .08, x: b.x - b.dir * far, y: 0, arc: high, k: -1.15 }, { p: "sit", d: .22, b: .1, x: b.x - b.dir * (far + .25), k: 0, at: .1, ev: () => { dust(at(b, 0), 16, 1.1); shake = Math.max(shake, .1); S.hit(.3); } }, ...(end ? [{ p: "sit", d: 60 }] : [{ p: "sit", d: .5 }, { p: "crouch", d: .22 }, { p: "idle", d: .25, x: b.home }])], end ? "ko" : "hit"); }
const near = (a, b, g) => () => b.x - a.dir * g;
const hold = f => f.streak;
function attack(a, b) {
  const D = 13 + Math.min(3, a.streak) * 2, last = b.hp - D * 1.75 <= 0 && a.wins === 1;
  if (last || a.streak >= 3) return finisher(a, b, last);
  const fin = pow => { strike(a, b, D, pow); if (b.hp <= 0) ko(a, b); else launch(b, 1.1, .9); }, back = [{ p: "runB", run: 0, d: .3, x: a.home, y: 0, e: "out" }, { p: "idle", d: .15 }], small = h => () => { strike(a, b, D * .37, .15, h); reel(b); };
  const M = [
    [{ p: "runA", run: 1, d: .2, x: near(a, b, .95) }, { p: "windup", d: .07 }, { p: "jab", d: .1, b: .06, ev: small(1.4) }, { p: "windup", d: .08 }, { p: "cross", d: .12, b: .06, x: near(a, b, .8), ev: small(1.35) }, { p: "crouch", d: .14 }, { p: "upper", d: .34, b: .08, at: .2, x: near(a, b, .6), y: 0, arc: .8, ev: () => fin(.7) }],
    [{ p: "runA", run: 1, d: .2, x: near(a, b, 1.1) }, { p: "chamber", d: .09 }, { p: "kick", d: .13, b: .06, ev: small(1.2) }, { p: "chamber", d: .1 }, { p: "kick", d: .12, b: .06, x: near(a, b, .95), ev: small(1.45) }, { p: "crouch", d: .12 }, { p: "spin", d: .36, b: .1, at: .3, x: near(a, b, .8), y: 0, arc: .9, ev: () => fin(.75) }],
    [{ p: "cup", d: .42, at: 0, ev: () => { S.charge(); orb = { f: a, t: 0, p: null }; } }, { p: "blast", d: .14, b: .07, at: .4, ev: () => { S.whoosh(); if (orb) { orb.p = at(a, 1.3).add(V(a.dir * .8, 0, 0)); orb.go = () => { fin(.85); fx.ring(at(b), a.c, 2.4, false, .5); }; orb.b = b; } } }, { p: "blast", d: .4 }],
  ];
  const n = Math.random() * 3 | 0; play(a, [...M[n], ...back], "attack", () => { if (state === "fight" && b.hp > 0) qWait = Math.max(qWait, .35); });
}
function ko(a, b) { Q = null; slow = .9; slowK = .3; launch(b, 1.9, 1.5, true); overT = .001; S.big(); fx.ring(at(b, .1), a.c, 3, true, .7); }

/* ── מכת על / מכת סיום ── */
function cam(p, l, d, fov = 36) { camK = { p0: camP.clone(), l0: camL.clone(), p, l, d: d || .001, t: 0, fov }; }
const rel = (x, y, z) => V(base.x + x, base.y + y, base.z + z);
function finisher(a, b, last) {
  a.streak = 0; const word = Q.w.a, E = [], ev = (s, f) => E.push([s, f]), d = a.dir; let end = 3.9, hitT = 2.15;
  const boomHit = () => { const p = at(b, 1.1); b.hp = last ? 0 : Math.max(b.hp > 6 ? 6 : 1, b.hp - 34); if (last) b.hp = 0; stop = .2; shake = .5; flash = 1; flashC = a.c; svTo = 0; sv = 1; S.big(); S.hit(1); impact(p.clone().add(V(0, 0, .4)), a.c, 3.4); fx.ring(p, a.c, 4.4, false, .8); fx.ring(at(b, .06).setY(base.y + .06), "#fff0b0", 5.5, true, .9); burst(p, a.c, 90, 13, { l: .8, m: .8, w: .07 }); burst(p, "#fff3b0", 50, 9, { l: .7, m: .7 }); dust(at(b, 0).setY(base.y), 26, 1.7);
    for (const l of lets) { l.fly = 1; l.m.position.copy(p); const g = l.i / l.n * 6.28; l.v.set(Math.cos(g) * 4.2, 2.2 + Math.sin(g) * 3, 2.2); l.t = 0; } slow = 1.1; slowK = .22; };
  const fallen = (far = 2.3, high = 3) => { b.y = Math.max(0, b.y); play(b, [{ p: "air", d: .95, b: .08, x: b.x - b.dir * far, y: 0, arc: high, k: -5.1 }, { p: "sit", d: .25, b: .1, k: -6.283, at: 0, ev: () => { b.tilt = 0; b.seq.k0 = 0; b.seq.s[b.seq.i].k = 0; dust(at(b, 0), 30, 1.6); fx.ring(at(b, .06), "#ffe9bd", 2.6, true, .6); shake = .3; S.big(); } }, ...(last ? [{ p: "sit", d: 60 }] : [{ p: "sit", d: .7 }, { p: "crouch", d: .25 }, { p: "idle", d: .3, x: b.home }])], last ? "ko" : "hit"); };
  /* פתיחה: המצלמה על הגיבור, הלילה יורד, אותיות המילה מקיפות אותו */
  ev(0, () => { nightTo = .92; svTo = .35; say(last ? "מכת סיום!" : "מכת על!", a.c, 1.15, 1); S.charge(); letters(word, a); play(a, [{ p: "crouch", d: .16, x: a.home }, { p: "power", d: 60, b: .3 }], "cine"); play(b, [{ p: "idle", d: 60, x: b.home }], "hit"); cam(rel(a.home + d * 2.2, .8, 2.15), rel(a.home + d * .1, 1.36, 0), .38, 40); });
  ev(.95, () => { for (const l of lets) l.pull = 1; });
  ev(1.2, () => { flash = .6; flashC = "#ffffff"; fx.ring(at(a, 1.1), a.c, 2.6, false, .45); burst(at(a, 1.1), a.c, 40, 8); shake = .16; S.whoosh(); svTo = .6; });
  const wide = (y = 1.5, z = 8.6, x = 0) => cam(rel(x, y, z), rel(x * .8, y + .15, 0), .3, 40);
  if (a.id === "silon") { /* ממריא ונוחת כמו כוכב נופל */
    ev(1.22, () => { wide(4, 12.5); play(a, [{ p: "fly", d: .42, y: 7.5, x: a.home + d * .4, k: 0, e: "out" }, { p: "fly", d: .12, k: 2.25 }, { p: "fly", d: .34, b: .05, y: .5, x: near(a, b, .35), k: 2.25 }, { p: "slam", d: .3, y: 0, k: 0 }, { p: "idle", d: .5, x: a.home + d * .5 }], "cine"); a.trail = 1; });
  } else if (a.id === "nadned") { /* חבל אור מהשמיים, תנופה ובעיטה */
    ev(1.22, () => { wide(2.4, 9.6); const p = rel((a.home + b.home) / 2, 7.2, 0); play(a, [{ p: "sky", d: .2, y: 2.2, x: a.home - d * 1.1 }, { p: "swing", d: .16, y: 2.6, x: a.home - d * 1.5, k: .35 }, { p: "swing", d: .52, y: 1, arc: -1.3, x: near(a, b, .5), k: -.7, e: "in" }, { p: "spin", d: .5, y: 0, arc: 1.6, k: 0, x: b.home - d * .3 }, { p: "idle", d: .4, x: a.home + d * .5 }], "cine"); a.rope = p; a.trail = 1; });
    ev(2.2, () => { a.rope = null; });
  } else if (a.id === "barak") { /* מכות מהירות מכל צד */
    ev(1.22, () => { wide(1.5, 7.8, b.home * .55); a.trail = 2; const s = []; let g = -1; for (let i = 0; i < 5; i++) { const k = g; s.push({ p: i % 2 ? "cross" : "kick", d: .13, b: .04, x: b.home + k * -d * 1.5 * -1, ev: () => { const w = at(b, rnd(.8, 1.6)); impact(w.clone().add(V(rnd(-.2, .2), 0, .3)), a.c, 1.1); burst(w, a.c, 16, 7); stop = .02; shake = .12; S.hit(.3); b.pose = POSE.hit; a.turn = a.turn ? 0 : 1; } }); g = -g; } s.push({ p: "crouch", d: .12, x: near(a, b, .8) , ev: () => { a.turn = 0; } }, { p: "upper", d: .5, b: .06, y: 0, arc: 1.6, x: near(a, b, .5) }, { p: "idle", d: .4, x: a.home + d * .5 }); play(a, s, "cine"); });
    hitT = 2.12;
  } else if (a.id === "zinuk") { /* קפיצת ענק ונחיתה שמרעידה את הרחבה */
    ev(1.22, () => { wide(3.8, 12); play(a, [{ p: "crouch", d: .1 }, { p: "sky", d: .48, y: 7, x: near(a, b, .7), e: "out" }, { p: "sky", d: .1 }, { p: "slam", d: .22, b: .08, y: 0 }, { p: "slam", d: .5 }, { p: "idle", d: .4, x: a.home + d * .5 }], "cine"); a.trail = 1; });
    hitT = 2.1;
  } else if (a.id === "daon") { /* מערבולת רוח מרימה את היריב, ודאייה לתוכה */
    ev(1.22, () => { wide(2.4, 9.6); b.wind = 1; play(b, [{ p: "air", d: .8, y: 2.4, x: b.home, k: 0 }, { p: "air", d: 9 }], "hit"); play(a, [{ p: "sky", d: .38, y: 4.4, x: a.home - d * .6 }, { p: "glide", d: .14, k: .5 }, { p: "glide", d: .42, y: 2.2, x: near(a, b, .6), k: .7, e: "in" }, { p: "kick", d: .4, y: 0, k: 0, b: .06 }, { p: "idle", d: .4, x: a.home + d * .5 }], "cine"); a.trail = 1; });
    hitT = 2.16;
  } else { /* צור: רקיעה, ועמוד סלע פורץ מהאדמה */
    ev(1.22, () => { wide(2.4, 9.6); play(a, [{ p: "stomp", d: .34, y: 0, arc: .5 }, { p: "slam", d: 1.1, b: .07, at: .05, ev: () => { shake = .3; S.big(); dust(at(a, 0), 18, 1.2); fx.ring(at(a, .06), "#ffd08a", 2, true, .5); } }, { p: "idle", d: .4 }], "cine"); });
    ev(1.75, () => { for (let i = 0; i < 6; i++) setTimeout(() => on && dust(rel(mix(a.home, b.home, (i + 1) / 7), 0, 0), 6, .8), i * 45); });
    ev(2.08, () => { if (rock) { rock.position.copy(rel(b.home, -3.2, 0)); rock.visible = true; rock.k = 0; } }); hitT = 2.12;
  }
  ev(hitT, () => { boomHit(); b.wind = 0; fallen(a.id === "tzur" ? 1.7 : 2.4, a.id === "tzur" ? 4 : 2.6); cam(rel(b.home + b.dir * 1.3, 1.2, 7.6), rel(b.home - b.dir * .1, 2, 0), .5, 44); });
  ev(hitT + .75, () => { a.trail = 0; svTo = 0; });
  ev(hitT + 1.35, () => { nightTo = last ? .55 : 0; if (rock) rock.k = 2; });
  if (last) ev(hitT + 1.9, () => { overT = .001; b.anim = "ko"; }); end = hitT + (last ? 1.95 : 2.1);
  ev(end, () => { clearLets(); if (!last) { camK = null; qWait = .5; } cine = null; root.classList.remove('cn'); });
  cine = { t: 0, E, i: 0 }; root.classList.add('cn'); if (Q) Q.done = 1; $("#dq").classList.remove("on");
}

/* ── שאלות ── */
function newQ() { const L = WORDS.filter(w => w.l <= Math.min(3, round) && !used.includes(w.a)); if (!L.length) used = []; const w = any(L.length ? L : WORDS); used.push(w.a); if (used.length > 60) used.shift(); const bad = new Set([w.a]); NEAR.forEach(s => s.includes(w.a) && s.forEach(x => bad.add(x))); const o = [w.h]; for (const x of sh(WORDS.filter(x => x.g === w.g && !bad.has(x.a)))) { if (!o.includes(x.h)) o.push(x.h); if (o.length === 3) break; }
  const opts = sh(o); Q = { w, opts, right: opts.indexOf(w.h), t: 9, done: 0, cpu: mode === 1 ? { t: rnd(...[[3.6, 5.6], [2.3, 4], [1.3, 2.6]][level]), ok: Math.random() < [.62, .78, .92][level] } : null }; for (const f of F) { f.lock = 0; f.pick = -1; }
  $("#dw").textContent = "״" + w.a + "״"; $("#da").innerHTML = opts.map((x, i) => `<button data-n="${i}" type="button"><b>${x}</b>${COARSE ? "" : `<i class="k0">${"ASD"[i]}</i>${mode === 2 ? `<i class="k1">${"JKL"[i]}</i>` : ""}`}</button>`).join(""); $("#dq").classList.add("on"); tone(520, 700, .08, "triangle", .08); }
function answer(s, i) { if (state !== "fight" || !Q || Q.done || cine) return; const a = F[s], b = F[1 - s]; if (a.lock) return; a.pick = i; const B = $("#da").children[i];
  if (i === Q.right) { Q.done = 1; a.streak++; b.streak = 0; B.classList.add("ok"); S.ok(); tag(); const q = Q; setTimeout(() => { if (Q === q) $("#dq").classList.remove("on"); }, 750); attack(a, b); }
  else { a.lock = 1; a.streak = 0; tag(); B.classList.add("no"); S.no(); play(a, [{ p: "hit", d: .3 }, { p: "idle", d: .2 }], "hit"); if (F[0].lock && F[1].lock) reveal(); } }
function reveal() { Q.done = 1; $("#da").children[Q.right].classList.add("ok"); qWait = 1.7; const q = Q; setTimeout(() => { if (Q === q) $("#dq").classList.remove("on"); }, 1500); }
function tag() { F.forEach((f, i) => { $("#ds" + i).textContent = f.streak > 1 ? "רצף " + f.streak : ""; }); }

/* ── מהלך הקרב ── */
function startMatch() { F = [mkF(sel[0], 0), mkF(sel[1], 1)]; round = 1; state = "fight"; ui(); startRound(); }
function startRound() { root.classList.remove('cn'); for (const f of F) Object.assign(f, { hp: 100, x: f.home, y: 0, tilt: 0, seq: null, anim: "idle", pose: POSE.idle, streak: 0, trail: 0, turn: 0, wind: 0 }); Q = null; cine = null; camK = null; nightTo = 0; svTo = 0; overT = 0; orb = null; clearLets(); if (rock) rock.visible = false; $("#dq").classList.remove("on"); tag(); say(F[0].wins + F[1].wins === 2 ? "סיבוב מכריע" : "סיבוב " + "אבג"[round - 1] + "׳", "#ffd76a", 1.3); qWait = 1.7; tone(196, 392, .4, "triangle", .12); }
let sayT = 0; function say(s, c, d, big) { const e = $("#dn3"); e.textContent = s; e.style.setProperty("--c", c); e.className = ""; void e.offsetWidth; e.className = "on" + (big ? " big" : ""); sayT = d; }

function update(dt) {
  const real = dt; t += dt; shake *= Math.exp(-7 * dt); flash = Math.max(0, flash - dt * 4); night += (nightTo - night) * Math.min(1, dt * 5); sv += (svTo - sv) * Math.min(1, dt * 4); if (sayT > 0 && (sayT -= dt) <= 0) $("#dn3").className = "";
  if (stop > 0) { stop -= dt; dt *= .02; } else if (slow > 0) { slow -= dt; dt *= slowK; }
  for (const f of F) { runSeq(f, dt); if (!f.seq && f.anim === "idle") { f.pose = pmix(f.pose, pmix(POSE.idle, POSE.idle2, (Math.sin(t * 4 + f.side * 2) + 1) / 2), Math.min(1, dt * 14)); if (f.lock && Q && !Q.done) f.pose = pmix(f.pose, POSE.hit, .3); f.x = mix(f.x, f.home, Math.min(1, dt * 6)); f.y = mix(f.y, 0, Math.min(1, dt * 12)); f.tilt = mix(f.tilt, 0, Math.min(1, dt * 12)); f.vx = 0; }
    if (f.trail && dt > .003) for (let i = 0; i < (f.trail > 1 ? 5 : 3); i++) fx.add({ p: at(f, rnd(.3, 1.7)).add(V(rnd(-.15, .15), 0, rnd(-.2, .2))), v: V(-cl(f.vx || 0, -9, 9) * rnd(.2, .5) - .01, -cl(f.vy || 0, -14, 14) * rnd(.2, .5) + rnd(-.3, .3), 0), c: C(f.c), w: rnd(.08, .2), l: rnd(.2, .45), st: f.trail > 1 ? .4 : .12, sh: f.trail > 1 ? 1 : 0 });
    if (f.wind) for (let i = 0; i < 5; i++) { const g = rnd(0, 6.28), h = rnd(0, 3.6), r = .5 + h * .28; fx.add({ p: rel(f.x + Math.cos(g) * r, h, Math.sin(g) * r), v: V(-Math.sin(g) * 7, 1.6, Math.cos(g) * 7), c: C(i ? "#d8ffff" : "#4fe8ea"), w: .05, l: .28, st: .09, sh: 1 }); }
    if (f.rope) { const h = at(f, 1.95); fx.add({ p: h, q: f.rope, c: C("#ff7a50"), w: .06, l: .02, m: .02, kp: 1, sh: 1 }); fx.add({ p: h.clone(), q: f.rope, c: C("#ffb090"), w: .22, l: .02, m: .02, kp: 1, sh: 0 }); } }
  /* הילה וכדור אור */
  if (cine) { const a = F.find(f => f.anim === "cine"); if (a && cine.t < 1.25) for (let i = 0; i < 4; i++) { const g = rnd(0, 6.28), r = rnd(.35, .7); fx.add({ p: at(a, rnd(0, .4)).add(V(Math.cos(g) * r, 0, Math.sin(g) * r)), v: V(0, rnd(2.5, 5), 0), c: C(i ? a.c : "#fff3b0"), w: rnd(.03, .07), l: rnd(.25, .5), st: .08, sh: i ? 0 : 1 }); }
    cine.t += dt; while (cine && cine.i < cine.E.length && cine.E[cine.i][0] <= cine.t) { const e = cine.E[cine.i++]; e[1](); } }
  if (orb) { orb.t += dt; const f = orb.f; if (!orb.p) { const p = at(f, 1.05).add(V(-f.dir * .25, 0, .28)); fx.add({ p, c: C(f.c), w: .2 + orb.t * .7, l: .03, m: .03, kp: 1 }); const g = rnd(0, 6.28); fx.add({ p: p.clone().add(V(Math.cos(g) * .8, Math.sin(g) * .8, 0)), v: V(-Math.cos(g) * 3, -Math.sin(g) * 3, 0), c: C(f.c), w: .04, l: .25, st: .06, sh: 1 }); } else { orb.p.x += f.dir * 11 * dt; fx.add({ p: orb.p.clone(), c: C(f.c), w: .62, l: .03, m: .03, kp: 1 }); fx.add({ p: orb.p.clone(), c: C("#ffffff"), w: .3, l: .03, m: .03, kp: 1 }); for (let i = 0; i < 3; i++) fx.add({ p: orb.p.clone().add(V(0, rnd(-.2, .2), rnd(-.2, .2))), v: V(-f.dir * rnd(1, 4), rnd(-1, 1), 0), c: C(f.c), w: rnd(.06, .14), l: .35, st: .08 }); if ((orb.p.x - base.x - orb.b.x) * f.dir > -.3) { const go = orb.go; orb = null; go(); } } if (orb && orb.t > 4) orb = null; }
  if (rock && rock.visible) { if (rock.k < 2) { rock.k += dt * 9; rock.position.y = base.y - 3.2 + 3.1 * out3(cl(rock.k)); } else { rock.position.y -= dt * 3; if (rock.position.y < base.y - 3.4) rock.visible = false; } }
  for (const l of lets) { l.t = (l.t || 0) + dt; if (l.fly) { l.m.position.addScaledVector(l.v, dt); l.v.multiplyScalar(Math.exp(-1.6 * dt)); const k = cl(1.6 - l.t); l.m.scale.setScalar(1 + l.t * 1.5); l.m.material.uniforms.op.value = k; } else { const k = l.pull ? cl(1 - (l.p = (l.p || 0) + dt * 4.2)) : out3(cl(l.t * 2.2)), g = t * 2.6 + l.i / l.n * 6.283, c = at(l.a, 1.15); l.m.position.set(c.x + Math.cos(g) * 1.0 * k, c.y + Math.sin(t * 3 + l.i) * .12 * k + .1, c.z + Math.sin(g) * .8 * k); l.m.scale.setScalar(Math.max(.001, .72 * k)); } l.m.quaternion.copy(G.R.cam.quaternion); }
  for (let i = boom.length - 1; i >= 0; i--) { const o = boom[i]; o.t += real; const k = o.t / o.d; if (k >= 1) { fx.group.remove(o.m); o.m.material.dispose(); o.m.geometry.dispose(); boom.splice(i, 1); continue; } o.m.quaternion.copy(G.R.cam.quaternion); o.m.rotateZ(o.r); o.m.scale.setScalar(o.s * (.55 + .45 * out3(cl(k * 3)))); o.m.material.uniforms.op.value = cl(3 - k * 3); }
  /* סחרחורת: כוכבים סביב הראש */
  const z = F.find(f => f.anim === "ko" && f.pose.l[0] > 70); if (z && (overT > .9 || !overT)) for (let i = 0; i < 4; i++) { const g = t * 4 + i * 1.571; fx.add({ p: at(z, 1.12).add(V(Math.cos(g) * .34, Math.sin(g * 2) * .03, Math.sin(g) * .34 + .05)), c: C("#ffd84a"), w: .1, l: .02, m: .02, kp: 1, sh: 2, rot: t * 3 }); }
  fx.up(dt, G.R.cam);
  F.forEach((f, i) => { f.show = mix(f.show ?? 100, f.hp, Math.min(1, real * 4)); const e = $("#dh" + i); e.firstElementChild.style.transform = `scaleX(${f.show / 100})`; e.lastElementChild.style.transform = `scaleX(${f.hp / 100})`; });
  if (state !== "fight" || cine) return;
  if (overT) { overT += real; const w = F.find(f => f.hp > 0), l = F.find(f => f.hp <= 0); if (overT > 1.5 && w.anim !== "win") { w.wins++; w.seq = null; const m = w.wins > 1; play(w, [{ p: "idle", d: .2, x: w.home, y: 0 }, { p: "win", d: 60, b: .3 }], "win"); say(m ? w.h.n + " ניצח!" : "הסיבוב של " + w.h.n, w.c, 2.2); S.win(); pips(); if (m) { nightTo = 0; cam(rel(w.home + w.dir * .7, .95, 3.4), rel(w.home + w.dir * .35, 1.45, 0), .9, 38); } } if (overT > 4) { if (w.wins > 1) { state = "over"; ui(); } else { round++; startRound(); } } return; }
  if (qWait > 0) { qWait -= dt; if (qWait <= 0) newQ(); return; }
  if (Q && !Q.done) { Q.t -= dt; $("#dt").style.transform = `scaleX(${cl(Q.t / 9)})`; if (Q.cpu && !F[1].lock && (Q.cpu.t -= dt) <= 0) answer(1, Q.cpu.ok ? Q.right : (Q.right + 1 + (Math.random() * 2 | 0)) % 3); if (Q && !Q.done && Q.t <= 0) reveal(); }
}
/* המצלמה */
function camera(dt) { const c = G.R.cam, asp = c.aspect; let fov = 36; if (camK) { camK.t += dt; const k = ease(cl(camK.t / camK.d)), wide = Math.max(1, 1.25 / asp); camP.lerpVectors(camK.p0, A3.copy(camK.p).sub(camK.l).multiplyScalar(wide).add(camK.l), k); camL.lerpVectors(camK.l0, camK.l, k); fov = camK.fov; } else { const m = (F[0].x + F[1].x) / 2, gap = Math.abs(F[0].x - F[1].x), need = Math.max(5.1, gap + 2.4), tn = Math.tan(18 * D2), d = Math.max(6.2, need / (2 * tn * asp)), menu = state === "menu"; A3.copy(rel(m * .55 + Math.sin(t * .3) * .1, 1.55 + (asp < 1 ? .5 : 0), d)); B3.copy(rel(m * .6, asp < 1 ? (menu ? .3 : 1.6) : menu ? .95 : 1.5, 0)); const k = Math.min(1, dt * 5); camP.lerp(A3, k); camL.lerp(B3, k); }
  c.fov = mix(c.fov, fov, Math.min(1, dt * 6)); c.updateProjectionMatrix(); c.position.copy(camP).add(A3.set(Math.sin(t * 71) * shake * .5, Math.sin(t * 93) * shake * .5, 0)); c.lookAt(camL); c.updateMatrixWorld(); }

/* ── חיבור למנוע: רצים בתוך המסגרת הרגילה של המשחק, רגע לפני שהדמויות נשלחות לציור ── */
let lastT = 0, raw0, end0, draw0, prop = { ph: 0, ph0: 0, amp: 0, sp: 0, vy: 0, t: 0, ch: 0, po: null };
function hook() {
  const m = G.men; raw0 = m.raw; end0 = m.end; draw0 = G.R.draw;
  G.R.draw = function (s, ...a) { if (!sc) { sc = s; } return draw0.call(this, s, ...a); };
  m.raw = function (kind, p, ...r) { if (on) { if (kind === "hero") { this.back.makeTranslation(0, -500, 0); return; } const x = p.x - base.x, z = p.z - base.z; if (Math.abs(x) < 7 && z > -3 && z < 12) return; } return raw0.call(this, kind, p, ...r); };
  m.end = function () {
    if (on && sc) { const now = performance.now(), dt = window.__dstep || Math.min(.05, (now - lastT) / 1000 || .016); lastT = now; if (!fx) build(); const lim = 1 / 60; let n = Math.max(1, Math.round(dt / lim)); for (let i = 0; i < n; i++) update(dt / n); pads(); camera(dt);
      for (const f of F) { const po = f.side ? mirror(f.pose) : f.pose, q = { ...po, dy: f.y > .05 ? 0 : f.pose.l[0] > 70 && f.pose.r[0] > 60 ? -.76 : ground(po), w: [po.w[0], po.w[1], po.w[2] - cl(Math.abs(f.vx) * .06, 0, .7) + Math.sin(t * 5 + f.side) * .03] }; const face = (f.dir > 0 ? 1 : -1) * (f.turn ? -1 : 1) * (Math.PI / 2 - .3); prop.po = q; prop.t = t; const px = base.x + f.x, py = base.y + f.y, c = .95, s = Math.sin(f.tilt); /* סיבוב סביב מרכז הגוף */
        A3.set(px - Math.sin(face) * s * c, py + c * (1 - Math.cos(f.tilt)), base.z + f.z - Math.cos(face) * s * c); raw0.call(this, "hero", A3, face, { free: 1 }, prop, G.cols[f.id], 1.04, f.tilt, 0, f.y > .05 ? 1 : 0); }
      const U = G.U, u = G.R.mF.uniforms; G.p.copy(base); U.uD.value.x = Math.max(night, saved.d.x); U.uD.value.w = 0; u.sv.value = sv; u.tm.value = t; u.fl.value = flash * .55; u.fc.value.set(flashC); u.ct.value.set(.5, .5, G.R.cam.aspect); }
    return end0.call(this); };
}
function build() { fx = makeFx(); sc.add(fx.group); sc.traverse(o => { if (!solid && o.isMesh && o.geometry?.attributes.aid && o.geometry.attributes.color && !o.isInstancedMesh && o.material.userData?.g && o.material.vertexColors && o.material.customProgramCacheKey() === 'P') solid = o.material; });
  const g = new CylinderGeometry(.62, .95, 3.4, 7, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .16 * Math.sin(p.getX(i) * 9 + p.getY(i) * 5 + p.getZ(i) * 7); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } rock = makeSolid(g, "#c98a55"); if (rock) { rock.visible = false; rock.frustumCulled = false; sc.add(rock); } }

/* ── ממשק ── */
let root; const $ = s => root.querySelector(s), COARSE = matchMedia("(pointer:coarse)").matches;
const CSS = `#duel{position:fixed;inset:0;z-index:60;font-family:Heebo,Arial,sans-serif;color:#fff;direction:rtl;user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}#duel[hidden]{display:none}body.duel>*:not(#duel):not(#cv):not(canvas):not(script):not(style):not(#kset){visibility:hidden!important}
#duel h1,#duel .s{font-family:"Suez One",serif;font-weight:400}#duel button{font:inherit;color:inherit;cursor:pointer}
#dtop{position:absolute;inset:14px 16px auto;display:grid;grid-template-columns:1fr minmax(210px,24vw) 1fr;gap:14px;direction:ltr;align-items:start}.dhp{height:26px;background:#2a1236;border:3px solid #2a1236;border-radius:7px;overflow:hidden;position:relative;box-shadow:0 3px 0 #0005}.dhp i{position:absolute;inset:0;transform-origin:100% 50%}.dhp.r i{transform-origin:0 50%}.dhp i:first-child{background:#fff}.dhp i:last-child{background:linear-gradient(#fff5,#fff0 45%),var(--c)}.dnm{display:flex;align-items:center;gap:10px;margin-top:5px;font:400 21px "Suez One",serif;text-shadow:0 2px 0 #2a1236,0 0 6px #2a1236}.dnm.r{flex-direction:row-reverse}.dnm u{display:inline-flex;gap:5px}.dnm u b{width:15px;height:15px;border-radius:50%;background:#2a1236;border:2px solid #2a1236}.dnm u b.y{background:#ffd76a}.dnm em{font-style:normal;color:#ffe27a}
#dq{position:absolute;inset:12px 0 auto;display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none;opacity:0;transform:translateY(-14px);transition:opacity .15s,transform .15s}#dq.on{opacity:1;transform:none}#dq.on button{pointer-events:auto}#dwb{min-width:210px;max-width:26vw;padding:2px 22px 8px;background:#361f4b;border:3px solid #ffc531;border-radius:14px;text-align:center;box-shadow:0 5px 0 #0004}#dw{font:400 clamp(34px,4.6vw,62px)/1.15 "Suez One",serif;white-space:nowrap}#dt{height:5px;border-radius:3px;background:#59e8ff}
#da{display:flex;gap:14px;direction:rtl}#da button{position:relative;min-width:clamp(120px,17vw,230px);padding:8px 14px 10px;background:#fff6df;color:#2a1236;border:3px solid #2a1236;border-radius:14px;box-shadow:0 5px 0 #0004}#da button b{font:400 clamp(22px,2.7vw,36px)/1.15 "Suez One",serif}#da i{position:absolute;bottom:-15px;min-width:30px;padding:0 7px;border-radius:8px;border:2px solid #2a1236;font:700 16px/22px Arial;color:#fff}#da .k0{right:12px;background:var(--c0)}#da .k1{left:12px;background:var(--c1)}#da .ok{background:#2ea35a;color:#fff}#da .no{background:#a5323a;color:#fff}
#dn3{position:absolute;top:36%;left:0;right:0;text-align:center;font:400 clamp(40px,7vw,92px)/1 "Suez One",serif;color:var(--c);-webkit-text-stroke:.16em #2a1236;paint-order:stroke fill;opacity:0;pointer-events:none}#dn3.on{animation:dn .35s cubic-bezier(.2,1.6,.4,1) forwards}#dn3.big{top:auto;bottom:9%;font-size:clamp(56px,11vw,150px)}@keyframes dn{from{opacity:0;transform:scale(1.7)}to{opacity:1;transform:none}}
#dm{position:absolute;inset:auto 0 0;display:flex;flex-direction:column;align-items:center;gap:10px;padding:26px 12px max(16px,env(safe-area-inset-bottom));background:linear-gradient(#1f122c00,#1f122ce0 32%)}#dm .row{display:flex;flex-wrap:wrap;gap:10px 34px;justify-content:center;align-items:center}.pk{display:flex;align-items:center;gap:8px;font:400 19px "Suez One",serif}.pk button{width:58px;height:58px;border-radius:50%;border:3px solid #fff8;background:#361f4b center/cover;padding:0;overflow:hidden}.pk button.on{border-color:#ffc531;box-shadow:0 0 0 3px #ffc53166;transform:scale(1.1)}.sg{display:flex;border:2px solid #ffc531;border-radius:12px;overflow:hidden;background:#361f4b}.sg button{border:0;background:none;padding:9px 18px;font-size:17px;min-height:44px}.sg button.on{background:#ffc531;color:#2a1236;font-weight:700}#duel .go{font:400 30px "Suez One",serif;padding:8px 54px 11px;border-radius:16px;border:3px solid #2a1236;background:#ff8a2a;box-shadow:0 5px 0 #0005}#duel button:focus-visible{outline:4px solid #fff;outline-offset:2px}
#dti{position:absolute;top:16px;left:0;right:0;text-align:center;pointer-events:none}#dti h1{margin:0;font-size:clamp(38px,6vw,78px);line-height:1;color:#ffd76a;text-shadow:3px 0 #2a1236,-3px 0 #2a1236,0 3px #2a1236,0 -3px #2a1236,2px 2px #2a1236,-2px 2px #2a1236,2px -2px #2a1236,-2px -2px #2a1236,0 7px 0 #2a123688}#dti p{margin:6px auto 0;max-width:92vw;font-size:19px;font-weight:500;text-shadow:0 0 6px #2a1236,0 2px 0 #2a1236}
#duel::before,#duel::after{content:'';position:absolute;left:0;right:0;height:0;background:#160a20;transition:height .25s}#duel::before{top:0}#duel::after{bottom:0}#duel.cn::before,#duel.cn::after{height:9%}#duel.cn #dtop,#duel.cn #dx{opacity:0}#dtop{transition:opacity .2s}#dn3{z-index:2}.pk button.no{font:400 24px 'Suez One',serif;background:linear-gradient(#ffd9a0,var(--c))}#dx{position:absolute;left:14px;bottom:14px;width:46px;height:46px;border-radius:50%;border:2px solid #ffc531;background:#361f4b;font:700 22px/1 Arial!important;z-index:2}#dend{position:absolute;inset:auto 0 9%;display:flex;gap:16px;justify-content:center}#duel [hidden]{display:none!important}
#dm:not([hidden])~#dx{bottom:auto;top:14px}@media (max-width:760px){#dtop{grid-template-columns:1fr 1fr;gap:10px;inset:8px 8px auto}#dtop>span{display:none}.dhp{height:18px}.dnm{font-size:16px}#dq{inset:66px 0 auto}#dwb{max-width:80vw}#da{gap:8px}#da button{min-width:0;flex:1 1 0;padding:10px 6px}#da{width:calc(100vw - 16px)}.pk button{width:44px;height:44px}.pk{font-size:15px;gap:5px}}
@media (max-height:480px){#dq{inset:6px 0 auto;gap:6px}#dw{font-size:32px}#da button{padding:4px 10px}#da button b{font-size:20px}.pk button{width:42px;height:42px}#dm{gap:6px;padding-bottom:8px}#duel .go{font-size:22px;padding:4px 40px 7px}#dti h1{font-size:34px}#dti p{display:none}.sg button{padding:4px 12px;min-height:36px}}`;
function mount() { root = document.createElement("div"); root.id = "duel"; root.hidden = true; const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
  root.innerHTML = `<div id="dtop"><div><div class="dhp" id="dh0"><i></i><i></i></div><div class="dnm"><span id="dnm0"></span><u id="dp0"></u><em id="ds0"></em></div></div><span></span><div><div class="dhp r" id="dh1"><i></i><i></i></div><div class="dnm r"><span id="dnm1"></span><u id="dp1"></u><em id="ds1"></em></div></div></div><div id="dq"><div id="dwb"><div id="dw"></div><div id="dt"></div></div><div id="da"></div></div><div id="dn3" role="status"></div><div id="dti"><h1>דו־קרב מילים</h1><p>מי שעונה ראשון, תוקף. שלוש תשובות ברצף: מכת על</p></div><div id="dm"></div><div id="dend"><button class="go" id="dag" type="button">עוד קרב</button><button class="go" id="dmn" type="button" style="background:#6a3fa0">בחירת לוחמים</button></div><button id="dx" type="button" aria-label="יציאה">✕</button>`; document.body.append(root);
  $("#da").addEventListener("pointerdown", e => { const b = e.target.closest("button"); if (!b) return; e.preventDefault(); const r = b.getBoundingClientRect(); answer(mode === 2 ? (e.clientX < r.left + r.width / 2 ? 0 : 1) : 0, +b.dataset.n); });
  $("#dx").onclick = () => state === "menu" ? close() : toMenu(); $("#dag").onclick = startMatch; $("#dmn").onclick = toMenu;
  addEventListener("keydown", key, true); addEventListener("keyup", e => { if (on) e.stopImmediatePropagation(); }, true); }
const pips = () => F.forEach((f, i) => { $("#dp" + i).innerHTML = [0, 1].map(k => `<b class="${k < f.wins ? "y" : ""}"></b>`).join(""); });
function toMenu() { state = "menu"; root.classList.remove("cn"); cine = null; camK = null; orb = null; Q = null; clearLets(); nightTo = svTo = 0; overT = 0; if (rock) rock.visible = false; F = [mkF(sel[0], 0), mkF(sel[1], 1)]; $("#dq").classList.remove("on"); $("#dn3").className = ""; ui(); }
const face = id => { const i = G.HEROES.findIndex(h => h.id === id), e = document.querySelector(`#hs button[data-i="${i}"] i`); return e ? getComputedStyle(e).backgroundImage : "none"; };
function ui() { const m = state === "menu"; $("#dtop").hidden = m; $("#dti").hidden = $("#dm").hidden = !m; $("#dx").hidden = m && !!window.__duelGo; $("#dend").hidden = state !== "over"; root.style.setProperty("--c0", F[0].h.c); root.style.setProperty("--c1", F[1].h.c);
  F.forEach((f, i) => { $("#dnm" + i).textContent = f.h.n + (mode === 1 ? (i ? " · מחשב" : "") : " · שחקן " + (i + 1)); $("#dh" + i).style.setProperty("--c", f.h.c); }); pips();
  if (m) { $("#dm").innerHTML = `<div class="row">${[0, 1].map(s => `<div class="pk"><span>${s ? (mode === 1 ? "היריב" : "שחקן 2") : (mode === 1 ? "אתם" : "שחקן 1")}</span>${IDS.map((id, i) => `<button type="button" data-s="${s}" data-i="${i}" class="${sel[s] === i ? "on" : ""}${face(id) === "none" ? " no" : ""}" aria-label="${G.HEROES.find(h => h.id === id).n}" style='--c:${GLOW[id]};${face(id) === "none" ? "" : `background-image:${face(id).replace(/'/g, "")}`}'>${face(id) === "none" ? G.HEROES.find(h => h.id === id).n[0] : ""}</button>`).join("")}</div>`).join("")}</div><div class="row"><div class="sg">${["מול המחשב", "שני שחקנים"].map((x, i) => `<button type="button" data-m="${i + 1}" class="${mode === i + 1 ? "on" : ""}">${x}</button>`).join("")}</div>${mode === 1 ? `<div class="sg">${["קל", "בינוני", "קשה"].map((x, i) => `<button type="button" data-l="${i}" class="${level === i ? "on" : ""}">${x}</button>`).join("")}</div>` : ""}<button class="go" id="dgo" type="button">לקרב!</button></div>`;
    $("#dm").onclick = e => { const b = e.target.closest("button"); if (!b) return; AC(); if (b.id === "dgo") return startMatch(); const d = b.dataset; if (d.s) { sel[+d.s] = +d.i; F = [mkF(sel[0], 0), mkF(sel[1], 1)]; const f = F[+d.s]; play(f, [{ p: "power", d: .35 }, { p: "idle", d: .2 }], "attack"); if (fx) burst(at(f), f.c, 24, 5); } if (d.m) mode = +d.m; if (d.l) level = +d.l; tone(500, 640, .06, "triangle", .08); ui(); }; if (!COARSE) $("#dgo").focus({ preventScroll: true }); } else if (state === "over" && !COARSE) $("#dag").focus({ preventScroll: true }); }
const KEYS = { KeyA: [0, 0], KeyS: [0, 1], KeyD: [0, 2], Digit1: [0, 0], Digit2: [0, 1], Digit3: [0, 2], KeyJ: [1, 0], KeyK: [1, 1], KeyL: [1, 2], ArrowRight: [1, 0], ArrowDown: [1, 1], ArrowLeft: [1, 2] };
function key(e) { if (!on) return; e.stopImmediatePropagation(); if (!e.isTrusted || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; if (c === "KeyM") { mute = !mute; return; } if (c === "Escape") { e.preventDefault(); return state === "menu" ? close() : toMenu(); } if (state === "fight") { const k = KEYS[c]; if (k) { e.preventDefault(); answer(mode === 1 ? 0 : k[0], k[1]); } else if (c === "Space" || c === "Enter") e.preventDefault(); return; } if (/^Arrow/.test(c)) { e.preventDefault(); move(/Left|Down/.test(c) ? 1 : -1); } }
function move(d) { const L = [...root.querySelectorAll("button")].filter(b => b.offsetParent && b.id !== "dx"), i = L.indexOf(document.activeElement); (L[(i + d + L.length) % L.length] || L[0])?.focus(); }
const was = [[], []];
function pads() { let L = []; try { L = [...navigator.getGamepads()].filter(Boolean).slice(0, 2); } catch { return; } L.forEach((p, n) => { const b = p.buttons.map(x => x.pressed), hit = i => b[i] && !was[n][i], h = [2, 0, 1, 14, 13, 15].map(hit), st = hit(9), bk = hit(1), up = hit(12) || hit(14), dn = hit(13) || hit(15), ok = hit(0); was[n] = b; if (state === "fight") { const s = mode === 1 ? 0 : n; h.forEach((x, i) => { if (x) answer(s, 2 - i % 3); }); if (st) toMenu(); } else { if (up) move(-1); if (dn) move(1); if (ok) document.activeElement?.click?.(); if (bk) state === "menu" ? close() : toMenu(); } }); }

function open() { if (on) return; if (!root) mount(); const U = G.U; saved = { p: G.p.clone(), d: U.uD.value.clone(), sv: G.R.mF.uniforms.sv.value }; base = new Vector3(2.5, 0, 14.5); base.y = G.gy(base.x, base.z) + .01; camP.copy(rel(-4, 3, 11)); camL.copy(rel(0, 1.4, 0)); F = [mkF(sel[0], 0), mkF(sel[1], 1)]; document.body.classList.add("duel"); root.hidden = false; lastT = performance.now(); on = true; toMenu(); }
function close() { if (window.__duelGo) return; on = false; const u = G.R.mF.uniforms; u.sv.value = u.fl.value = 0; G.U.uD.value.copy(saved.d); G.p.copy(saved.p); G.R.size(); clearLets(); if (fx) { fx.L.length = 0; fx.up(0, G.R.cam); } document.body.classList.remove("duel"); root.hidden = true; }
(function wait() { G = window.__G; if (!G || !G.R || G.mode !== "title") return void setTimeout(wait, 200); hook(); window.__duel = { open, close, answer, get Q() { return Q; }, get F() { return F; }, get state() { return state; }, start: (m, a, b) => { mode = m; sel = [a, b]; startMatch(); }, force: (s, last) => { Q = Q || { w: any(WORDS) }; if (last) F[s].wins = 1; finisher(F[s], F[1 - s], last); } };
  const gw = document.querySelector("#title #gw"); if (gw) { const b = document.createElement("button"); b.type = "button"; b.id = "dub"; b.dataset.f = ""; b.textContent = "דו־קרב מילים"; b.style.cssText = "flex:1 1 100%;min-height:44px;font:400 19px 'Suez One',serif;order:2"; b.className = "b"; b.onclick = open; gw.append(b); }
  if (window.__duelGo) open(); })();
