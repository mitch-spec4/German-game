'use strict';
/* ================= Snow Rally: a 3D race where the right answer is the turbo =================
   Everything is made in code, there are no model or image files.  Techniques: procedural noise,
   normal maps, roughness, ambient occlusion, HDR sky lighting, soft shadows, planar reflection,
   subsurface scattering, particles, volumetric light, motion blur and colour grading. */
let RY = null;
// WebViews before version 84 lack these two; three.js only uses them to tidy up memory
if (!window.WeakRef) window.WeakRef = class { constructor(o) { this.o = o; } deref() { return this.o; } };
if (!window.FinalizationRegistry) window.FinalizationRegistry = class { register() { } unregister() { } };
const loadThree = () => window.THREE ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/three.min.js'; s.onload = res; s.onerror = rej; document.head.append(s); });
const TIERS = {
  low: { px: 1, shadow: 0, post: false, trees: .4, taps: 0, msaa: 0, mirror: false, snow: 200, aa: true },
  mid: { px: 1.25, shadow: 1024, post: true, trees: .75, taps: 6, msaa: 2, mirror: false, snow: 450 },
  high: { px: 1.75, shadow: 2048, post: true, trees: .95, taps: 10, msaa: 4, mirror: true, snow: 800 }
};
function gfxTier() {
  if (S.set.gfx !== 'auto') return S.set.gfx;
  if (S.set.gfxDrop) return S.set.gfxDrop; // an earlier race ran too slowly on this phone
  return (navigator.deviceMemory || 4) >= 6 && (navigator.hardwareConcurrency || 4) >= 8 ? 'high' : 'mid';
}

async function runRally({ make, count, done, exit, flat }) {
  screen(`<div class="arena" id="ar"><canvas></canvas><div class="ghud"><div class="row"><button class="chip" data-a="back" aria-label="Quit">${icon('x')}</button><span class="grow"></span><span class="chip" id="rgate"></span></div><div class="board"><b id="rq">&nbsp;</b></div><div class="lanes" id="rl"></div></div><div class="rcount" id="rcd"></div><div class="rdash"><div class="pos" id="rpos"></div><div class="kmh"><div class="revs" id="revs">${'<i></i>'.repeat(12)}</div><span id="rkmh">0</span> <small>km/h</small></div></div><div class="rload" id="rload"><div style="width:110px">${fox()}</div><h2>Warming up the engine</h2></div></div>`, { back: quitArcade(exit) });
  const token = { dead: false }; leave(() => { token.dead = true; });
  if (window.Android) { Android.keepAwake(true); leave(() => Android.keepAwake(false)); }
  const still = () => !token.dead && !!$('#rload');
  let W;
  try {
    await loadThree(); await new Promise(r => setTimeout(r, 60)); if (!still()) return;
    W = buildWorld($('#ar canvas'), gfxTier(), count);
  } catch (e) { console.warn('no 3D', e && e.message); if (still()) flat(); return; }
  leave(W.dispose);
  W.onLost = () => { if (still()) flat(); };
  const st = RY = race(W, { make, count, done: r => { if (!token.dead) done(r); } });
  leave(st.stopSound);
  let slow = 0, frames = 0, time = 0, last = 0;
  loop(dt => {
    st.update(dt); W.render(st, dt);
    if (!frames) $('#rload').classList.add('off');
    // watch the real frame time and make the picture simpler when the phone cannot keep up
    const now = performance.now(), real = last ? now - last : 0; last = now; frames++;
    if (frames > 8 && real) { time += Math.min(real, 250); if (++slow === 45 || time > 2500) { if (time / slow > 24) W.simpler(); slow = 0; time = 0; } }
  });
}

