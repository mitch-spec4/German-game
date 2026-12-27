'use strict';
function setupCanvas(cv) {
  const fit = () => { const r = cv.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1); cv.width = r.width * k; cv.height = r.height * k; cv.w = r.width; cv.h = r.height; cv.k = k; };
  fit(); window.addEventListener('resize', fit); leave(() => window.removeEventListener('resize', fit));
  return cv.getContext('2d');
}
function loop(fn) {
  let id, last = performance.now(), on = true;
  const f = t => { if (!on) return; const dt = Math.min(.05, (t - last) / 1000); last = t; if (modalEl.hidden && !document.hidden) fn(dt); id = requestAnimationFrame(f); };
  id = requestAnimationFrame(f); leave(() => { on = false; cancelAnimationFrame(id); });
}
const Parts = () => {
  let a = [];
  return { burst(x, y, c, n = 16, v = 240) { for (let i = 0; i < n; i++) { const g = Math.random() * 6.28, s = v * (.3 + Math.random()); a.push({ x, y, vx: Math.cos(g) * s, vy: Math.sin(g) * s - 80, l: .7, c, r: 2 + Math.random() * 4 }); } },
    draw(g, dt) { a = a.filter(p => (p.l -= dt) > 0); for (const p of a) { p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = p.l / .7; g.fillStyle = p.c; g.fillRect(p.x, p.y, p.r, p.r); } g.globalAlpha = 1; } };
};
const hearts = n => icon('heart').repeat(Math.max(0, n));
const COL = { der: '#2f78e0', die: '#e04848', das: '#1f9a63' };
const quitArcade = exit => () => confirmBox('Stop here?', 'You will lose this round.', 'Stop', exit);

