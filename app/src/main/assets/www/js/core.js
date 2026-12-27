'use strict';
const D = window.DATA, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), nav = $('#nav'), modalEl = $('#modal');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const dayKey = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dayNum = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const wordById = Object.fromEntries([...D.words, ...D.ewords, ...D.swords].map(w => [w.id, w]));
const gramById = {}; [...D.grammar, ...D.egrammar].forEach(g => g.items.forEach(i => gramById[i.id] = i));

/* ---------- saved game ---------- */
const FRESH = () => ({ v: 1, xp: 0, coins: 0, streak: 0, last: '', days: {}, srs: {}, stages: {}, mist: {}, emist: {}, eunit: {}, gram: {}, best: {}, spk: { lv: '', st: {}, ph: {}, pron: {}, test: {}, sec: 0 }, exam: {}, ach: {}, items: { time: 1, half: 1, heal: 1 }, skins: ['regio'], skin: 'regio', run: null,
  set: { sound: true, music: true, slow: false, all: false, gfx: 'auto', remind: false, time: '18:00', date: '', goal: 100 } });
const merge = o => { const f = FRESH(); return { ...f, ...o, spk: { ...f.spk, ...(o.spk || {}) }, set: { ...f.set, ...(o.set || {}) }, items: { ...f.items, ...(o.items || {}) } }; };
let S = FRESH();
try { const raw = localStorage.getItem('b1'); if (raw) S = merge(JSON.parse(raw)); } catch (e) { console.warn('save unreadable', e); }
let saveT;
const saveNow = () => { clearTimeout(saveT); saveT = 0; localStorage.setItem('b1', JSON.stringify(S)); };
const save = () => { if (!saveT) saveT = setTimeout(saveNow, 300); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { saveNow(); stopSpeech(); Music.stop(); } });
window.addEventListener('pagehide', saveNow);

const levelOf = xp => Math.floor(Math.sqrt(xp / 40)) + 1, xpFor = l => (l - 1) ** 2 * 40;
function today() {
  const k = dayKey();
  if (!S.days[k]) S.days[k] = { xp: 0, rev: 0, exam: 0, game: 0 };
  return S.days[k];
}
function active() {
  const k = dayKey();
  if (S.last !== k) { S.streak = S.last === dayKey(-1) ? S.streak + 1 : 1; S.last = k; }
}
const streakNow = () => S.last === dayKey() || S.last === dayKey(-1) ? S.streak : 0;
function reward(xp, coins = 0) {
  const before = levelOf(S.xp), d = today(), goalBefore = d.xp >= S.set.goal;
  active(); S.xp += xp; S.coins += coins; d.xp += xp;
  if (!goalBefore && d.xp >= S.set.goal) { S.coins += 25; toast(L('Tagesziel geschafft!', 'Daily goal reached!') + ' +25 coins'); }
  if (levelOf(S.xp) > before) { sfx('level'); toast('Level ' + levelOf(S.xp) + '!'); }
  checkAch(); save();
}

/* ---------- spaced repetition ---------- */
const STEP = [0, 1, 2, 4, 8, 16, 35, 90];
function grade(w, ok) {
  const c = S.srs[w.id] || (S.srs[w.id] = { b: 0, due: 0, ok: 0, bad: 0 });
  if (ok) { if (c.due <= dayNum()) { c.b = Math.min(c.b + 1, 7); c.due = dayNum() + STEP[c.b]; } c.ok++; }
  else { c.b = Math.max(0, Math.min(c.b, 3) - 1); c.due = dayNum(); c.bad++; }
  today().rev++; active(); save();
}
const dueWords = (l = D.words) => l.filter(w => S.srs[w.id] && S.srs[w.id].due <= dayNum());
const known = (l = D.words) => l.filter(w => S.srs[w.id] && S.srs[w.id].b >= 3).length;
function mistake(key, ok) {
  if (!key) return;
  const box = key[0] === 'E' ? S.emist : S.mist; // English mistakes have their own book
  if (!ok) box[key] = 2; else if (box[key] && --box[key] <= 0) delete box[key];
  key = key.replace('E', '');
  if (key[0] === 'g') { const g = S.gram[key.slice(2)] || (S.gram[key.slice(2)] = [0, 0]); g[ok ? 0 : 1]++; }
  save();
}