/* ---------- the race itself: no graphics in here ---------- */
const LANE = 3.4, GAP = 190, START = 150;
function race(W, { make, count, done }) {
  const st = { s: 0, x: 0, lane: 1, v: 0, base: 36, boost: 0, slow: 0, lat: 0, yaw: 0, wheel: 0, shake: 0, count: 3.2, n: 0, right: 0, top: 0, over: false, pos: 6, q: null, spray: 0, W };
  st.rivals = [14, 28, 43, 59, 76].map((s, i) => ({ s, x: (i % 3 - 1) * LANE, lane: i % 3, v: 0, base: 34.9 + i * .62, t: 1 + i, yaw: 0, wheel: 0 }));
  const end = START + (count - 1) * GAP + 110;
  const mark = () => { $$('#rl div').forEach((d, i) => d.classList.toggle('sel', i === st.lane)); W.pickLane(st.n - 1, st.lane); };
  const ask = () => {
    if (st.n >= count) { st.q = null; $('#rq').textContent = L('Vollgas ins Ziel!', 'Full speed to the finish!'); $('#rl').innerHTML = ''; return; }
    const q = st.q = make(); st.at = START + st.n * GAP; W.setGate(st.n, st.at, q); st.n++;
    $('#rq').textContent = q.plain; $('#rl').innerHTML = q.opts.map(o => `<div class="${q.arts ? o : ''}">${esc(o)}</div>`).join(''); $('#rgate').textContent = st.n + '/' + count; mark();
    if (q.say) speak(q.say);
  };
  st.go = l => { l = clamp(l, 0, 2); if (l !== st.lane && !st.over) { st.lane = l; mark(); } };
  const ar = $('#ar'); let sx = 0, moved = false, tap = 1;
  ar.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; sx = e.clientX; moved = false; const r = ar.getBoundingClientRect(); tap = Math.floor((e.clientX - r.left) / r.width * 3); });
  ar.addEventListener('pointermove', e => { if (sx && !moved && Math.abs(e.clientX - sx) > 30) { moved = true; st.go(st.lane + Math.sign(e.clientX - sx)); } });
  ar.addEventListener('pointerup', () => { if (sx && !moved) st.go(tap); sx = 0; });
  const key = e => { if (e.key === 'ArrowLeft') st.go(st.lane - 1); if (e.key === 'ArrowRight') st.go(st.lane + 1); };
  document.addEventListener('keydown', key); leave(() => document.removeEventListener('keydown', key));

  // engine and wind
  let snd = null;
  if (S.set.sound) try {
    const c = ac(), out = c.createGain(), lp = c.createBiquadFilter(), o1 = c.createOscillator(), o2 = c.createOscillator(); out.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 500;
    o1.type = 'sawtooth'; o2.type = 'square'; o1.connect(lp); o2.connect(lp); lp.connect(out); out.connect(c.destination); o1.start(); o2.start();
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const wind = c.createBufferSource(), wg = c.createGain(), wf = c.createBiquadFilter(); wind.buffer = b; wind.loop = true; wf.type = 'bandpass'; wf.frequency.value = 900; wg.gain.value = 0; wind.connect(wf); wf.connect(wg); wg.connect(c.destination); wind.start();
    snd = { c, out, lp, o1, o2, wind, wg };
  } catch (e) { snd = null; }
  st.stopSound = () => { if (snd) { [snd.o1, snd.o2, snd.wind].forEach(n => { try { n.stop(); } catch (e) { } n.disconnect(); }); snd.out.disconnect(); snd.wg.disconnect(); snd = null; } };
  const hush = () => { if (snd && (document.hidden || !modalEl.hidden)) { snd.out.gain.value = 0; snd.wg.gain.value = 0; } };
  const hushT = setInterval(hush, 200); leave(() => clearInterval(hushT));
  const revs = $$('#revs i');
  st.revOf = () => { const g = [0, 13, 22, 32, 43, 70]; let i = 1; while (i < 5 && st.v > g[i]) i++; return clamp(.35 + .65 * (st.v - g[i - 1]) / (g[i] - g[i - 1]), .2, 1); };

  let shown = 4;
  ask();
  st.update = dt => {
    if (st.count > 0) {
      st.count -= dt; const c = Math.ceil(st.count);
      if (c !== shown && c <= 3) { shown = c; $('#rcd').textContent = c > 0 ? c : L('Los!', 'Go!'); tone(c > 0 ? 440 : 880, 0, .25); if (c <= 0) setTimeout(() => { if ($('#rcd')) $('#rcd').textContent = ''; }, 800); }
    }
    const run = st.count <= 0;
    st.boost = Math.max(0, st.boost - dt); st.slow = Math.max(0, st.slow - dt);
    const goal = !run ? 0 : st.over ? 14 : st.base * (st.slow > 0 ? .5 : st.boost > 0 ? 1.5 : 1);
    st.v += (goal - st.v) * Math.min(1, dt * (goal > st.v ? (st.v < 30 ? 1.15 : 2.2) : 2.6));
    st.s += st.v * dt; st.top = Math.max(st.top, Math.round(st.v * 3.6)); st.wheel += st.v * dt / .34;
    // steering: a damped spring, so the car swings into the lane and drifts a little
    const want = (st.lane - 1) * LANE; st.lat += ((want - st.x) * 34 - st.lat * 9.5) * dt; st.lat *= clamp(st.v / 8, 0, 1); st.x += st.lat * dt;
    st.yaw += (clamp(st.lat * .055, -.42, .42) - W.bend(st.s) * 26 - st.yaw) * Math.min(1, dt * 9);
    st.spray = run ? clamp(st.v / 40 + Math.abs(st.lat) * .12 + (st.slow > 0 ? 1.6 : 0), 0, 3) : 0; st.shake = Math.max(0, st.shake - dt);
    for (const r of st.rivals) {
      const lead = r.s - st.s, pace = lead > 120 ? -1.6 : lead < -70 ? 1.2 : 0;
      r.v += ((run ? r.base + pace + Math.sin(r.s / 70 + r.t) * 1.1 : 0) - r.v) * Math.min(1, dt * 1.2); r.s += r.v * dt; r.wheel += r.v * dt / .34;
      if ((r.t -= dt) < 0) { r.t = 2 + Math.random() * 3; r.lane = clamp(r.lane + pick([-1, 0, 1]), 0, 2); }
      if (lead > -7 && lead < 26 && r.lane === st.lane && run) r.lane = st.lane === 1 ? (r.x > 0 ? 2 : 0) : 1; // make room for the player
      const to = (r.lane - 1) * LANE, d = clamp((to - r.x) * 2.4, -7, 7); r.x += d * dt; r.yaw += (d * .05 - r.yaw) * Math.min(1, dt * 7);
    }
    if (st.q && st.s >= st.at) {
      const q = st.q, ok = st.lane === q.ok; st.q = null; mistake(q.key, ok); if (q.w) grade(q.w, ok); if (q.after) speak(q.after);
      $$('#rl div').forEach((d, i) => { d.classList.remove('sel'); if (i === q.ok) d.classList.add('ok'); else if (i === st.lane) d.classList.add('no'); else d.style.opacity = .35; });
      W.passGate(st.n - 1, q.ok, st.lane, ok);
      if (ok) { st.right++; st.boost = 1.75; sfx('ok'); } else { st.slow = 1.25; st.boost = 0; st.shake = .5; sfx('hit'); buzz(150); }
      st.wait = .95;
    } else if (!st.q && !st.over && st.wait > 0 && (st.wait -= dt) <= 0) ask();
    if (!st.over && st.s >= end) { st.over = true; st.pos = 1 + st.rivals.filter(r => r.s > st.s).length; sfx(st.pos <= 3 ? 'win' : 'level'); $('#rcd').textContent = 'P' + st.pos; setTimeout(() => done({ pos: st.pos, right: st.right, n: count, top: st.top }), 1900); }
    if (!st.over) st.pos = 1 + st.rivals.filter(r => r.s > st.s).length;
    const rv = st.revOf(), lit = Math.round(rv * 12);
    if (st.lit !== lit) { st.lit = lit; revs.forEach((e, i) => e.className = i < lit ? (i < 7 ? 'a' : i < 10 ? 'b' : 'c') : ''); }
    const k = Math.round(st.v * 3.6); if (k !== st.k) { st.k = k; $('#rkmh').textContent = k; }
    if (st.pos !== st.p0) { st.p0 = st.pos; $('#rpos').innerHTML = 'P' + st.pos + '<small>/6</small>'; }
    if (snd) { const t = snd.c.currentTime; snd.o1.frequency.setTargetAtTime(38 + rv * 92, t, .05); snd.o2.frequency.setTargetAtTime((38 + rv * 92) * .503, t, .05); snd.lp.frequency.setTargetAtTime(260 + rv * 900, t, .06); snd.out.gain.setTargetAtTime(st.over ? .012 : .03 + rv * .02, t, .08); snd.wg.gain.setTargetAtTime(st.v / 60 * .05, t, .1); }
  };
  return st;
}