/* ================= Gleiswechsel: three tracks, three answers ================= */
let RN;
function runRunner({ title, make, count, city = rnd(12), done, exit }) {
  Music.start(true);
  const c = CITIES[city];
  screen(`<div class="arena" id="ar"><canvas></canvas><div class="ghud"><div class="row"><button class="chip" data-a="back" aria-label="Quit">${icon('x')}</button><span class="chip" id="rh"></span><span class="grow"></span><span class="chip" id="rc"></span><span class="chip" id="rs">0</span></div><div class="board"><b id="rq">&nbsp;</b></div><div class="lanes" id="rl"></div></div></div>`, { back: quitArcade(() => { Music.stop(); exit(); }) });
  leave(() => Music.stop());
  const cv = $('#ar canvas'), g = setupCanvas(cv), P = Parts(), sky = new Image();
  sky.src = 'data:image/svg+xml,' + encodeURIComponent(skyline(city));
  const st = RN = { lane: 1, x: 1, lives: 3, score: 0, combo: 0, n: 0, right: 0, v: 5.2, dist: 0, shake: 0, coins: 0, over: false, gate: null, wait: .9, deco: [], cash: [] };
  for (let i = 0; i < 16; i++) st.deco.push({ z: 2 + i * 1.7, side: i % 2 ? 1 : -1, off: 2.6 + Math.random() * 3.2, k: rnd(4), s: .8 + Math.random() * .7 });
  const hud = () => { $('#rh').innerHTML = hearts(st.lives); $('#rs').textContent = st.score; $('#rc').innerHTML = icon('coin') + st.coins; };
  hud();
  const spawn = () => {
    if (count && st.n >= count) return end();
    const q = make(); st.n++; st.gate = { z: 27, q };
    $('#rq').textContent = q.plain; $('#rl').innerHTML = q.opts.map((o, i) => `<div data-l="${i}" class="${q.arts ? o : ''}">${esc(o)}</div>`).join(''); mark();
    const l = rnd(3); for (let i = 0; i < 4; i++) st.cash.push({ z: 9 + i * 1.2, lane: l });
    if (q.say) speak(q.say);
  };
  const mark = () => $$('#rl div').forEach((d, i) => d.classList.toggle('sel', i === st.lane));
  const go = l => { l = clamp(l, 0, 2); if (l !== st.lane && !st.over) { st.lane = l; sfx('tap'); mark(); } };
  const end = () => { if (st.over) return; st.over = true; Music.stop(); setTimeout(() => RN === st && $('#ar') && done(st), 700); };
  const ar = $('#ar'); let sx = 0, moved = false;
  ar.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; sx = e.clientX; moved = false; const r = ar.getBoundingClientRect(); st.tap = Math.floor((e.clientX - r.left) / r.width * 3); });
  ar.addEventListener('pointermove', e => { if (sx && !moved && Math.abs(e.clientX - sx) > 34) { moved = true; go(st.lane + Math.sign(e.clientX - sx)); } });
  ar.addEventListener('pointerup', e => { if (sx && !moved) go(st.tap); sx = 0; });
  const key = e => { if (e.key === 'ArrowLeft') go(st.lane - 1); if (e.key === 'ArrowRight') go(st.lane + 1); };
  document.addEventListener('keydown', key); leave(() => document.removeEventListener('keydown', key));

  loop(dt => {
    const w = cv.w, h = cv.h; g.setTransform(cv.k, 0, 0, cv.k, 0, 0);
    if (!w) return;
    const hor = h * .47, base = h * .97, lw = Math.min(w * .33, 190), cx = w / 2 - (st.x - 1) * lw * .22;
    const px = (lane, z) => cx + lane * lw / z, py = z => hor + (base - hor) / z;
    st.x += (st.lane - st.x) * Math.min(1, dt * 13);
    if (!st.over) {
      st.dist += st.v * dt;
      if (!st.gate && (st.wait -= dt) <= 0) spawn();
      if (st.gate) {
        st.gate.z -= st.v * dt;
        if (st.gate.z <= 1.25) {
          const q = st.gate.q, ok = st.lane === q.ok, tx = px(st.x - 1, 1.3), ty = py(1.3) - 60; st.gate = null; st.wait = ok ? .35 : 1.5;
          mistake(q.key, ok); if (q.w) grade(q.w, ok); if (q.after) speak(q.after);
          $$('#rl div').forEach((d, i) => d.style.opacity = i === q.ok ? 1 : .25);
          if (ok) { st.combo++; st.right++; st.score += 10 + Math.min(10, st.combo * 2); st.v = Math.min(11.5, st.v + .16); sfx('ok'); P.burst(tx, ty, '#ffcf24', 22); if (st.combo % 5 === 0) toast(st.combo + '× Kombo!'); }
          else { st.combo = 0; st.lives--; st.v = Math.max(5, st.v - .8); st.shake = .4; sfx('hit'); buzz(150); P.burst(tx, ty, '#ff5a4e', 30); if (st.lives <= 0) end(); }
          hud();
        }
      }
      for (const k of st.cash) { k.z -= st.v * dt; if (k.z < 1.35 && !k.d) { k.d = 1; if (k.lane === st.lane) { st.coins++; sfx('coin'); hud(); } } }
      st.cash = st.cash.filter(k => !k.d);
    }
    g.save(); if (st.shake > 0) { st.shake -= dt; g.translate((Math.random() - .5) * 16, (Math.random() - .5) * 10); }
    g.fillStyle = c.b; g.fillRect(-20, -20, w + 40, hor + 30);
    if (sky.complete && sky.naturalWidth) { const sw = Math.max(w * 1.15, hor * 1.6), sh = sw / 3; g.drawImage(sky, (w - sw) / 2 - (st.x - 1) * 12, hor - sh, sw, sh); }
    const gr = g.createLinearGradient(0, hor, 0, h); gr.addColorStop(0, '#6f9c57'); gr.addColorStop(1, '#3f7440'); g.fillStyle = gr; g.fillRect(-20, hor, w + 40, h - hor + 20);
    // ballast, sleepers, rails
    for (let l = -1; l <= 1; l++) {
      g.fillStyle = '#8b8378'; g.beginPath(); g.moveTo(px(l - .44, 40), py(40)); g.lineTo(px(l + .44, 40), py(40)); g.lineTo(px(l + .44, .8), py(.8)); g.lineTo(px(l - .44, .8), py(.8)); g.fill();
    }
    const off = st.dist * 1.6 % 1; g.fillStyle = '#5a4433';
    for (let i = 26; i >= 0; i--) { const z = .85 + (i + 1 - off) / 1.6; if (z < .8) continue; const y = py(z), th = Math.max(1, 13 / z); for (let l = -1; l <= 1; l++) g.fillRect(px(l - .37, z), y - th, lw * .74 / z, th); }
    g.fillStyle = '#dfe7ea';
    for (let l = -1; l <= 1; l++) for (const s of [-.25, .25]) { g.beginPath(); g.moveTo(px(l + s, 40), py(40)); g.lineTo(px(l + s + .035, .8), py(.8)); g.lineTo(px(l + s - .035, .8), py(.8)); g.fill(); }
    const things = [];
    for (const d of st.deco) { if (!st.over) d.z -= st.v * dt; if (d.z < .9) { d.z += 27; d.off = 2.6 + Math.random() * 3.2; } things.push([d.z, () => deco(g, px(d.side * d.off, d.z), py(d.z), 70 * d.s / d.z, d.k)]); }
    for (const k of st.cash) things.push([k.z, () => { const r = 15 / k.z, x = px(k.lane - 1, k.z), y = py(k.z) - r * 2; g.fillStyle = '#b88f00'; g.beginPath(); g.ellipse(x, y, r * Math.abs(Math.cos(st.dist + k.z)) + 1, r, 0, 0, 7); g.fill(); g.fillStyle = '#ffcf24'; g.beginPath(); g.ellipse(x, y, r * .75 * Math.abs(Math.cos(st.dist + k.z)) + 1, r * .75, 0, 0, 7); g.fill(); }]);
    if (st.gate) things.push([st.gate.z, () => gate(g, st.gate, px, py, lw)]);
    things.sort((a, b) => b[0] - a[0]).forEach(t => t[1]());
    trainBack(g, px(st.x - 1, 1.3), py(1.3), lw * .60, (st.lane - st.x) * .16, st.dist);
    P.draw(g, dt); g.restore();
  });
}
function deco(g, x, y, s, k) {
  if (k < 3) { g.fillStyle = '#5b4030'; g.fillRect(x - s * .06, y - s * .4, s * .12, s * .4); g.fillStyle = ['#2f6b3a', '#3d8246', '#255c3b'][k]; if (k === 1) { g.beginPath(); g.arc(x, y - s * .85, s * .5, 0, 7); g.fill(); } else for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - s * (.5 - i * .1), y - s * (.3 + i * .42)); g.lineTo(x + s * (.5 - i * .1), y - s * (.3 + i * .42)); g.lineTo(x, y - s * (1.05 + i * .36)); g.fill(); } }
  else { g.fillStyle = '#f3e7d2'; g.fillRect(x - s * .6, y - s * .8, s * 1.2, s * .8); g.fillStyle = '#a8422f'; g.beginPath(); g.moveTo(x - s * .75, y - s * .8); g.lineTo(x, y - s * 1.4); g.lineTo(x + s * .75, y - s * .8); g.fill(); g.fillStyle = '#33566a'; g.fillRect(x - s * .35, y - s * .6, s * .22, s * .25); g.fillRect(x + s * .1, y - s * .6, s * .22, s * .25); }
}
function gate(g, gt, px, py, lw) {
  const z = gt.z, y = py(z), s = 1 / z, x0 = px(-1.55, z), x1 = px(1.55, z), top = y - lw * 1.15 * s;
  g.fillStyle = '#33464f'; g.fillRect(x0, top, 10 * s, y - top); g.fillRect(x1 - 10 * s, top, 10 * s, y - top); g.fillRect(x0, top, x1 - x0, 12 * s);
  gt.q.opts.forEach((o, i) => {
    const bw = lw * .88 * s, bh = lw * .4 * s, x = px(i - 1, z) - bw / 2, by = top + 12 * s;
    g.fillStyle = gt.q.arts ? COL[o] : '#fff'; g.fillRect(x, by, bw, bh); g.strokeStyle = gt.q.arts ? '#fff' : '#0a2430'; g.lineWidth = Math.max(1, 4 * s); g.strokeRect(x, by, bw, bh);
    let f = lw * .22 * s; g.font = `800 ${f}px BarlowC`; const m = g.measureText(o).width; if (m > bw * .9) { f *= bw * .9 / m; g.font = `800 ${f}px BarlowC`; }
    g.fillStyle = gt.q.arts ? '#fff' : '#0a2430'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (f > 3) g.fillText(o, x + bw / 2, by + bh / 2);
  });
}
function trainBack(g, x, y, w, tilt, d) {
  const [, a, b] = SKINS[S.skin], h = w * 1.15; g.save(); g.translate(x, y + Math.sin(d * 5) * 1.5); g.rotate(tilt);
  g.fillStyle = '#0006'; g.beginPath(); g.ellipse(0, 2, w * .6, w * .1, 0, 0, 7); g.fill();
  g.fillStyle = '#0b1c24'; g.fillRect(-w * .36, -h * .12, w * .72, h * .12);
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r * .4); g.arcTo(x, y + h, x, y, r * .4); g.arcTo(x, y, x + w, y, r); g.fill(); };
  g.fillStyle = a; rr(-w / 2, -h, w, h * .92, w * .2); g.fillStyle = b; g.fillRect(-w / 2, -h * .43, w, h * .09);
  g.fillStyle = '#0a2430'; rr(-w * .38, -h * .86, w * .76, h * .34, w * .08); g.fillStyle = '#ffffff30'; g.beginPath(); g.moveTo(-w * .3, -h * .55); g.lineTo(-w * .1, -h * .84); g.lineTo(w * .06, -h * .84); g.lineTo(-w * .14, -h * .55); g.fill();
  g.fillStyle = '#ff4d3d'; g.shadowColor = '#ff4d3d'; g.shadowBlur = 14; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * w * .35, -h * .23, w * .06, 0, 7); g.fill(); } g.shadowBlur = 0;
  g.fillStyle = '#ffcf24'; g.font = `800 ${w * .15}px BarlowC`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B1', 0, -h * .69); g.restore();
}