/* ---------- sound ---------- */
let AC;
const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t = 0, d = .12, type = 'square', v = .06, to) {
  const c = ac(), o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
  g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  o.connect(g).connect(c.destination); o.start(s); o.stop(s + d);
}
const FX = {
  ok: () => { tone(660, 0, .09); tone(990, .08, .16); }, no: () => tone(200, 0, .28, 'sawtooth', .07, 90),
  tap: () => tone(420, 0, .04, 'triangle', .05), coin: () => { tone(1180, 0, .05, 'square', .035); tone(1580, .05, .1, 'square', .035); },
  level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .2)), win: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .22)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * .18, .3, 'triangle', .1)), hit: () => tone(320, 0, .18, 'sawtooth', .08, 60),
  horn: () => { tone(311, 0, .5, 'sawtooth', .04); tone(392, 0, .5, 'sawtooth', .04); }
};
const sfx = n => { if (S.set.sound) try { FX[n](); } catch (e) { } };
const Music = {
  t: 0, i: 0,
  start(fast) {
    this.stop(); if (!S.set.music) return;
    const roots = [220, 174.6, 261.6, 196], arp = [1, 1.5, 2, 2.5, 3, 2.5, 2, 1.5]; this.i = 0;
    this.t = setInterval(() => {
      const r = roots[(this.i >> 3) % 4], s = this.i % 8;
      try { if (s % 4 === 0) tone(r / 2, 0, .3, 'triangle', .06); tone(r * arp[s] * (s === 7 ? 1.122 : 1), 0, .13, 'square', .011); } catch (e) { }
      this.i++;
    }, fast ? 150 : 185);
  },
  stop() { clearInterval(this.t); this.t = 0; }
};
const buzz = ms => { if (S.set.sound && navigator.vibrate) navigator.vibrate(ms); };

/* ---------- speech: recorded clips first, then the phone's own voice ---------- */
const player = new Audio(); let speechRun = 0, speechUrl = '';
function stopSpeech() { speechRun++; player.pause(); if (window.Android) Android.stopSpeaking(); else if (window.speechSynthesis) speechSynthesis.cancel(); }
async function speakOne(clip, rate, run) {
  try {
    const r = await fetch('audio/' + D.clipFile(clip));
    if (!r.ok) throw 0;
    const b = await r.arrayBuffer();
    if (run !== speechRun) return;
    if (speechUrl) URL.revokeObjectURL(speechUrl);
    player.src = speechUrl = URL.createObjectURL(new Blob([b], { type: 'audio/ogg' }));
    player.playbackRate = rate; player.preservesPitch = true;
    await new Promise((res, rej) => { player.onended = player.onpause = res; player.onerror = rej; player.play().catch(rej); });
  } catch (e) {
    if (run !== speechRun) return;
    if (window.Android) Android.speak(clip[1], rate, clip[0][0] === 'e');
    else if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(clip[1]); u.lang = clip[0][0] === 'e' ? 'en-US' : 'de-DE'; u.rate = rate; speechSynthesis.speak(u); }
    await new Promise(r => setTimeout(r, clip[1].length * 75 / rate + 500));
  }
}
async function speak(clips, { rate, step, done } = {}) {
  stopSpeech(); const run = speechRun;
  if (!Array.isArray(clips[0])) clips = [clips];
  for (let i = 0; i < clips.length; i++) {
    if (run !== speechRun) return;
    if (step) step(i, clips.length);
    await speakOne(clips[i], rate || (S.set.slow ? .8 : 1), run);
    if (run === speechRun && i < clips.length - 1) await new Promise(r => setTimeout(r, 280));
  }
  if (run === speechRun && done) done();
}