/* ---------- noise ---------- */
const RN2 = (() => { // seeded, so the track is the same on every phone; only small integers
  let a = 4711; const rand = () => (a = (a * 171 + 11213) % 53125) / 53125; const P = Array.from({ length: 512 }, () => rand());
  const lat = (x, y) => P[((x & 255) + Math.floor(P[y & 255] * 255.9)) & 511];
  const v2 = (x, y, wrap) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = n => wrap ? ((n % wrap) + wrap) % wrap : n, a = lat(w(xi), w(yi)), b = lat(w(xi + 1), w(yi)), c = lat(w(xi), w(yi + 1)), d = lat(w(xi + 1), w(yi + 1)); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y, o = 4, wrap) => { let s = 0, k = .5, t = 0; for (let i = 0; i < o; i++) { s += v2(x, y, wrap) * k; t += k; k *= .5; x *= 2; y *= 2; if (wrap) wrap *= 2; } return s / t; };
  return { rand, v2, fbm };
})();
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* ---------- the 3D world ---------- */
function buildWorld(cv, tierName, count) {
  const T = window.THREE, tier = { ...TIERS[tierName] }, { rand, fbm } = RN2, junk = [];
  const keep = o => { junk.push(o); return o; };
  const ren = new T.WebGLRenderer({ canvas: cv, antialias: !!tier.aa, powerPreference: 'high-performance' });
  const gl = ren.getContext(); if (tier.post && !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) tier.post = false;
  // some phone drivers cannot combine edge smoothing with a readable depth buffer: draw a green test picture and look at it
  const draws = samples => {
    const a = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType, samples }), b = new T.WebGLRenderTarget(16, 16), sc = new T.Scene(), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), px = new Uint8Array(4), m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ color: 0x00ff00, toneMapped: false }));
    a.depthTexture = new T.DepthTexture(16, 16, T.UnsignedIntType); m.position.z = -.5; sc.add(m); while (gl.getError()) { /* clear old errors */ }
    ren.setRenderTarget(a); ren.render(sc, c); m.material.dispose(); m.material = new T.MeshBasicMaterial({ map: a.texture, toneMapped: false }); ren.setRenderTarget(b); ren.render(sc, c); ren.readRenderTargetPixels(b, 8, 8, 1, 1, px); ren.setRenderTarget(null);
    const ok = !gl.getError() && px[1] > 200 && px[0] < 60; a.depthTexture.dispose(); a.dispose(); b.dispose(); m.geometry.dispose(); m.material.dispose(); return ok;
  };
  if (tier.post && !draws(tier.msaa)) { tier.msaa = 0; tier.px *= 1.15; if (!draws(0)) tier.post = false; }
  ren.shadowMap.enabled = tier.shadow > 0; ren.shadowMap.type = T.PCFShadowMap;
  ren.toneMapping = tier.post ? T.NoToneMapping : T.ACESFilmicToneMapping; ren.toneMappingExposure = .92;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .3, 2400), sun = new T.Vector3(-.36, .235, -.9).normalize();
  const HAZE = new T.Color(.74, .72, .76); scene.fog = new T.FogExp2(HAZE, .0024);
  const W = { ren, scene, cam, tier };
  const lost = e => { e.preventDefault(); if (W.onLost) W.onLost(); }; cv.addEventListener('webglcontextlost', lost);

  /* --- textures --- */
  const N = 256, hgt = new Float32Array(N * N), nd = new Uint8Array(N * N * 4), nm = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, a = fbm(x / 32, y / 32, 5, 8), b = fbm(x / 10.667 + 3, y / 10.667 + 7, 3, 24), c = rand(); hgt[i] = a * .8 + b * .28;
    nd[i * 4] = a * 255; nd[i * 4 + 1] = b * 255; nd[i * 4 + 2] = c * 255; nd[i * 4 + 3] = 255;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { // height to normal map
    const i = y * N + x, dx = hgt[y * N + (x + 1) % N] - hgt[y * N + (x + N - 1) % N], dy = hgt[((y + 1) % N) * N + x] - hgt[((y + N - 1) % N) * N + x], k = 5.5, l = Math.hypot(dx * k, dy * k, 1);
    nm[i * 4] = (-dx * k / l * .5 + .5) * 255; nm[i * 4 + 1] = (-dy * k / l * .5 + .5) * 255; nm[i * 4 + 2] = (1 / l * .5 + .5) * 255; nm[i * 4 + 3] = 255;
  }
  const tex = d => { const t = keep(new T.DataTexture(d, N, N, T.RGBAFormat)); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const noiseT = tex(nd), snowN = tex(nm);
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = keep(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const dotT = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });

  /* --- the road: a gentle curve that never meets itself --- */
  const STEP = 4, len = START + count * GAP + 420, rows = Math.ceil(len / STEP), back = 12;
  const head = s => .46 * Math.sin(s / 250 + .4) + .24 * Math.sin(s / 118 + 2) - .39, hgtAt = s => 5.5 * Math.sin(s / 185 + 1) + 2.4 * Math.sin(s / 79);
  const px = [0], pz = [0]; for (let i = 1; i <= rows + back + 2; i++) { const h = head((i - .5 - back) * STEP); px.push(px[i - 1] + Math.sin(h) * STEP); pz.push(pz[i - 1] - Math.cos(h) * STEP); }
  const at = (s, off, out = new T.Vector3()) => { const f = clamp(s / STEP + back, 0, rows + back), i = Math.floor(f), t = f - i, h = head(s); out.set(px[i] + (px[i + 1] - px[i]) * t + Math.cos(h) * off, hgtAt(s), pz[i] + (pz[i + 1] - pz[i]) * t + Math.sin(h) * off); return out; };
  W.bend = s => (head(s + 3) - head(s - 3)) / 6;
  const lakes = [[330, 660, -1], [1180, 1540, -1], [1900, 2150, 1]].filter(l => l[1] < len);
  const lakeK = (s, o) => { let k = 0; for (const [a, b, d] of lakes) if (o * d > 0) k = Math.max(k, smooth(a - 40, a + 25, s) * (1 - smooth(b - 25, b + 40, s)) * smooth(10, 19, Math.abs(o)) * (1 - smooth(88, 118, Math.abs(o)))); return k; };
  const lift = (s, o, x, z) => { // ground height above or below the road
    const a = Math.abs(o), bank = Math.exp(-((a - 8.2) * (a - 8.2)) / 3.2) * (.45 + .5 * fbm(x * .11, z * .11, 2)), hill = smooth(12, 120, a) * (9 + 26 * fbm(x * .009 + 9, z * .009, 4)) * (o * -1 > 0 ? .75 : 1), small = smooth(6.5, 13, a) * (fbm(x * .06, z * .06, 3) - .45) * 2.6, k = lakeK(s, o);
    return (bank + hill + small) * (1 - k) - 1.7 * k;
  };

  /* --- sky, and the light that comes from it --- */
  const skyMat = keep(new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: sun }, uN: { value: noiseT } },
    vertexShader: 'varying vec3 vD; void main(){ vD=(modelMatrix*vec4(position,0.)).xyz; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uSun; uniform sampler2D uN;
    void main(){ vec3 d=normalize(vD); float h=max(d.y,0.), s=max(dot(d,uSun),0.);
      vec3 c=mix(vec3(.94,.72,.56),vec3(.36,.55,.84),smoothstep(0.,.27,h)); c=mix(c,vec3(.09,.23,.55),smoothstep(.18,.75,h));
      c+=vec3(1.,.55,.26)*pow(s,7.)*.55*(1.-h*.6); c+=vec3(1.,.78,.5)*pow(s,90.)*1.6;
      vec2 u=d.xz/(d.y+.16); float n=texture2D(uN,u*vec2(.06,.13)+.1).r*.65+texture2D(uN,u*vec2(.21,.37)).g*.35; float k=smoothstep(.50,.74,n)*smoothstep(.02,.16,d.y);
      c=mix(c,vec3(1.05,.93,.88)+vec3(1.,.6,.3)*pow(s,5.)*.9,k*.62); c+=vec3(1.,.86,.66)*smoothstep(.9992,.9997,s)*42.;
      if(d.y<0.) c=mix(c,vec3(.72,.76,.86),smoothstep(0.,-.12,d.y));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  const sky = new T.Mesh(keep(new T.SphereGeometry(1000, 32, 20)), skyMat); sky.frustumCulled = false; sky.renderOrder = -2;
  { const sc = new T.Scene(), m = new T.Mesh(sky.geometry, skyMat), pm = new T.PMREMGenerator(ren), old = ren.toneMapping; ren.toneMapping = T.NoToneMapping; sc.add(m); const env = keep(pm.fromScene(sc, .02, .1, 2000)); scene.environment = env.texture; scene.environmentIntensity = .82; pm.dispose(); ren.toneMapping = old; }
  scene.add(sky);
  const light = new T.DirectionalLight(new T.Color(1, .80, .58), 3.7); light.castShadow = tier.shadow > 0; scene.add(light, light.target);
  if (tier.shadow) { light.shadow.mapSize.set(tier.shadow, tier.shadow); const c = light.shadow.camera; c.left = -40; c.right = 40; c.top = 40; c.bottom = -40; c.near = 1; c.far = 260; light.shadow.bias = -.0006; light.shadow.normalBias = .06; light.shadow.radius = 3; }

  /* --- mountains: lit once in code, always on the horizon --- */
  { const A = 420, R = 24, pos = [], col = [], idx = [], ridge = (x, y) => 1 - Math.abs(fbm(x, y, 5) * 2 - 1);
    const H = (a, r) => { const t = r / (R - 1), c = Math.cos(a), s = Math.sin(a); return Math.pow(ridge(c * 3.1 + 20, s * 3.1 + 20 + t * 1.5), 2.2) * 330 * Math.sin(Math.min(1, t * 1.15) * Math.PI * .62) * (.62 + .5 * fbm(c * 1.4 + 5, s * 1.4 + 5, 2)) - 14; };
    for (let r = 0; r < R; r++) for (let i = 0; i <= A; i++) {
      const a = i / A * Math.PI * 2, c0 = Math.cos(a) + 1, s0 = Math.sin(a) + 1, d = 760 + r * 32, h = H(a, r), e = .012, dh = (H(a + e, r) - H(a - e, r)) / (2 * e * d), dr = (H(a, Math.min(R - 1, r + .5)) - H(a, Math.max(0, r - .5))) / 32;
      pos.push(Math.cos(a) * d, h, Math.sin(a) * d);
      const n = new T.Vector3(-Math.cos(a) * dr + Math.sin(a) * dh, 1, -Math.sin(a) * dr - Math.cos(a) * dh).normalize(), lit = Math.max(0, n.dot(sun) + .12), sn = .06 + .94 * smooth(.60, .80, n.y + (fbm(c0 * 40 + 9, s0 * 40 + h * .06 + 9, 3) - .5) * .5);
      const c = new T.Color(.16, .19, .27).lerp(new T.Color(.40, .50, .74), sn).add(new T.Color(1, .66, .42).multiplyScalar(lit * .75 * sn)).lerp(HAZE, .10 + .55 * smooth(110, -10, h)); col.push(c.r, c.g, c.b);
    }
    for (let r = 0; r < R - 1; r++) for (let i = 0; i < A; i++) { const a = r * (A + 1) + i, b = a + A + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    W.mount = new T.Mesh(g, keep(new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }))); W.mount.frustumCulled = false; W.mount.renderOrder = -1; scene.add(W.mount); }

  /* --- ground: snow and road in one material --- */
  const uniSun = { value: new T.Vector3() };
  const ground = keep(new T.MeshStandardMaterial({ vertexColors: true, normalMap: snowN, normalScale: new T.Vector2(.85, .85), roughness: 1, metalness: 0 }));
  ground.onBeforeCompile = s => {
    s.uniforms.uN = { value: noiseT }; s.uniforms.uSunV = uniSun;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aRoad; varying vec2 vRoad; varying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoad=aRoad; vWP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRoad; varying vec3 vWP; uniform sampler2D uN; uniform vec3 uSunV; float kSnow, kWet, kRoad;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec4 n1=texture2D(uN,vRoad*vec2(.09,.011)), n2=texture2D(uN,vWP.xz*.045), n3=texture2D(uN,vWP.xz*.37); float x=vRoad.x, a=abs(x)+(n2.r-.5)*2.6;
          kRoad=1.-smoothstep(5.0,6.9,a); float l=min(min(abs(x),abs(x-3.4)),abs(x+3.4)); float rut=smoothstep(.52,.10,abs(l-.82)+(n1.r-.5)*.75);
          kWet=kRoad*clamp(rut*.85+smoothstep(.54,.72,n1.g)*.55,0.,1.); kSnow=1.-kRoad;
          vec3 c=mix(vec3(.88,.91,.96),vec3(.60,.665,.75)*(.86+.28*n3.g),kRoad*.85); c=mix(c,vec3(.055,.065,.085)*(.8+.5*n3.r),kWet*.88); diffuseColor.rgb*=c; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.86,.5,kRoad),.2+.2*texture2D(uN,vWP.xz*.2).g,kWet);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,kWet*.75));')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { float nl=dot(normal,uSunV), th=pow(clamp(1.-abs(nl),0.,1.),3.); reflectedLight.indirectDiffuse+=(1.-kWet)*vColor.r*(vec3(.05,.10,.20)*th+vec3(.045,.06,.10));   // light that travels through the snow
          float sp=texture2D(uN,vWP.xz*1.9+normalize(vViewPosition).xy*.35).b; reflectedLight.directSpecular+=directLight.color*smoothstep(.985,1.,sp)*kSnow*.55*clamp(nl+.25,0.,1.); }`);
  };
  const trees = [], rocks = [], parts = [];
  const CH = 40, chunks = Math.ceil((rows + back) / CH);
  for (let c = 0; c < chunks; c++) {
    const s0 = (c * CH - back) * STEP; trees[c] = []; rocks[c] = [];
    for (let i = 0; i < Math.round(205 * tier.trees); i++) {
      const s = s0 + rand() * CH * STEP, side = rand() < .5 ? -1 : 1, o = side * (11.5 + Math.pow(rand(), 1.7) * 105); if (lakeK(s, o) > .02 || (Math.abs(o) < 26 && s < 0)) continue;
      const p = at(s, o), a = p.clone(); a.y += lift(s, o, p.x, p.z) - .25; if (fbm(p.x * .02, p.z * .02, 2) < .36 && Math.abs(o) > 20) continue; trees[c].push({ s, o, p: a, k: .75 + rand() * 1.05, r: rand() * 6.3 });
    }
    for (let i = 0; i < 9; i++) { const s = s0 + rand() * CH * STEP, o = (rand() < .5 ? -1 : 1) * (9.5 + rand() * 26); if (lakeK(s, o) > .5) continue; const p = at(s, o); p.y += lift(s, o, p.x, p.z) - .1; rocks[c].push({ p, k: .35 + rand() * 1.0, r: rand() * 6.3 }); }
  }
  const cols = [0, .9, 1.8, 2.7, 3.6, 4.5, 5.4, 6.3, 7.1, 7.9, 8.7, 9.6, 10.8, 12.5, 15, 18.5, 23, 29, 37, 47, 60, 76, 96, 122, 150]; const offs = [...cols.slice(1).reverse().map(x => -x), ...cols], M = offs.length;
  for (let c = 0; c < chunks; c++) {
    const pos = new Float32Array((CH + 1) * M * 3), col = new Float32Array((CH + 1) * M * 3), uv = new Float32Array((CH + 1) * M * 2), rd = new Float32Array((CH + 1) * M * 2), idx = [], v = new T.Vector3();
    for (let r = 0; r <= CH; r++) { const s = (c * CH - back + r) * STEP; for (let m = 0; m < M; m++) {
      const i = r * M + m, o = offs[m]; at(s, o, v); v.y += lift(s, o, v.x, v.z); pos.set([v.x, v.y, v.z], i * 3); uv.set([v.x * .16, v.z * .16], i * 2); rd.set([o, s], i * 2);
      let ao = 1 - .16 * Math.exp(-((Math.abs(o) - 6.8) ** 2)); for (const k of [c - 1, c, c + 1]) for (const t of trees[k] || []) if (Math.abs(t.s - s) < 5 && Math.abs(t.o - o) < 5) ao *= 1 - .34 * Math.exp(-((t.s - s) ** 2 + (t.o - o) ** 2) / 7); // baked ambient occlusion
      col.set([ao, ao, Math.min(1, ao * 1.04)], i * 3);
    } }
    for (let r = 0; r < CH; r++) for (let m = 0; m < M - 1; m++) { const a = r * M + m, b = a + M; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = keep(new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('aRoad', new T.BufferAttribute(rd, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, ground); m.receiveShadow = true; scene.add(m); parts.push([c, m, 720]);
  }

  /* --- fir trees: skirts of needles with snow on top --- */
  const firT = canvasTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#17241f'; g.fillRect(0, 0, w, h * .38);
    for (let i = 0; i < 2300; i++) { const x = rand() * w, y = rand() * h * .8, d = 14 + rand() * 40, tip = h * (.62 + .36 * Math.abs(Math.sin(x / w * Math.PI * 13 + Math.sin(x * .1)))); if (y + d > tip) continue; const q = 20 + rand() * 40; g.strokeStyle = `rgb(${q * .62 | 0},${q * 1.12 | 0},${q * .86 | 0})`; g.lineWidth = 1.5 + rand() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rand() - .5) * 20, y + d); g.stroke(); }
    for (let i = 0; i < 620; i++) { const x = rand() * w, k = Math.abs(Math.sin(x / w * Math.PI * 13 + Math.sin(x * .1))), y = h * (.06 + rand() * (.28 + k * .42)), q = 205 + rand() * 45 | 0; g.fillStyle = `rgba(${q - 14},${q - 4},${Math.min(255, q + 8)},${.55 + rand() * .45})`; g.beginPath(); g.ellipse(x, y, 3 + rand() * 9, 2 + rand() * 5, 0, 0, 7); g.fill(); }
    g.fillStyle = '#2b211b'; g.fillRect(0, 0, 14, 12);
  }); firT.wrapS = T.RepeatWrapping;
  const firG = (() => { const parts = [], TI = tierName === 'low' ? 5 : 8; for (let i = 0; i < TI; i++) { const t = i / (TI - 1), r = 2.35 * (1 - t * .84), h = 9.4 / TI * 1.75, c = new T.ConeGeometry(r, h, 10, 1, true); const p = c.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) { const w = .82 + .3 * Math.abs(Math.sin(k * 2.7 + i)); p.setX(k, p.getX(k) * w); p.setZ(k, p.getZ(k) * w); p.setY(k, p.getY(k) - .22 * Math.sin(k * 1.9 + i)); } c.rotateY(i * 1.3); c.translate(0, 1.5 + t * 8.1, 0); const n = c.attributes.normal; for (let k = 0; k < n.count; k++) { const v = new T.Vector3(n.getX(k), n.getY(k) + .55, n.getZ(k)).normalize(); n.setXYZ(k, v.x, v.y, v.z); } parts.push(c); }
    const tr = new T.CylinderGeometry(.13, .24, 2.4, 6, 1, true); tr.translate(0, .9, 0); const u = tr.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, .012, .985); parts.push(tr); const g = keep(T.mergeGeometries(parts)); parts.forEach(p => p.dispose()); return g; })();
  const firM = keep(new T.MeshStandardMaterial({ map: firT, alphaTest: .45, side: T.DoubleSide, roughness: .9, metalness: 0 }));
  firM.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.72,.42)*.16;'); };
  const rockG = (() => { const g = keep(new T.IcosahedronGeometry(1, 2)), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .72 + .55 * fbm(x * 1.7 + 9, y * 1.7 + z * 1.3 + 9, 3); p.setXYZ(i, x * k * 1.25, y * k * .8, z * k); } g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const s = smooth(.25, .6, n.getY(i)); c.push(.13 + s * .74, .13 + s * .78, .145 + s * .82); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; })();
  const rockM = keep(new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, normalMap: snowN }));
  const o3 = new T.Object3D(), tint = new T.Color();
  for (let c = 0; c < chunks; c++) for (const [list, g, m] of [[trees[c], firG, firM], [rocks[c], rockG, rockM]]) {
    if (!list.length) continue; const im = keep(new T.InstancedMesh(g, m, list.length)); im.castShadow = im.receiveShadow = true;
    list.forEach((t, i) => { o3.position.copy(t.p); o3.rotation.set((rand() - .5) * .07, t.r, (rand() - .5) * .07); o3.scale.set(t.k, t.k * (g === firG ? .9 + rand() * .4 : 1), t.k); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); if (g === firG) im.setColorAt(i, tint.setScalar(.78 + rand() * .4)); }); im.computeBoundingSphere(); scene.add(im); parts.push([c, im, g === firG ? 560 : 260]);
  }

  /* --- frozen lakes --- */
  const mirrors = [];
  for (const [a, b, d] of lakes) {
    const mid = at((a + b) / 2, d * 60), y = Math.min(...[a, (a + b) / 2, b].map(hgtAt)) - .75, g = keep(new T.PlaneGeometry(b - a + 70, 116)), h = head((a + b) / 2);
    const place = m => { m.position.set(mid.x, y, mid.z); m.rotation.set(-Math.PI / 2, 0, Math.PI / 2 - h); scene.add(m); };
    const ice = new T.Mesh(g, keep(new T.MeshStandardMaterial({ color: new T.Color(.10, .17, .23), roughness: .1, metalness: .25, normalMap: snowN, normalScale: new T.Vector2(.06, .06) }))); place(ice); let mir = null;
    if (tier.mirror) {
      mir = keep(new T.Reflector(g, { textureWidth: 512, textureHeight: 512, multisample: 0, shader: { name: 'Ice', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uN: { value: noiseT }, uHaze: { value: HAZE } },
        vertexShader: 'uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vP; void main(){ vU=textureMatrix*vec4(position,1.); vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform sampler2D tDiffuse,uN; uniform vec3 uHaze; varying vec4 vU; varying vec3 vP; void main(){ vec3 n=texture2D(uN,vP.xz*.05).rgb; vec4 u=vU; u.xy+=(n.rg-.5)*.05*u.w; vec3 r=texture2DProj(tDiffuse,u).rgb; vec3 e=cameraPosition-vP; float d=length(e), f=pow(1.-abs(e.y/d),4.); float crack=1.-smoothstep(.0,.012,abs(texture2D(uN,vP.xz*.021).r-.5)); vec3 ice=mix(vec3(.09,.17,.24),vec3(.72,.80,.90),smoothstep(.5,.72,texture2D(uN,vP.xz*.017).g)*.75+crack*.3); vec3 c=mix(ice,r,.25+.65*f); c=mix(c,uHaze,1.-exp(-d*d*.0024*.0024)); gl_FragColor=vec4(c,1.); }' } })); place(mir); ice.visible = false;
    }
    mirrors.push([ice, mir, a, b]);
  }

  /* --- cars --- */
  const uCar = { value: tier.post ? 0 : 1 };
  const noAlpha = m => { const o = m.onBeforeCompile; m.onBeforeCompile = s => { if (o) o(s); s.uniforms.uCar = uCar; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCar;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=uCar;'); }; m.customProgramCacheKey = () => 'car' + (m.userData.k || ''); return keep(m); }; // alpha 0 tells the blur pass: this is the car, keep it sharp
  const std = (c, r, me, x) => new T.MeshStandardMaterial({ color: new T.Color(c), roughness: r, metalness: me, ...x });
  const dark = noAlpha(std('#0b0d10', .62, .1)), glass = noAlpha(std('#0a1016', .06, .55)), chrome = noAlpha(std('#aab2ba', .22, .95)), red = noAlpha(std('#7a0603', .3, 0, { emissive: new T.Color(1, .012, .008), emissiveIntensity: 1.15 })), white = noAlpha(std('#e9edf2', .45, .05)), tyre = noAlpha(std('#111214', .9, 0));
  const slab = (pts, w, bev, holes) => { const s = new T.Shape(); pts.forEach((p, i) => p.length === 2 ? (i ? s.lineTo(...p) : s.moveTo(...p)) : s.absarc(p[0], p[1], p[2], p[3], p[4], true)); const g = new T.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -(w / 2 - bev)); g.rotateY(Math.PI / 2); return g; }; // profile: x forward, y up
  const box = (w, h, d, x, y, z, rx = 0) => { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); if (rx) g.rotateX(rx); g.translate(x, y, z); return g; };
  const cyl = (r, l, x, y, z, n = 14, axis = 'x') => { const g = new T.CylinderGeometry(r, r, l, n).toNonIndexed(); if (axis === 'x') g.rotateZ(Math.PI / 2); else g.rotateX(Math.PI / 2); g.translate(x, y, z); return g; };
  const merge = a => { const b = a.map(g => g.index ? g.toNonIndexed() : g); b.forEach(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); }); return keep(T.mergeGeometries(b)); };
  // -z is forward, so the rear of the car (+z) faces the camera
  const G = {
    body: merge([slab([[-2.0, .42], [-2.06, .66], [-1.98, 1.0], [-1.72, 1.06], [.62, 1.03], [1.5, .9], [1.98, .74], [2.05, .42], [1.72, .33], [1.29, .36, .42, 0, Math.PI], [.8, .3], [-.86, .3], [-1.29, .36, .42, 0, Math.PI], [-1.75, .36]], 1.84, .09),
      slab([[-1.86, 1.0], [-1.33, 1.46], [-1.1, 1.52], [.02, 1.52], [.22, 1.47], [.98, .98]], 1.5, .1),
      box(1.66, .05, .36, 0, 1.79, 1.86, .12), box(.04, .3, .46, -.85, 1.72, 1.86), box(.04, .3, .46, .85, 1.72, 1.86), box(.5, .12, .55, 0, 1.60, .35), box(.22, .13, .12, -1.0, 1.1, -.62), box(.22, .13, .12, 1.0, 1.1, -.62),
      ...[-1, 1].flatMap(k => [box(.1, .1, 1.04, k * .92, .84, 1.29), box(.1, .1, 1.04, k * .92, .84, -1.29)])]),
    dark: merge([box(1.78, .24, .2, 0, .44, 2.12), box(1.66, .23, .05, 0, .90, 2.135), box(1.78, .2, .2, 0, .42, -2.1), box(1.7, .14, 3.9, 0, .27, 0), box(1.72, .22, .14, 0, .25, 2.12), box(1.68, .02, .3, 0, 1.76, 1.86), box(.05, .3, .1, -.5, 1.66, 1.7), box(.05, .3, .1, .5, 1.66, 1.7), box(.40, .44, .03, -.72, .30, 1.86, .1), box(.40, .44, .03, .72, .30, 1.86, .1), cyl(.012, .62, -.42, 1.8, .8, 5, 'z')]),
    glass: merge([(() => { const g = new T.PlaneGeometry(1.28, .52).toNonIndexed(); g.rotateX(-.80); g.translate(0, 1.30, 1.735); return g; })(), (() => { const g = new T.PlaneGeometry(1.3, .78).toNonIndexed(); g.rotateY(Math.PI); g.rotateX(.99); g.translate(0, 1.32, -.76); return g; })(), ...[-1, 1].flatMap(k => [box(.02, .33, .72, k * .755, 1.30, -.2), box(.02, .33, .66, k * .755, 1.30, .62)])]),
    red: merge([box(.38, .15, .06, -.62, .91, 2.15), box(.38, .15, .06, .62, .91, 2.15), box(.42, .035, .04, 0, 1.585, 1.44)]),
    chrome: merge([cyl(.055, .24, .52, .31, 2.16, 14, 'z'), cyl(.055, .24, .39, .31, 2.16, 14, 'z'), ...[-.62, .62].map(x => cyl(.13, .06, x, .74, -2.16, 16, 'z')), ...[-.3, .3].map(x => cyl(.11, .1, x, .88, -2.1, 16, 'z'))]),
    white: merge([box(.34, .012, 1.0, -.26, 1.627, -.55), box(.34, .012, 1.0, .26, 1.627, -.55), ...[-1, 1].map(k => box(.012, .30, 1.0, k * .925, .7, 0))]),
    tyre: merge([cyl(.36, .30, 0, 0, 0, 22)]), rim: merge([cyl(.22, .315, 0, 0, 0, 8), ...[0, 1, 2].map(i => { const g = box(.32, .055, .44, 0, 0, 0); g.rotateX(i * Math.PI / 3); return g; })])
  };
  const plate = n => canvasTex(256, 80, (g, w, h) => { g.fillStyle = '#f2f4f6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b3f9c'; g.fillRect(0, 0, 30, h); g.fillStyle = '#11161b'; g.font = '800 62px BarlowC, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w / 2 + 14, h / 2 + 4); });
  const plateG = keep(new T.PlaneGeometry(.52, .165)), blobT = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, 'rgba(6,11,22,1)'); r.addColorStop(.6, 'rgba(6,11,22,.8)'); r.addColorStop(1, 'rgba(8,14,26,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), blobM = keep(new T.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })), blobG = keep(new T.PlaneGeometry(3.3, 6.3));
  function car(color, name) {
    const g = new T.Group(), body = new T.Group(), paint = std(color, .3, .35, {}); paint.userData.k = 'paint';
    paint.onBeforeCompile = s => { s.uniforms.uN = { value: noiseT }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; uniform sampler2D uN; float kDirt;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float n=texture2D(uN,vO.zy*.45+vO.x*.31).r*.6+texture2D(uN,vO.xy*1.7+vO.z*.7).g*.4; kDirt=smoothstep(.50,.62,n+(.72-vO.y)*.30+vO.z*.022); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.92),kDirt*.85); }').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.9,kDirt);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metalness*(1.-kDirt);'); };
    noAlpha(paint);
    for (const [k, m] of [['body', paint], ['dark', dark], ['glass', glass], ['red', red], ['chrome', chrome], ['white', white]]) { const x = new T.Mesh(G[k], m); x.castShadow = k === 'body'; x.receiveShadow = k === 'body'; body.add(x); }
    const pl = new T.Mesh(plateG, noAlpha(std('#ffffff', .5, 0, { map: plate(name) }))); pl.material.userData.k = 'plate'; pl.position.set(0, .70, 2.155); body.add(pl); g.add(body);
    const wheels = [[-.83, -1.29], [.83, -1.29], [-.83, 1.29], [.83, 1.29]].map(([x, z], i) => { const h = new T.Group(), w = new T.Group(); w.add(new T.Mesh(G.tyre, tyre), new T.Mesh(G.rim, chrome)); w.children[0].castShadow = true; h.add(w); h.position.set(x, .35, z); h.rotation.order = 'YXZ'; g.add(h); return { h, w, front: i < 2 }; });
    const blob = new T.Mesh(blobG, blobM); blob.rotation.x = -Math.PI / 2; blob.position.y = .03; g.add(blob); scene.add(g); return { g, body, wheels };
  }
  const me = car('#e0441a', 'B1'), foes = [['#2f6fd0', 'HH 7'], ['#e8c21c', 'M 22'], ['#23945a', 'K 11'], ['#d8dde3', 'L 45'], ['#8a3fc4', 'S 80']].map(a => car(...a));
  const vA = new T.Vector3(), vB = new T.Vector3();
  const put = (c, s, x, yaw, wheel, roll, bounce, dt) => {
    at(s, x, c.g.position); c.g.position.y += .0; const h = head(s), slope = (hgtAt(s + 1.3) - hgtAt(s - 1.3)) / 2.6; c.g.rotation.order = 'YXZ'; c.g.rotation.set(Math.atan(slope), -h - yaw, 0);
    c.body.rotation.z += (roll - c.body.rotation.z) * Math.min(1, dt * 9); c.body.position.y = bounce; c.body.rotation.x = bounce * .35;
    for (const w of c.wheels) { w.w.rotation.x = -wheel % 6.2832; if (w.front) w.h.rotation.y = clamp(yaw * 1.3, -.5, .5); }
  };

  /* --- gates with the three answers --- */
  const poleM = keep(std('#20262e', .5, .4)), signs = [], font = "800 78px BarlowC, 'Barlow Condensed', sans-serif";
  const gate = (s, finish) => {
    const g = new T.Group(), p = at(s, 0); g.position.copy(p); g.rotation.y = -head(s);
    const bar = new T.Mesh(keep(T.mergeGeometries([box(.26, 7, .26, -5.9, 3.0, 0), box(.26, 7, .26, 5.9, 3.0, 0), box(12.1, .22, .3, 0, 6.35, 0), box(12.1, .16, .3, 0, 4.42, 0), box(.1, 1.9, .2, -1.7, 5.4, 0), box(.1, 1.9, .2, 1.7, 5.4, 0)])), poleM); bar.castShadow = true; g.add(bar);
    if (finish) { const t = canvasTex(1024, 180, (c, w, h) => { for (let x = 0; x < 26; x++) for (let y = 0; y < 4; y++) { c.fillStyle = (x + y) % 2 ? '#fff' : '#111'; c.fillRect(x * 40, y * 45, 40, 45); } c.fillStyle = '#e0441a'; c.fillRect(270, 18, 484, 144); c.fillStyle = '#fff'; c.font = "800 120px BarlowC, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L('ZIEL', 'FINISH'), w / 2, h / 2 + 8); }); const m = new T.Mesh(keep(new T.PlaneGeometry(11.6, 1.8)), keep(new T.MeshBasicMaterial({ map: t, fog: true }))); m.position.set(0, 5.4, .2); g.add(m); }
    scene.add(g); return g;
  };
  gate(START + (count - 1) * GAP + 110, true);
  const sg = keep(new T.PlaneGeometry(3.28, 1.68)), slots = [0, 1].map(() => { const g = gate(START, false); g.visible = false; const s = [0, 1, 2].map(i => { const c = document.createElement('canvas'); c.width = 384; c.height = 196; const t = keep(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(sg, keep(new T.MeshBasicMaterial({ map: t }))); m.position.set((i - 1) * LANE, 5.39, .2); g.add(m); return { c, t, m }; }); return { g, s, n: -1 }; });
  const paintSign = (s, txt, bg, fg) => { const g = s.c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 384, 196); g.strokeStyle = fg; g.globalAlpha = .35; g.lineWidth = 8; g.strokeRect(9, 9, 366, 178); g.globalAlpha = 1; g.fillStyle = fg; g.font = font; let k = Math.min(1, 340 / g.measureText(txt).width); g.font = font.replace('78', Math.floor(78 * k)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 192, 104); s.t.needsUpdate = true; };
  const AC3 = { der: '#2f78e0', die: '#e04848', das: '#1f9a63' };
  W.setGate = (n, s, q) => { const o = slots[n % 2]; o.n = n; o.q = q; o.sel = -1; o.g.visible = true; at(s, 0, o.g.position); o.g.rotation.y = -head(s); o.s.forEach((x, i) => paintSign(x, q.opts[i], q.arts ? AC3[q.opts[i]] : '#f3f7fa', q.arts ? '#ffffff' : '#0b2b3a')); };
  W.pickLane = (n, l) => { const o = slots[((n % 2) + 2) % 2]; if (o.n !== n || o.sel === l) return; o.s.forEach((x, i) => { if (i === l || i === o.sel) paintSign(x, o.q.opts[i], i === l ? '#ffcf24' : o.q.arts ? AC3[o.q.opts[i]] : '#f3f7fa', i === l ? '#0b2b3a' : o.q.arts ? '#ffffff' : '#0b2b3a'); }); o.sel = l; };
  W.passGate = (n, right, lane, ok) => { const o = slots[n % 2]; burst = ok ? 0 : 46; };

  /* --- particles: spray from the wheels, and falling snow --- */
  const PN = 340, pp = new Float32Array(PN * 3), pa = new Float32Array(PN * 2), pv = Array.from({ length: PN }, () => ({ x: 0, y: 0, z: 0, l: 0, m: 1 })); let pi = 0, burst = 0, emit = 0;
  const pg = keep(new T.BufferGeometry()); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('aS', new T.BufferAttribute(pa, 2));
  const pBlend = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };
  const uH = { value: 800 };
  const spray = new T.Points(pg, keep(new T.ShaderMaterial({ ...pBlend, uniforms: { t: { value: dotT }, uH }, vertexShader: 'attribute vec2 aS; varying float vA; uniform float uH; void main(){ vA=aS.y; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=min(aS.x*uH/-p.z,260.); }', fragmentShader: 'varying float vA; uniform sampler2D t; void main(){ gl_FragColor=vec4(vec3(.93,.93,.97),texture2D(t,gl_PointCoord).a*vA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }))); spray.frustumCulled = false; scene.add(spray);
  const throwSnow = (x, y, z, vx, vy, vz, l, s) => { const i = pi = (pi + 1) % PN, q = pv[i]; pp[i * 3] = x; pp[i * 3 + 1] = y; pp[i * 3 + 2] = z; q.x = vx; q.y = vy; q.z = vz; q.l = q.m = l; pa[i * 2] = s; };
  const FN = tier.snow, fp = new Float32Array(FN * 3); for (let i = 0; i < FN * 3; i++) fp[i] = rand();
  const fg = keep(new T.BufferGeometry()); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); const uT = { value: 0 }, uC = { value: new T.Vector3() };
  const flakes = new T.Points(fg, keep(new T.ShaderMaterial({ ...pBlend, uniforms: { t: { value: dotT }, uH, uT, uC }, vertexShader: 'uniform float uH,uT; uniform vec3 uC; varying float vA; void main(){ vec3 b=vec3(44.,18.,60.); vec3 p=position*b+vec3(sin(uT*.7+position.y*40.)*1.2,-uT*2.1,uT*.8); p=mod(p-uC,b)-b*.5+uC; vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp((.035+position.x*.045)*uH/-m.z,1.2,26.); vA=smoothstep(1.2,4.,-m.z)*.75; }', fragmentShader: 'varying float vA; uniform sampler2D t; void main(){ gl_FragColor=vec4(vec3(1.,.97,.94),texture2D(t,gl_PointCoord).a*vA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }))); flakes.frustumCulled = false; scene.add(flakes);

  /* --- last pass: motion blur, sun shafts, glow, colour grade --- */
  let rt = null; const quad = new T.Scene(), qcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), prevVP = new T.Matrix4(), VP = new T.Matrix4();
  const post = keep(new T.ShaderMaterial({ depthTest: false, depthWrite: false, defines: { TAPS: tier.taps || 6 }, uniforms: { tS: { value: null }, tD: { value: null }, uInv: { value: new T.Matrix4() }, uPrev: { value: prevVP }, uSun: { value: new T.Vector3() }, uBlur: { value: 0 }, uTurbo: { value: 0 }, uA: { value: 1 }, uT },
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D tS,tD; uniform mat4 uInv,uPrev; uniform vec3 uSun; uniform float uBlur,uTurbo,uA,uT;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    float rnd(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec4 c0=texture2D(tS,v); vec3 c=c0.rgb; float j=rnd(gl_FragCoord.xy);
      if(c0.a>.5){ float d=texture2D(tD,v).r; vec4 w=uInv*vec4(vec3(v,d)*2.-1.,1.); w/=w.w; vec4 p=uPrev*w; vec2 vel=(v-(p.xy/p.w*.5+.5))*uBlur; float l=length(vel); vel*=min(1.,.05/max(l,1e-5)); float n=1.;
        for(int i=1;i<=TAPS;i++){ vec2 u=v+vel*((float(i)-j)/float(TAPS)-.5)*1.6; vec4 s=texture2D(tS,u); if(s.a>.5){ c+=min(s.rgb,vec3(6.)); n+=1.; } } c/=n; }
      if(uSun.z>0.){ vec2 dl=(uSun.xy-v)/float(TAPS+4); vec2 u=v+dl*j; float g=0., k=1.; for(int i=0;i<TAPS+4;i++){ vec3 s=texture2D(tS,u).rgb; g+=smoothstep(.95,2.6,dot(s,vec3(.3,.55,.15)))*k; k*=.93; u+=dl; } vec2 q=(uSun.xy-v)*vec2(uA,1.); c+=vec3(1.,.74,.47)*g/float(TAPS+4)*.34*uSun.z*exp(-dot(q,q)*1.6); }
      c*=1.02; float y=dot(c,vec3(.25,.6,.15)); c=mix(c,c*vec3(.86,.95,1.14),smoothstep(.55,.0,y)*.7); c=mix(c,c*vec3(1.07,1.,.92),smoothstep(.4,1.4,y));
      c=aces(c*.80); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.24); c=mix(c,c*c*(3.-2.*c),.45);
      vec2 q=v-.5; c*=1.-dot(q,q)*(.42+uTurbo*.6); c=pow(max(c,0.),vec3(1./2.2)); c+=(j-.5)*.012; gl_FragColor=vec4(c,1.); }` }));
  quad.add(new T.Mesh(keep(new T.PlaneGeometry(2, 2)), post)); quad.children[0].frustumCulled = false;

  /* --- size, drawing, clean-up --- */
  let scale = 1, w = 0, h = 0;
  const size = () => {
    const r = cv.parentNode ? cv.parentNode.getBoundingClientRect() : { width: 0 }; if (!r.width) return; w = r.width; h = r.height; const k = Math.min(tier.px, window.devicePixelRatio || 1) * scale; ren.setPixelRatio(k); ren.setSize(w, h, false); cam.aspect = w / h; uH.value = h * k * .9; post.uniforms.uA.value = w / h;
    if (rt) { rt.depthTexture.dispose(); rt.dispose(); rt = null; }
    if (tier.post) { rt = new T.WebGLRenderTarget(Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k)), { type: T.HalfFloatType, samples: tier.msaa }); rt.depthTexture = new T.DepthTexture(rt.width, rt.height, T.UnsignedIntType); post.uniforms.tS.value = rt.texture; post.uniforms.tD.value = rt.depthTexture; }
  };
  window.addEventListener('resize', size); size();
  let drop = 0;
  W.simpler = () => {
    drop++;
    if (drop <= 2) scale *= .8;
    else if (drop === 3) { mirrors.forEach(m => { if (m[1]) { m[1].visible = false; m[0].visible = true; } }); tier.mirror = false; tier.msaa = 0; tier.px = 1; scale = .85; }
    else if (drop === 4) { tier.post = false; uCar.value = 1; ren.toneMapping = T.ACESFilmicToneMapping; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
    else if (drop === 5) { light.castShadow = false; }
    else return;
    if (S.set.gfx === 'auto' && drop >= 3) { S.set.gfxDrop = drop >= 4 ? 'low' : 'mid'; save(); }
    size();
  };
  let camX = 0, clock = 0, first = true;
  W.render = (st, dt) => {
    clock += dt; for (const [c, o, far] of parts) { const a = (c * CH - back) * STEP - st.s; o.visible = a < far && a > -CH * STEP - 30; } uT.value = clock; if (!w) { size(); if (!w) return; }
    const bump = k => st.v > 2 ? (Math.sin(clock * 31 + k) + Math.sin(clock * 47 + k * 2)) * .007 * Math.min(1.6, st.v / 30) * (st.slow > 0 ? 3 : 1) : 0;
    put(me, st.s, st.x, st.yaw, st.wheel, clamp(-st.lat * .012, -.09, .09), bump(0), dt);
    st.rivals.forEach((r, i) => { const near = Math.abs(r.s - st.s) < 330; foes[i].g.visible = near && r.s < len - 30; if (near) put(foes[i], r.s, r.x, r.yaw, r.wheel, -r.yaw * .2, bump(i + 1), dt); });
    // camera on a soft spring behind the car
    camX += (st.x * .78 - camX) * Math.min(1, dt * 5); const turbo = st.boost > 0 ? 1 : 0; W.tb = (W.tb || 0) + (turbo - (W.tb || 0)) * Math.min(1, dt * 4);
    const tall = clamp(h / w, .5, 2.2), dist = 6.6 + tall * 1.15 + W.tb * .8; at(st.s - dist, camX, vA); vA.y = Math.max(vA.y, hgtAt(st.s)) + 2.0 + tall * .42; at(st.s + 13, camX * .72, vB); vB.y += 1.55 - tall * .1;
    if (st.shake > 0) { vA.x += (Math.random() - .5) * st.shake * .5; vA.y += (Math.random() - .5) * st.shake * .4; }
    cam.position.copy(vA); cam.up.set(Math.sin(W.bend(st.s) * 7), 1, 0).normalize(); cam.lookAt(vB); cam.fov = 53 + st.v * .12 + W.tb * 8; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); sky.position.copy(vA); W.mount.position.set(vA.x, -10, vA.z);
    // sun and shadow box follow the car, moved in whole shadow pixels so the edges stay calm
    at(st.s + 22, 0, vB); const tx = tier.shadow ? 80 / tier.shadow * 4 : 1; vB.set(Math.round(vB.x / tx) * tx, vB.y, Math.round(vB.z / tx) * tx); light.target.position.copy(vB); light.position.copy(vB).addScaledVector(sun, 130); light.target.updateMatrixWorld();
    uniSun.value.copy(sun).transformDirection(cam.matrixWorldInverse);
    // particles
    if (dt > 0) {
      const hd = head(st.s) + st.yaw, fx = Math.sin(hd), fz = -Math.cos(hd), rx = Math.cos(hd), rz = Math.sin(hd), c = me.g.position;
      emit += st.spray * dt * 95; while (emit > 1) { emit--; const k = Math.random() < .5 ? -.8 : .8; throwSnow(c.x - fx * 1.5 + rx * k, c.y + .12, c.z - fz * 1.5 + rz * k, fx * st.v * .45 + rx * (k * 1.6 - st.lat * .25) + (Math.random() - .5) * 2, 1.1 + Math.random() * 2.3, fz * st.v * .45 + rz * (k * 1.6 - st.lat * .25) + (Math.random() - .5) * 2, .55 + Math.random() * .5, .22 + Math.random() * .3); }
      while (burst > 0) { burst--; throwSnow(c.x + fx * 1.6 + rx * (Math.random() - .5) * 2.4, c.y + .3, c.z + fz * 1.6 + rz * (Math.random() - .5) * 2.4, fx * st.v * .8 + (Math.random() - .5) * 7, 2 + Math.random() * 5, fz * st.v * .8 + (Math.random() - .5) * 7, .7 + Math.random() * .6, .4 + Math.random() * .7); }
      st.rivals.forEach((r, i) => { if (foes[i].g.visible && r.s > st.s && r.s - st.s < 110 && r.v > 8 && Math.random() < dt * 22) { const p = foes[i].g.position, a = head(r.s); throwSnow(p.x - Math.sin(a) * 1.8 + (Math.random() - .5) * 1.6, p.y + .2, p.z + Math.cos(a) * 1.8, Math.sin(a) * r.v * .5, 1.5 + Math.random() * 1.5, -Math.cos(a) * r.v * .5, .9, .5 + Math.random() * .5); } });
      for (let i = 0; i < PN; i++) { const q = pv[i]; if (q.l <= 0) { pa[i * 2 + 1] = 0; continue; } q.l -= dt; q.y -= 6 * dt; const f = Math.exp(-dt * 1.6); q.x *= f; q.z *= f; pp[i * 3] += q.x * dt; pp[i * 3 + 1] += q.y * dt; pp[i * 3 + 2] += q.z * dt; pa[i * 2] += dt * .9; pa[i * 2 + 1] = Math.max(0, q.l / q.m) * .5; }
      pg.attributes.position.needsUpdate = pg.attributes.aS.needsUpdate = true;
    }
    uC.value.copy(cam.position).add(vA.set(0, 0, 0)); for (const [ice, mir, a, b] of mirrors) { const on = st.s > a - 260 && st.s < b + 30; ice.visible = on && !(tier.mirror && mir); if (mir) mir.visible = on && tier.mirror; }
    if (tier.post && rt) {
      VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); if (first) { prevVP.copy(VP); first = false; }
      const u = post.uniforms; u.uInv.value.copy(VP).invert(); u.uBlur.value = dt > 0 ? clamp(.36 / 60 / dt, 0, 1) * (1 + W.tb * .8) : 0; u.uTurbo.value = W.tb;
      vA.copy(cam.position).addScaledVector(sun, 500).project(cam); const out = Math.max(Math.abs(vA.x), Math.abs(vA.y)); u.uSun.value.set(vA.x * .5 + .5, vA.y * .5 + .5, vA.z < 1 ? clamp(1.7 - out, 0, 1) : 0);
      ren.setRenderTarget(rt); ren.render(scene, cam); ren.setRenderTarget(null); ren.render(quad, qcam); prevVP.copy(VP);
    } else ren.render(scene, cam);
  };
  W.dispose = () => { window.removeEventListener('resize', size); cv.removeEventListener('webglcontextlost', lost); if (rt) { rt.depthTexture.dispose(); rt.dispose(); } junk.forEach(o => o.dispose && o.dispose()); if (light.shadow.map) light.shadow.map.dispose(); ren.dispose(); ren.forceContextLoss(); };
  return W;
}