/* ================= Wortsturm: words fall on the station ================= */
let WS;
function runStorm({ title, words, count, city = rnd(12), done, exit }) {
  Music.start();
  const c = CITIES[city];
  screen(`<div class="arena" id="ar"><canvas></canvas><div class="ghud"><div class="row"><button class="chip" data-a="back" aria-label="Quit">${icon('x')}</button><span class="chip" id="rh"></span><span class="grow"></span><button class="chip" data-a="blitz" id="wb" disabled>${icon('bolt')}<span></span></button><span class="chip" id="rs">0</span></div></div><div class="pick" id="wp"></div></div>`, { back: quitArcade(() => { Music.stop(); exit(); }) });
  leave(() => Music.stop());
  const cv = $('#ar canvas'), g = setupCanvas(cv), P = Parts(), sky = new Image(); sky.src = 'data:image/svg+xml,' + encodeURIComponent(skyline(city));
  let bag = [];
  const st = WS = { lives: 3, score: 0, combo: 0, right: 0, made: 0, coins: 0, blitz: 0, over: false, fall: [], next: .3, target: null, beam: null, shake: 0, flash: 0, t: 0 };
  const hud = () => { $('#rh').innerHTML = hearts(st.lives); $('#rs').textContent = st.score; const b = $('#wb'); b.disabled = st.blitz < 5; b.style.opacity = st.blitz < 5 ? .55 : 1; b.style.background = st.blitz < 5 ? '' : '#8a5bff'; $('span', b).textContent = Math.min(5, st.blitz) + '/5'; };
  hud();
  const end = () => { if (st.over) return; st.over = true; Music.stop(); setTimeout(() => WS === st && $('#ar') && done(st), 800); };
  const aim = () => { const t = st.fall.reduce((a, b) => !a || b.y > a.y ? b : a, null); if (t === st.target) return; st.target = t; $('#wp').innerHTML = t ? t.q.opts.map((o, i) => `<button class="opt" data-a="shoot:${i}">${esc(o)}</button>`).join('') : ''; };
  const kill = (f, col) => { P.burst(f.x, f.y, col, 24, 300); st.fall = st.fall.filter(x => x !== f); };
  st.shoot = (i, el) => {
    const t = st.target; if (!t || st.over) return;
    const ok = i === t.q.ok; mistake(t.q.key, ok); grade(t.q.w, ok);
    if (ok) { st.right++; st.combo++; st.blitz = Math.min(5, st.blitz + 1); st.score += 10 + Math.min(10, st.combo * 2); if (st.combo % 3 === 0) st.coins++; st.beam = { x: t.x, y: t.y, l: .18 }; sfx('hit'); kill(t, '#ffcf24'); aim(); }
    else { st.combo = 0; st.blitz = Math.max(0, st.blitz - 2); t.v *= 1.7; t.bad = .4; el.classList.add('no'); el.disabled = true; sfx('no'); buzz(60); }
    hud();
  };
  st.zap = () => { if (st.blitz < 5) return; st.blitz = 0; st.flash = .3; sfx('level'); [...st.fall].forEach(f => { kill(f, '#c9b2ff'); st.score += 5; }); aim(); hud(); };
  loop(dt => {
    const w = cv.w, h = cv.h, pickH = $('#wp').offsetHeight || 150, floor = h - pickH - 6; g.setTransform(cv.k, 0, 0, cv.k, 0, 0); st.t += dt;
    if (!st.over) {
      st.next -= dt;
      if (st.next <= 0 && st.fall.length < 4 && (!count || st.made < count)) {
        if (!bag.length) bag = shuffle(words); const wd = bag.pop(); st.made++;
        const q = Q.mean(wd, 3); g.font = '800 22px BarlowC'; const bw = Math.min(w - 70, g.measureText(wd.full).width + 34);
        st.fall.push({ q, w: bw, x: bw / 2 + 24 + Math.random() * (w - bw - 48), y: 50, v: (floor - 60) / Math.max(5.2, 12 - st.right * .13), r: Math.random() * 6 });
        st.next = Math.max(1.9, 4 - st.right * .05); aim();
      }
      for (const f of [...st.fall]) { f.y += f.v * dt; if (f.y > floor - 74) { mistake(f.q.key, false); st.lives--; st.combo = 0; st.shake = .4; sfx('hit'); buzz(150); kill(f, '#ff5a4e'); toast(f.q.w.full + ' = ' + f.q.w.en); hud(); aim(); if (st.lives <= 0) { end(); break; } } }
      if (count && st.made >= count && !st.fall.length) end();
    }
    g.save(); if (st.shake > 0) { st.shake -= dt; g.translate((Math.random() - .5) * 14, (Math.random() - .5) * 10); }
    g.fillStyle = c.b; g.fillRect(-20, -20, w + 40, h + 40); if (sky.complete && sky.naturalWidth) { const sh = Math.max(floor * .55, w / 3), sw = sh * 3; g.drawImage(sky, (w - sw) / 2, floor - sh, sw, sh); }
    g.fillStyle = '#0a243066'; g.fillRect(0, 0, w, floor);
    g.strokeStyle = '#ffffff30'; g.lineWidth = 1.500; g.beginPath(); for (let i = 0; i < 42; i++) { const x = (i * 97 + st.t * 90) % (w + 60) - 30, y = (i * 173 + st.t * 640) % floor; g.moveTo(x, y); g.lineTo(x + 3, y + 18); } g.stroke();
    // station roof with Fritz
    g.fillStyle = '#d3e2e8'; g.fillRect(0, floor - 26, w, 26); g.fillStyle = '#a8422f'; g.beginPath(); g.moveTo(0, floor - 26); g.lineTo(w * .1, floor - 54); g.lineTo(w * .9, floor - 54); g.lineTo(w, floor - 26); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = '#ffe9a8'; g.fillRect(w * (.08 + i * .15), floor - 20, w * .07, 14); }
    const gx = w / 2, gy = floor - 58, t = st.target; g.save(); g.translate(gx, gy); g.rotate(t ? Math.atan2(t.y - gy, t.x - gx) + Math.PI / 2 : 0); g.fillStyle = '#33464f'; g.fillRect(-7, -30, 14, 30); g.fillStyle = '#ffcf24'; g.fillRect(-9, -36, 18, 9); g.restore(); g.fillStyle = '#33464f'; g.beginPath(); g.arc(gx, gy + 4, 17, Math.PI, 0); g.fill();
    if (st.beam) { g.strokeStyle = '#fff6b0'; g.lineWidth = 7 * st.beam.l / .18; g.beginPath(); g.moveTo(gx, gy - 30); g.lineTo(st.beam.x, st.beam.y); g.stroke(); st.beam.l -= dt; if (st.beam.l <= 0) st.beam = null; }
    for (const f of st.fall) {
      const on = f === t, y = f.y, x = f.x + Math.sin(st.t * 2 + f.r) * 3; if (f.bad > 0) f.bad -= dt;
      g.fillStyle = f.bad > 0 ? '#ff5a4e' : on ? '#ffcf24' : '#e9f5f9'; g.beginPath(); for (const [dx, r] of [[-f.w * .34, 18], [-f.w * .12, 25], [f.w * .14, 23], [f.w * .35, 17]]) { g.moveTo(x + dx + r, y - 13); g.arc(x + dx, y - 13, r, 0, 7); } g.fill(); g.fillRect(x - f.w / 2, y - 16, f.w, 34);
      g.beginPath(); g.arc(x - f.w / 2, y + 1, 17, 1.570, 4.712); g.arc(x + f.w / 2, y + 1, 17, 4.712, 1.570); g.fill();
      g.fillStyle = '#0a2430'; g.font = '800 22px BarlowC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f.q.w.full, x, y, f.w);
    }
    P.draw(g, dt); if (st.flash > 0) { g.globalAlpha = st.flash / .3; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; st.flash -= dt; } g.restore();
  });
}
A.shoot = (i, el) => WS && WS.shoot(+i, el);
A.blitz = () => WS && WS.zap();