/* ---------- screens ---------- */
const A = {}; let onLeave = [], backFn = null, english = false;
const L = (de, en) => english ? en : de; // labels follow the section you are in
const leave = f => onLeave.push(f);
function screen(html, { tab, back, keep } = {}) {
  if (!keep) { onLeave.forEach(f => f()); onLeave = []; stopSpeech(); }
  app.innerHTML = html; app.scrollTop = 0; backFn = back || null;
  nav.hidden = !tab; if (tab) { english = tab === 'english'; drawNav(tab); }
}
const topbar = (t, right = '') => `<div class="top"><button class="icon" data-a="back" aria-label="Back">${icon('back')}</button><h2>${t}</h2>${right}</div>`;
A.back = () => { sfx('tap'); if (backFn) backFn(); else A.map(); };
window.onBack = () => {
  if (!modalEl.hidden) { if (modalClose) modalClose(); return true; }
  if (backFn) { backFn(); return true; }
  if (!$('#nav .on[data-a=map]')) { A.map(); return true; }
  saveNow(); return false;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const [n, ...args] = b.dataset.a.split(':');
  if (A[n]) A[n](...args, b);
});
let modalClose = null;
function modal(html, close) { modalEl.innerHTML = `<div class="panel stack">${html}</div>`; modalEl.hidden = false; modalClose = close === undefined ? closeModal : close; }
function closeModal() { modalEl.hidden = true; modalEl.innerHTML = ''; modalClose = null; }
A.close = closeModal;
modalEl.addEventListener('click', e => { if (e.target === modalEl && modalClose) modalClose(); });
let yesFn;
function confirmBox(title, text, yes, fn) { yesFn = fn; modal(`<h2>${title}</h2><p>${text}</p><button class="btn red" data-a="yes">${yes}</button><button class="btn sec" data-a="close">Keep going</button>`); }
A.yes = () => { closeModal(); yesFn(); };
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; $('#toasts').append(d); setTimeout(() => d.remove(), 2600); }

/* ---------- achievements ---------- */
const ACH = [
  ['first', 'Erste Fahrt', 'Finish a stage', 'train', () => Object.keys(S.stages).length > 0],
  ['w50', '50 Wörter', 'Learn 50 words', 'cards', () => known() >= 50], ['w150', '150 Wörter', 'Learn 150 words', 'cards', () => known() >= 150], ['w300', '300 Wörter', 'Learn 300 words', 'cards', () => known() >= 300],
  ['s3', '3 Tage', '3-day streak', 'flame', () => S.streak >= 3], ['s7', '1 Woche', '7-day streak', 'flame', () => S.streak >= 7], ['s30', '1 Monat', '30-day streak', 'flame', () => S.streak >= 30],
  ['boss', 'Bosskiller', 'Beat your first boss', 'boss', () => D.words && CITIES.some((c, i) => S.stages[i + '-6'])],
  ['half', 'Halbe Strecke', 'Beat 6 bosses', 'boss', () => CITIES.filter((c, i) => S.stages[i + '-6']).length >= 6],
  ['berlin', 'Endstation Berlin', 'Beat the last boss', 'flag', () => !!S.stages['11-6']],
  ['run', 'Lokführer', 'Score 300 in Gleiswechsel', 'train', () => S.best.runner >= 300], ['storm', 'Sturmfest', 'Score 300 in Wortsturm', 'bolt', () => S.best.storm >= 300],
  ['talk1', 'Erste Worte', 'Speak for 1 minute', 'mic', () => S.spk.sec >= 60], ['talk60', 'Redner', 'Speak for 60 minutes', 'mic', () => S.spk.sec >= 3600], ['talkC', 'Sprachprofi', 'Pass all six speaking tests', 'chat', () => ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].every(l => S.spk.test[l] >= 60)],
  ['read', 'Lesen bestanden', 'Pass a reading exam', 'book', () => bestExam('lesen') >= 60], ['hear', 'Hören bestanden', 'Pass a listening exam', 'ear', () => bestExam('hoeren') >= 60],
  ['b1', 'B1 bereit', 'Pass all four modules', 'star', () => ['lesen', 'hoeren', 'schreiben', 'sprechen'].every(m => bestExam(m) >= 60)]
];
const bestExam = m => Math.max(0, ...D.exams.map((e, i) => (S.exam[i + '-' + m] || {}).best || 0));
function checkAch() { ACH.forEach(a => { if (!S.ach[a[0]] && a[4]()) { S.ach[a[0]] = dayKey(); S.coins += 30; toast(a[1] + ' unlocked! +30 coins'); } }); }

// Old WebViews: no gap in flex rows, so style.css uses margins instead
(() => {
  const d = document.createElement('div'); d.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute';
  d.innerHTML = '<i></i><i></i>'; document.body.appendChild(d);
  if (d.scrollHeight !== 1) document.documentElement.classList.add('nogap');
  d.remove();
})();