/* ================= Boss fight ================= */
let BS;
function runBoss(city, done, exit) {
  const words = cityWords(city), gram = cityGram(city).flatMap(g => g.items), extra = city > 0 ? D.grammar.filter(g => g.city < city).flatMap(g => g.items) : [];
  const hp = city === 11 ? 16 : 11, next = () => { const r = Math.random(); return r < .5 && gram.length ? Q.gram(pick(gram)) : r < .6 && extra.length ? Q.gram(pick(extra)) : Q.word(pick(words)); };
  Music.start(true);
  BS = { city, hp, max: hp, me: 5, combo: 0, miss: 0, coins: 0, done, next, last: '' };
  screen(`<div class="game"><div class="arenaB" id="ba">${skyline(city, 'bg')}<div class="row" style="position:relative;padding:8px 10px"><button class="chip" data-a="back" aria-label="Quit">${icon('x')}</button><b class="cond grow" style="font-size:20px;text-shadow:0 1px 5px #000">${BOSSES[city][0]}</b></div>
  <div class="hp l">Fritz<div class="bar"><b id="hpm" style="width:100%"></b></div></div><div class="hp r">Boss<div class="bar"><b id="hpb" style="width:100%"></b></div></div><div id="fx">${fox('fox')}</div><div id="bx">${bossArt(city, 'bossfig')}</div></div>
  <div class="bar" style="border-radius:0;flex:none"><b id="btime" style="width:100%;transition:none"></b></div><div class="body" id="bossq"></div></div>`, { back: quitArcade(() => { Music.stop(); exit(); }) });
  leave(() => { Music.stop(); BS = null; });
  bossNext();
  loop(dt => { if (!BS || BS.lock) return; BS.t -= dt; $('#btime').style.width = Math.max(0, BS.t / BS.T * 100) + '%'; if (BS.t <= 0) bossAns(-1); });
}
function bossNext() {
  if (!$('#bossq')) return;
  let q; do q = BS.next(); while (q.key === BS.last); BS.q = q; BS.last = q.key;
  BS.T = BS.t = q.sent ? 20 : 13; BS.lock = false; BS.half = false;
  const jk = (k, i, l) => `<button data-a="joker:${k}" ${S.items[k] ? '' : 'disabled style="opacity:.4"'}>${icon(i)}${l} ${S.items[k]}</button>`;
  $('#bossq').innerHTML = promptHtml(q) + optsHtml(q, 'bans') + `<div class="jok">${jk('time', 'clock', '+10 s')}${jk('half', 'half', '50:50')}${jk('heal', 'bretzel', 'Heal')}</div>`;
  if (q.say) speak(q.say);
}
const dmg = (side, t) => { const d = document.createElement('div'); d.className = 'dmg'; d.textContent = t; d.style.cssText = side === 'r' ? 'right:80px;bottom:110px' : 'left:50px;bottom:90px;color:#ff8d80'; $('#ba').append(d); setTimeout(() => d.remove(), 900); };
const anim = (sel, c) => { const e = $(sel + ' svg'); if (!e) return; e.classList.add(c); setTimeout(() => e.classList.remove(c), 380); };
function bossAns(i) {
  if (!BS || BS.lock) return; BS.lock = true;
  const b = BS, q = b.q, ok = settle(q, i);
  $$('#bossq .opt').forEach((x, j) => x.classList.add(j === q.ok ? 'ok' : j === i ? 'no' : 'dim'));
  if (ok) { b.combo++; const crit = b.combo % 3 === 0 || b.t / b.T > .75, n = crit ? 2 : 1; b.hp -= n; b.coins++; sfx('hit'); anim('#fx', 'lunge'); setTimeout(() => { anim('#bx', 'hit'); $('#ba') && dmg('r', crit ? '−' + n + ' Volltreffer!' : '−' + n); }, 150); }
  else { b.combo = 0; b.miss++; b.me--; sfx('no'); buzz(150); anim('#fx', 'hit'); dmg('l', i < 0 ? 'Zu langsam!' : '−1'); $('#bossq .jok').outerHTML = `<div class="why no">${q.why}</div>`; }
  $('#hpb').style.width = Math.max(0, b.hp / b.max * 100) + '%'; $('#hpm').style.width = Math.max(0, b.me / 5 * 100) + '%';
  setTimeout(() => { if (BS !== b) return; if (b.hp <= 0 || b.me <= 0) { Music.stop(); b.done(b); } else if (ok) bossNext(); else { $('#bossq').insertAdjacentHTML('beforeend', '<button class="btn" style="margin-top:10px" data-a="bnext">Weiter</button>'); $('#bossq').scrollTop = 9999; } }, ok ? 900 : 500);
}
A.bans = i => bossAns(+i); A.bnext = bossNext;
A.joker = (k, el) => {
  if (BS.lock || !S.items[k] || (k === 'half' && BS.half) || (k === 'heal' && BS.me >= 5)) return;
  S.items[k]--; save(); sfx('level');
  if (k === 'time') BS.T = BS.t = BS.t + 10;
  if (k === 'heal') { BS.me = Math.min(5, BS.me + 2); $('#hpm').style.width = BS.me / 5 * 100 + '%'; }
  if (k === 'half') { BS.half = true; const bad = shuffle($$('#bossq .opt').filter((x, i) => i !== BS.q.ok)); bad.slice(0, Math.max(1, bad.length - 1)).forEach(x => { x.disabled = true; x.classList.add('dim'); }); }
  el.disabled = true; el.style.opacity = .4;
};
