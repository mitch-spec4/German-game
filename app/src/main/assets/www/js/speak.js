'use strict';
/* ---------- speaking course A1 to C2 ---------- */
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const LV_CAN = { A1: 'Introduce yourself, shop, ask the way', A2: 'Travel, doctor, flat, talk about the past', B1: 'Give opinions, plan, present, tell stories', B2: 'Discuss, negotiate, describe data', C1: 'Give talks, chair meetings, handle nuance', C2: 'Persuade, debate, joke and narrate freely' };
const LV_WORDS = { A1: 25, A2: 45, B1: 70, B2: 90, C1: 100, C2: 110 }; // words for a full free talk
const unitById = Object.fromEntries(D.sunits.map(u => [u.id, u]));
const phById = {}; D.sunits.forEach(u => u.ph.forEach(p => phById[p.id] = p));
const OOV = new Set(D.oov);
const PASS = .7;

/* ---------- listening: the model inside the app, or record and judge yourself ---------- */
const SR = { stop: () => { }, st: window.Android && Android.srPrepare ? 'idle' : 'none', id: 0, on: false, h: null, url: '' };
window.onSR = e => {
  if (e.t === 'ready') SR.st = 'ready';
  else if (e.t === 'fail') { SR.st = 'none'; console.warn('speech model', e.why); }
  else { if (SR.h && (e.t === 'denied' || e.id === SR.id)) SR.h(e); return; }
  const n = $('#srn'); if (n) n.innerHTML = srNote();
};
const srPrepare = () => { if (SR.st === 'idle') { SR.st = 'loading'; Android.srPrepare(); } };
const srNote = () => SR.st === 'ready' ? 'The app listens to you, offline. Nothing leaves your phone.' : SR.st === 'none' ? 'Speech recognition is not available here. Record yourself, compare, and judge yourself.' : 'Getting the speech recognition ready. The first time takes a moment.';
const plainDe = s => s.toLowerCase().replace(/[^a-zäöüß0-9]+/g, ' ').trim();
const micHelp = () => modal('<h2>No microphone</h2><p>Allow the microphone for Gleis B1 in your phone settings, then try again. Close other apps that are recording. Your voice stays on your phone.</p><button class="btn" data-a="close">OK</button>');
const countTalk = ms => { const s = Math.round(ms / 1000), d = today(); S.spk.sec += s; d.spk = (d.spk || 0) + s; active(); checkAch(); save(); };
function micUi(state) {
  const b = $('#mic'); if (!b) return;
  b.innerHTML = icon(state === 'on' ? 'stop' : 'mic'); b.style.background = state === 'on' ? '#ff8d80' : ''; b.style.boxShadow = 'none'; b.disabled = state === 'wait';
  $('#mict').textContent = state === 'on' ? 'Speak now' : state === 'wait' ? 'One moment …' : 'Tap and speak';
}
/** expected: list of sentences, or null for free talking. end gets {words, near, ms} or {self: true, ms}. */
async function listen(expected, { part, end }) {
  if (SR.on) { SR.stop(); return; }
  stopSpeech();
  if (SR.st === 'loading') return toast('Speech recognition is still loading. Try again in a moment.');
  const id = ++SR.id, fin = r => { SR.on = false; SR.h = null; micUi(); if (window.Android) Android.keepAwake(false); if (r) { countTalk(r.ms); end(r); } };
  SR.on = true; SR.stop = () => { }; micUi('wait'); if (window.Android) Android.keepAwake(true);
  if (SR.st === 'ready') {
    SR.stop = () => { micUi('wait'); Android.srStop(); };
    SR.h = e => {
      if (e.t === 'start') micUi('on');
      else if (e.t === 'part') { const b = $('#mic'); if (b && !b.disabled) b.style.boxShadow = `0 0 0 ${Math.round(e.level * 26)}px #ff8d8055`; if (part) part(e.text); }
      else if (e.t === 'final') { SR.native = true; fin(e); }
      else { fin(); micHelp(); }
    };
    Android.srStart(expected ? JSON.stringify([...expected.map(plainDe), '[unk]']) : '', id);
    return;
  }
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (id !== SR.id || !$('#mic')) { s.getTracks().forEach(t => t.stop()); return; }
    const chunks = [], rec = new MediaRecorder(s), t0 = Date.now();
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = () => { s.getTracks().forEach(t => t.stop()); if (id !== SR.id) return; if (SR.url) URL.revokeObjectURL(SR.url); SR.url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })); fin({ self: true, ms: Date.now() - t0 }); };
    SR.stop = () => { if (rec.state !== 'inactive') rec.stop(); };
    rec.start(); micUi('on');
  } catch (e) { if (id === SR.id) { fin(); micHelp(); } }
}
const listenOff = () => { if (SR.on) { SR.stop(); if (window.Android) Android.keepAwake(false); } SR.on = false; SR.h = null; SR.id++; };
A.myrec = async () => {
  stopSpeech(); const run = speechRun; let u = SR.url;
  if (SR.native) { const b = await (await fetch('rec.wav?' + Date.now())).blob(); if (run !== speechRun) return; if (speechUrl) URL.revokeObjectURL(speechUrl); u = speechUrl = URL.createObjectURL(b); }
  if (u) { player.src = u; player.playbackRate = 1; player.play().catch(() => toast('Cannot play the recording.')); }
};
const micHtml = '<div class="mic"><button class="speak" id="mic" data-a="mic" aria-label="Speak"></button><p id="mict" class="mute"></p></div>';

/* ---------- comparing what was said with what was expected ---------- */
const fold = w => w.replace(/ß/g, 'ss');
function editDist(a, b) {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
  return p[b.length];
}
// 1 = same word, .6 = nearly (often only the ending differs), 0 = different
const alike = (a, b) => a === b ? 1 : Math.min(a.length, b.length) > 2 && editDist(a, b) <= (Math.max(a.length, b.length) > 7 ? 2 : 1) ? .6 : 0;
/** Best alignment of both word lists. One long word may have been heard as up to three short ones, and the other way round. */
function compare(target, heard, near = []) {
  const shown = target.split(/\s+/).filter(w => plainDe(w)), t = shown.map(w => fold(plainDe(w)).replace(/ /g, '')), h = heard.map(fold);
  const N = t.length, M = h.length, best = Array.from({ length: N + 1 }, () => Array(M + 1).fill(0)), via = Array.from({ length: N + 1 }, () => Array(M + 1).fill(null));
  for (let i = 1; i <= N; i++) for (let j = 1; j <= M; j++) {
    let b = best[i - 1][j], v = [1, 0, 0]; if (best[i][j - 1] > b) { b = best[i][j - 1]; v = [0, 1, 0]; }
    for (const [x, y] of [[1, 1], [1, 2], [1, 3], [2, 1], [3, 1]]) if (i >= x && j >= y) { const s = alike(t.slice(i - x, i).join(''), h.slice(j - y, j).join('')); if (s && best[i - x][j - y] + s * x > b) { b = best[i - x][j - y] + s * x; v = [x, y, s]; } }
    best[i][j] = b; via[i][j] = v;
  }
  const mark = Array(N).fill(0);
  for (let i = N, j = M; i > 0 && j > 0;) { const [x, y, s] = via[i][j]; for (let k = 1; s && k <= x; k++) mark[i - k] = s; i -= x; j -= y; }
  const sum = () => mark.reduce((a, b) => a + b, 0) / N, clear = sum();
  mark.forEach((m, i) => { if (m < 1 && OOV.has(plainDe(shown[i]))) mark[i] = clear > .4 || N === 1 ? 1 : 0; });
  // second look: the recognizer that expects this sentence found the word too
  if (clear >= .4) { const n = near.map(fold); mark.forEach((m, i) => { if (!m && n.includes(t[i])) mark[i] = .6; }); }
  return { score: sum(), words: shown.map((w, i) => [w, mark[i]]) };
}
const wordsHtml = ws => ws.map(([w, m]) => `<span class="${m === 1 ? 'w1' : m ? 'w2' : 'w0'}">${esc(w)}</span>`).join(' ');

/* ---------- say it: one engine for repeating, recalling, drills and sounds ---------- */
let SY;
/** items: {de, en, cue, clip, mode: repeat | recall | drill | ear | sound, id, among} */
function runSay(o) {
  SY = { i: 0, sum: 0, good: 0, ...o };
  screen(`<div class="game">${topbar(o.title, '<div class="bar" style="width:28%"><b id="qbar" style="width:0"></b></div>')}<div class="body" id="sy"></div></div>`, { back: () => confirmBox('Stop here?', 'You will lose this round.', 'Stop', o.exit) });
  leave(listenOff); sayNext();
}
const SAY_HEAD = { repeat: 'Listen, then say it', recall: 'Say it in German', drill: 'Change the sentence and say it', ear: 'Listen and repeat, without the text', sound: 'Say this word' };
function sayNext() {
  const x = SY.x = SY.items[SY.i]; listenOff();
  if (!x) return SY.done({ n: SY.items.length, avg: SY.sum / SY.items.length, good: SY.good });
  SY.best = 0; SY.tries = 0; SY.res = null; SY.open = x.mode === 'repeat' || x.mode === 'sound';
  $('#qbar').style.width = SY.i / SY.items.length * 100 + '%'; drawSay();
  if (SY.open || x.mode === 'ear') speak(x.clip);
}
function drawSay() {
  const { x, res } = SY, ok = res && res.score >= PASS, open = SY.open || res, two = x.mode === 'sound' && x.among.length === 2;
  $('#sy').innerHTML = `<div class="prompt stack"><p class="mute">${two ? 'Say the first word, not the second' : SAY_HEAD[x.mode]}</p>
  ${x.cue ? `<p class="sent">${esc(x.cue)}</p>` : x.mode === 'recall' ? `<p class="sent">${esc(x.en)}</p>` : ''}
  ${open ? `<p class="${x.mode === 'sound' ? 'big' : 'sent'}">${res && res.words ? wordsHtml(res.words) : esc(x.de)}${two ? ` <span class="mute" style="font-size:.6em">not ${esc(x.among[1])}</span>` : ''}</p>${x.en && x.mode !== 'recall' ? `<p class="mute">${esc(x.en)}</p>` : ''}` : ''}
  <div class="row" style="justify-content:center">${open || x.mode === 'ear' ? '<button class="btn sec slim" data-a="syplay">Listen</button><button class="btn sec slim" data-a="syplay:slow">Slower</button>' : '<button class="btn sec slim" data-a="syhint">Show the answer</button>'}</div></div>
  <div id="syr">${res ? sayFeedback(res, ok) : '<p class="center mute" id="live" style="min-height:24px"></p>'}</div>
  ${res && res.ask ? '' : micHtml}${res && !res.ask ? `<button class="btn ${ok ? '' : 'sec'}" data-a="synext">Weiter</button>` : ''}`;
  micUi(); if (res) $('#sy').scrollTop = 1e5;
}
function sayFeedback(r, ok) {
  const mine = '<button class="btn sec slim" data-a="myrec">Hear yourself</button>';
  if (r.ask) return `<div class="panel stack center"><p>Compare your recording with the original. How was it?</p><div class="row" style="justify-content:center">${mine}</div><div class="row"><button class="btn red" data-a="syself:0">Not yet</button><button class="btn" data-a="syself:1">Good</button></div></div>`;
  const txt = r.self ? '' : r.heard ? `<br><span class="small">The app understood: ${esc(r.heard)}</span>` : '<br><span class="small">The app did not hear any words. Speak a little louder and closer to the phone.</span>';
  return `<div class="why ${ok ? '' : 'no'}"><b>${r.self ? (ok ? 'Sehr gut!' : 'Try it again.') : ok ? (r.score > .95 ? 'Perfekt!' : 'Gut verständlich!') : 'Noch einmal!'}${r.self || r.sound ? '' : ` ${Math.round(r.score * 100)}%`}</b>${txt}</div><div class="row" style="justify-content:center;margin-top:10px">${mine}${!ok && SY.tries > 1 && !r.self ? '<button class="btn sec slim" data-a="syover">I said it right</button>' : ''}</div>`;
}
A.syplay = s => { listenOff(); micUi(); speak(SY.x.clip, s === 'slow' ? { rate: .7 } : {}); };
A.syhint = () => { SY.open = true; SY.hint = SY.i; drawSay(); speak(SY.x.clip); };
A.mic = () => MIC();
let MIC = () => { };
const saySet = r => { SY.tries++; SY.res = r; const cap = SY.hint === SY.i ? .7 : 1; SY.best = Math.max(SY.best, r.score * cap); sfx(r.score >= PASS ? 'ok' : 'no'); drawSay(); };
const sayMic = () => {
  const x = SY.x;
  if (!SR.on && SY.res) { SY.res = null; drawSay(); }
  listen(x.among || [x.de], {
    part: t => { const l = $('#live'); if (l) l.textContent = t; },
    end: r => {
      if (r.self) { SY.res = { ask: true, score: 0 }; return drawSay(); }
      if (x.mode === 'sound') { const got = r.near.filter(w => w !== '[unk]').pop() || '', ok = got === plainDe(x.de) || r.words.includes(plainDe(x.de)); return saySet({ sound: true, score: ok ? 1 : 0, heard: ok ? x.de : got || r.words.join(' ') }); }
      saySet({ ...compare(x.de, r.words, r.near), heard: r.words.join(' ') });
    }
  });
};
A.syself = k => saySet({ self: true, score: k === '1' ? 1 : .3 });
A.syover = () => { SY.res = { ...SY.res, score: PASS, self: true }; SY.best = Math.max(SY.best, PASS); drawSay(); };
A.synext = () => {
  const x = SY.x, ok = SY.best >= PASS; SY.sum += SY.best; if (ok) SY.good++;
  if (x.id && x.mode === 'recall') gradePh(x.id, ok);
  SY.i++; sayNext();
};
// phrases come back after 1, 2, 4 … days, like the word cards
function gradePh(id, ok) {
  const c = S.spk.ph[id] || (S.spk.ph[id] = { b: 0, due: 0 });
  if (!ok) { c.b = Math.max(0, c.b - 2); c.due = dayNum(); } else if (c.due <= dayNum()) { c.b = Math.min(c.b + 1, 7); c.due = dayNum() + STEP[c.b]; }
  save();
}
const duePh = () => Object.keys(S.spk.ph).filter(id => phById[id] && S.spk.ph[id].due <= dayNum());
const sayStars = a => a >= .85 ? 3 : a >= .7 ? 2 : a >= .45 ? 1 : 0;
const phItem = (p, mode) => ({ de: p.de, en: p.en, clip: D.say.text(p.de), mode, id: p.id });
const drillItem = d => ({ de: d.de, cue: d.cue, clip: D.say.text(d.de), mode: 'drill' });

/* ---------- section home ---------- */
const lvNow = () => S.spk.lv || 'A1';
const unitStars = u => S.spk.st[u.id] || [];
const lvDone = lv => { const us = D.sunits.filter(u => u.lv === lv); return us.reduce((s, u) => s + STEPS.filter((x, i) => unitStars(u)[i]).length, 0) / (us.length * STEPS.length); };
A.speak = () => {
  srPrepare(); MIC = () => { };
  const lv = lvNow(), us = D.sunits.filter(u => u.lv === lv), due = duePh().length, dw = dueWords(D.swords).length, t = (a, i, n, d) => `<button class="tile" data-a="${a}">${icon(i)}<span><b>${n}</b><small>${d}</small></span></button>`, min = s => Math.floor(s / 60);
  screen(`${hudBar()}<div class="pad stack" style="padding-top:4px"><h1>Deutsch sprechen</h1><p class="mute small" id="srn">${srNote()}</p>
  <button class="btn" data-a="spdaily">Daily speaking training${due ? ` (${due} due)` : ''}</button><p class="small mute">Spoken today: ${min(today().spk || 0)} min ${(today().spk || 0) % 60} s. In total: ${min(S.spk.sec)} min.</p>
  <div class="ch lvs">${LV.map(l => `<button data-a="splv:${l}" class="${l === lv ? 'on' : ''}" aria-pressed="${l === lv}">${l}</button>`).join('')}</div>
  <p><b>${lv}:</b> ${LV_CAN[lv]}</p><div class="bar"><b style="width:${lvDone(lv) * 100}%"></b></div>
  <div class="panel">${us.map(u => { const st = unitStars(u); return `<button class="li" data-a="spunit:${u.id}"><span class="grow"><b>${esc(u.t)}</b><br><span class="small mute">${esc(u.en)}</span></span><span class="tag ${STEPS.every((x, i) => st[i]) ? 'ok' : ''}">${STEPS.filter((x, i) => st[i]).length}/${STEPS.length}</span></button>`; }).join('')}
  <button class="li" data-a="sptest:${lv}"><span class="grow"><b>Sprechtest ${lv}</b><br><span class="small mute">Listen and repeat, react, talk freely</span></span>${S.spk.test[lv] ? `<span class="tag ${S.spk.test[lv] >= 60 ? 'ok' : ''}">${S.spk.test[lv]}%</span>` : ''}</button></div>
  <div class="tiles">${t('prons', 'sound', 'Aussprache', D.plessons.length + ' sound lessons')}${t('sptopics', 'chat', 'Freies Sprechen', 'A topic, a timer, your voice')}${t('spwords', 'cards', 'Words', dw ? dw + ' due' : D.swords.length + ' course words')}${t('spplace', 'flag', 'Which level?', '18 quick questions')}</div>
  <p class="small mute">The app checks which words it understood, not your accent or every ending. For C1 and C2 you also need real conversations.</p></div>`, { tab: 'speak' });
};
A.splv = l => { S.spk.lv = l; save(); A.speak(); };
const nothing = (t, x) => modal(`<h2>${t}</h2><p>${x}</p><button class="btn" data-a="close">OK</button>`);
A.spwords = () => {
  const ws = shuffle(dueWords(D.swords)).slice(0, 20);
  if (!ws.length) return nothing('Nothing due', 'Learn the words in a unit first. They come back here at the right time.');
  runCards(ws, 'Words', f => result({ title: 'Words', stars: 3, lines: [`${f.n} words reviewed`], xp: f.n * 2, coins: Math.ceil(f.n / 3), again: 'spwords', out: 'speak' }), A.speak);
};
A.spdaily = () => {
  const us = D.sunits.filter(u => u.lv === lvNow()), begun = us.filter(u => unitStars(u).some(Boolean)), from = begun.length ? begun : us.slice(0, 1);
  const ph = shuffle(duePh()).slice(0, 8).map(id => phItem(phById[id], 'recall'));
  const fresh = shuffle(from.flatMap(u => u.ph).filter(p => !S.spk.ph[p.id])).slice(0, Math.max(2, 6 - ph.length)).map(p => phItem(p, 'repeat'));
  const dr = shuffle(from.filter(u => unitStars(u)[4]).flatMap(u => u.drill)).slice(0, 3).map(drillItem);
  const items = [...fresh, ...ph, ...dr]; if (!items.length) from.flatMap(u => u.ph).slice(0, 6).forEach(p => items.push(phItem(p, 'ear')));
  MIC = sayMic; runSay({ title: 'Daily training', items, exit: A.speak, done: r => result({ title: 'Daily speaking training', stars: sayStars(r.avg), lines: [`${r.good} of ${r.n} sentences understood`, `Spoken today: ${mmss(today().spk || 0)}`], xp: 10 + r.good * 4, coins: r.good, again: 'spdaily', out: 'speak' }) });
};

/* ---------- a unit: six steps ---------- */
const STEPS = [['Wörter', 'cards', '8 words with sound'], ['Nachsprechen', 'sound', 'Listen and repeat'], ['Auswendig', 'bolt', 'Say it from memory'], ['Dialog', 'chat', 'Play your part'], ['Struktur', 'gram', ''], ['Frei sprechen', 'mic', 'Talk on your own']];
A.spunit = id => {
  const u = unitById[id], st = unitStars(u); MIC = () => { };
  screen(`${topbar(esc(u.t))}<div class="pad stack"><p class="mute">${u.lv}: ${esc(u.en)}</p>${STEPS.map((s, i) => `<button class="stage" data-a="spstep:${id}:${i}"><span class="n">${icon(s[1])}</span><span class="grow"><b>${s[0]}</b><span class="small mute">${i === 4 ? esc(u.gt) : s[2]}</span></span>${stars(st[i] || 0)}</button>`).join('')}</div>`, { back: A.speak });
};
function stepDone(u, i, n, lines, xp) {
  const st = S.spk.st[u.id] || (S.spk.st[u.id] = [0, 0, 0, 0, 0, 0]); if (n > (st[i] || 0)) st[i] = n;
  if (!S.spk.lv) S.spk.lv = u.lv;
  result({ title: `${u.t}: ${STEPS[i][0]}`, stars: n, lines, xp, coins: n * 3, again: `spstep:${u.id}:${i}`, out: 'spunit:' + u.id, next: n && i < 5 ? `spstep:${u.id}:${i + 1}` : '' });
}
A.spstep = (id, i) => {
  const u = unitById[id], exit = () => A.spunit(id); i = +i; MIC = sayMic;
  const say = items => runSay({ title: STEPS[i][0], items, exit, done: r => stepDone(u, i, sayStars(r.avg), [`${r.good} of ${r.n} sentences understood`], 10 + r.good * 4) });
  if (i === 0) {
    const quiz = () => { const qs = shuffle(u.words).map((w, j) => j % 2 ? Q.mean(w) : Q.rev(w)), n = qs.length; runQuiz({ title: u.t, qs, exit, done: z => stepDone(u, 0, pct(z.right, n), [`${z.right} of ${n} right first time`], z.right * 3) }); };
    const fresh = u.words.filter(w => !S.srs[w.id]); return fresh.length ? runCards(fresh, u.t, quiz, exit, true) : quiz();
  }
  if (i === 1) return say(u.ph.map(p => phItem(p, 'repeat')));
  if (i === 2) return say(shuffle(u.ph).map(p => phItem(p, 'recall')));
  if (i === 3) return dialogue(u);
  if (i === 4) { introFn = () => say(shuffle(u.drill).map(drillItem)); return screen(`${topbar(esc(u.gt))}<div class="pad stack"><div class="panel lesson wrap"><p>${u.gh}</p><h3 style="margin-top:14px">Examples</h3>${u.drill.slice(0, 3).map(d => `<p>${esc(d.cue)}<br><strong>${esc(d.de)}</strong></p>`).join('')}</div><button class="btn" data-a="go">Practise out loud</button></div>`, { back: exit }); }
  freeTalk({ title: STEPS[5][0], lv: u.lv, task: u.task, pts: u.pts, model: u.model, exit, done: (n, lines) => stepDone(u, 5, n, lines, 15 + n * 10) });
};

/* ---------- dialogue: the app plays one person, you are the other ---------- */
let DG;
function dialogue(u) {
  DG = { u, i: 0, sum: 0, n: 0, hide: !!(unitStars(u)[3]), log: [] }; MIC = dgMic;
  screen(`<div class="game">${topbar('Dialog', '<button class="btn sec slim" data-a="dghide" id="dgh"></button>')}<div class="body" id="dg"></div></div>`, { back: () => confirmBox('Stop here?', 'You will lose this round.', 'Stop', () => A.spunit(u.id)) });
  leave(listenOff); drawDg(); dgStep();
}
function drawDg() {
  const { u, i, log, res, hide } = DG, d = u.dia[i], ok = res && res.score >= PASS;
  $('#dgh').textContent = hide ? 'Show text' : 'Hide text';
  $('#dg').innerHTML = `<p class="mute">${esc(u.scene)}</p><div class="chat">${log.map(l => `<div class="bub ${l.me ? 'me' : ''}"><b>${l.words ? wordsHtml(l.words) : esc(l.de)}</b><br><span class="small">${esc(l.en)}</span></div>`).join('')}
  ${d && d.me ? `<div class="bub me now">${res && res.words ? `<b>${wordsHtml(res.words)}</b><br>` : hide && !res ? '' : `<b>${esc(d.de)}</b><br>`}<span class="small">${hide && !res ? 'Say: ' : ''}${esc(d.en)}</span></div>` : ''}</div>
  ${d && d.me ? (res && res.ask ? `<div class="stack"><button class="btn sec" data-a="myrec">Hear yourself</button><div class="row"><button class="btn red" data-a="dgself:0">Not yet</button><button class="btn" data-a="dgself:1">Good</button></div></div>` : `<p class="center mute" id="live" style="min-height:24px">${res && !res.self ? (ok ? 'Verstanden!' : 'Not clear yet. Try again, or go on.') : ''}</p>${micHtml}<div class="row"><button class="btn sec slim grow" data-a="dgplay">Listen</button>${res ? `<button class="btn slim grow ${ok ? '' : 'sec'}" data-a="dgnext">Weiter</button>` : ''}</div>`) : ''}`;
  if (!d) $('#dg').insertAdjacentHTML('beforeend', '<button class="btn" data-a="dgend">Fertig</button>');
  micUi(); $('#dg').scrollTop = 1e5;
}
function dgStep() {
  const { u, i } = DG, d = u.dia[i]; DG.res = null; DG.top = 0;
  if (!d) return stepDone(u, 3, sayStars(DG.sum / DG.n), [`${DG.n} lines spoken`, DG.hide ? 'Without the text' : 'Next time: try it with hidden text'], 15 + DG.n * 4);
  if (d.me) return drawDg();
  DG.log.push(d); DG.i++; drawDg(); speak(D.say.dia(u, d));
}
const dgMic = () => {
  if (!SR.on && DG.res) { DG.res = null; drawDg(); }
  const d = DG.u.dia[DG.i];
  listen([d.de], { part: t => { const l = $('#live'); if (l) l.textContent = t; }, end: r => { DG.res = r.self ? { ask: true, score: 0 } : compare(d.de, r.words, r.near); if (!r.self) dgRate(); drawDg(); } });
};
const dgRate = () => { DG.top = Math.max(DG.top, DG.res.score); sfx(DG.res.score >= PASS ? 'ok' : 'no'); };
A.dgself = k => { DG.res = { self: true, score: k === '1' ? 1 : .3 }; dgRate(); drawDg(); };
A.dgend = () => dgStep();
A.dghide = () => { DG.hide = !DG.hide; if (!SR.on) drawDg(); };
A.dgplay = () => { listenOff(); micUi(); speak(D.say.dia(DG.u, DG.u.dia[DG.i])); };
A.dgnext = () => { const d = DG.u.dia[DG.i]; DG.sum += DG.top; DG.n++; DG.log.push({ ...d, words: DG.res.words }); DG.i++; dgStep(); };

/* ---------- free talking ---------- */
const LINKWORDS = 'weil dass denn deshalb deswegen trotzdem außerdem obwohl wenn als nachdem bevor während damit sondern jedoch allerdings dennoch daher zunächst zuerst dann danach schließlich abschließend einerseits andererseits zwar sowohl weder entweder desto falls sofern indem sodass seitdem folglich hingegen dagegen zudem ferner wenngleich gleichwohl'.split(' ');
const hits = (toks, k) => k.some(x => toks.some(t => x.length < 4 ? t === x : t.startsWith(x)));
let FT;
function freeTalk(o) {
  FT = { ...o, on: o.pts.map(() => false), res: null }; MIC = ftMic;
  screen(`${topbar(esc(o.title), '<span class="cond" id="ftc" style="font-size:22px"></span>')}<div class="pad stack" id="ft"></div>`, { back: () => { listenOff(); o.exit(); } });
  leave(() => { clearInterval(FT.iv); listenOff(); }); drawFt();
}
function ftStars() {
  const c = FT.on.filter(Boolean).length / FT.on.length, r = FT.res, goal = LV_WORDS[FT.lv], v = r.self ? r.ms / 1000 / (goal / 1.6) : r.words.length / goal;
  return c === 1 && v >= .9 ? 3 : c >= .75 && v >= .6 ? 2 : c >= .5 && v >= .3 ? 1 : 0;
}
function drawFt() {
  const r = FT.res, goal = LV_WORDS[FT.lv];
  $('#ft').innerHTML = `<div class="panel"><p style="font-weight:700">${esc(FT.task)}</p>${FT.pts.map((p, i) => `<button class="li" data-a="ftpt:${i}" ${r ? '' : 'disabled'} aria-pressed="${FT.on[i]}"><span class="box ${FT.on[i] ? 'on' : ''}">${FT.on[i] ? icon('tick') : ''}</span><span class="grow">${esc(p.t)}</span></button>`).join('')}</div>
  ${r ? ftReport(r, goal) : `<p class="small mute">Aim for about ${goal} words${FT.lv > 'B' ? '. Think for a minute first, note only key words' : ''}. Stop with the same button.</p><p id="live" class="text" style="min-height:48px"></p>`}
  ${micHtml}${r ? '<button class="btn" data-a="ftdone">Fertig</button>' : ''}
  <details class="panel"><summary style="font-weight:700">Sample answer</summary>${FT.model ? `<p class="text" style="margin:10px 0">${esc(FT.model)}</p><button class="btn sec slim" data-a="ftmodel">Listen</button>` : '<p style="margin-top:10px">There is no sample for free topics. Useful start: Ich möchte über … sprechen. Für mich ist wichtig, dass … Ein Beispiel dafür ist … Deshalb denke ich, dass …</p>'}</details>`;
  micUi(); if (r) $('#mict').textContent = 'Talk again';
}
function ftReport(r, goal) {
  if (r.self) return `<div class="panel stack"><p>You spoke for ${mmss(r.ms / 1000)}. Listen to yourself and tick the points you talked about.</p><button class="btn sec slim" data-a="myrec">Hear yourself</button></div>`;
  const n = r.words.length, link = LINKWORDS.filter(l => r.words.includes(l)), wpm = Math.round(n / Math.max(.15, r.ms / 60000)), rep = {}; r.words.forEach(w => { if (w.length > 5) rep[w] = (rep[w] || 0) + 1; });
  const often = Object.keys(rep).filter(w => rep[w] > 3).slice(0, 3);
  return `<div class="panel stack"><p><b>${n} words</b> in ${mmss(r.ms / 1000)}, about ${wpm} per minute. ${n < goal * .6 ? 'Try to say a little more about each point.' : n < goal ? 'Nearly long enough.' : 'Good length!'}</p>
  <p><b>Linking words:</b> ${link.length ? link.join(', ') : 'none heard'}. ${link.length < (FT.lv < 'B' ? 1 : 3) ? `Try ${FT.lv < 'B' ? 'dann, aber, weil' : 'deshalb, obwohl, außerdem'}.` : ''}</p>${often.length ? `<p><b>Often repeated:</b> ${often.join(', ')}. Can you find another word?</p>` : ''}
  <p class="text small">${esc(r.words.join(' ')) || 'No words were heard.'}</p><p class="small mute">This is what the app understood. It does not check your grammar. Tick a point yourself if the app missed it.</p><button class="btn sec slim" data-a="myrec">Hear yourself</button></div>`;
}
const ftMic = () => {
  if (!SR.on) { FT.res = null; FT.on = FT.pts.map(() => false); drawFt(); clearInterval(FT.iv); const t0 = Date.now(), c = () => { const e = $('#ftc'); if (e && SR.on) e.textContent = mmss((Date.now() - t0) / 1000); }; FT.iv = setInterval(c, 500); }
  listen(null, { part: t => { const l = $('#live'); if (l) { l.textContent = t; const k = t.split(' '); FT.pts.forEach((p, i) => { if (!FT.on[i] && hits(k, p.k)) { FT.on[i] = true; const b = $$('#ft .box')[i]; b.classList.add('on'); b.innerHTML = icon('tick'); } }); } }, end: r => { clearInterval(FT.iv); FT.res = r; if (!r.self) FT.on = FT.pts.map(p => hits(r.words, p.k)); drawFt(); } });
};
A.ftpt = i => { FT.on[i] = !FT.on[i]; drawFt(); };
A.ftmodel = () => { listenOff(); micUi(); speak(D.say.text(FT.model)); };
A.ftdone = () => { const r = FT.res, n = ftStars(); FT.done(n, [r.self ? `Spoke for ${mmss(r.ms / 1000)}` : `${r.words.length} words in ${mmss(r.ms / 1000)}`, `${FT.on.filter(Boolean).length} of ${FT.on.length} points covered`]); };
const GENERIC = [{ t: 'Say what the topic means to you', k: 'ich mir mich mein meine meiner finde'.split(' ') }, { t: 'Give a reason', k: 'weil denn deshalb grund daher deswegen'.split(' ') }, { t: 'Give an example', k: 'beispiel beispielsweise manchmal letzte letztes früher gestern neulich einmal'.split(' ') }, { t: 'Finish with a conclusion or a wish', k: 'also schluss insgesamt möchte zukunft hoffe letztlich fazit glaube'.split(' ') }];
A.sptopics = () => {
  const lv = lvNow();
  screen(`${topbar('Freies Sprechen')}<div class="pad stack"><p class="mute">Choose a topic for ${lv} or take a random one. The app writes along while you talk.</p><button class="btn" data-a="sptopic:${rnd(10)}">Random topic</button><div class="panel">${D.topics[lv].map((t, i) => `<button class="li" data-a="sptopic:${i}"><b class="grow">${esc(t)}</b><span style="width:22px">${icon('right')}</span></button>`).join('')}</div></div>`, { back: A.speak });
};
A.sptopic = i => { const lv = lvNow(); freeTalk({ title: 'Freies Sprechen', lv, task: D.topics[lv][i], pts: GENERIC, exit: A.sptopics, done: (n, lines) => result({ title: D.topics[lv][i], stars: n, lines, xp: 15 + n * 8, coins: n * 3, again: 'sptopic:' + i, out: 'sptopics' }) }); };

/* ---------- level test and placement ---------- */
A.sptest = lv => {
  const us = D.sunits.filter(u => u.lv === lv), items = [...shuffle(us.flatMap(u => u.ph).filter(p => p.de.length < 70)).slice(0, 5).map(p => ({ ...phItem(p, 'ear'), en: '' })), ...shuffle(us.flatMap(u => u.drill)).slice(0, 5).map(drillItem)], u = pick(us);
  introFn = () => { MIC = sayMic; runSay({ title: 'Sprechtest ' + lv, items, exit: A.speak, done: r => freeTalk({ title: 'Sprechtest ' + lv, lv, task: u.task, pts: u.pts, model: '', exit: A.speak, done: (n, lines) => {
    const p = Math.round((r.avg + n / 3) * 50), up = LV[LV.indexOf(lv) + 1]; if (p > (S.spk.test[lv] || 0)) S.spk.test[lv] = p;
    result({ title: `Sprechtest ${lv}: ${p}%`, stars: p >= 85 ? 3 : p >= 70 ? 2 : p >= 60 ? 1 : 0, lines: [`${r.good} of ${r.n} sentences understood`, ...lines, p >= 60 ? (up ? `Passed. You can go on to ${up}.` : 'Passed the highest level.') : '60% is needed to pass.'], xp: 40 + p, coins: Math.round(p / 5), again: 'sptest:' + lv, out: 'speak' });
  } }) }); };
  screen(`${topbar('Sprechtest ' + lv)}<div class="pad stack"><div class="panel lesson"><p><b>1.</b> Listen to five sentences and repeat them without the text.</p><p><b>2.</b> Change five sentences out loud.</p><p><b>3.</b> Talk freely about one task.</p><p>You pass with 60%. This is practice, not an official certificate.</p></div><button class="btn" data-a="go">Start</button></div>`, { back: A.speak });
};
A.spplace = () => {
  const got = {}, qs = D.place.map(p => ({ ...mk({ key: '', head: 'Fill the gap', sent: esc(p.s).replace('___', '<span class="gap">&nbsp;</span>'), plain: p.s, why: esc(p.s).replace('___', `<b>${esc(p.right)}</b>`) }, p.right, p.opts.slice(1)), lv: p.lv }));
  runQuiz({ title: 'Which level?', qs, noRedo: true, exit: A.speak, onAns: (q, ok) => { if (ok) got[q.lv] = (got[q.lv] || 0) + 1; }, done: z => {
    let k = 0; while (k < 5 && (got[LV[k]] || 0) >= 2) k++;
    S.spk.lv = LV[k]; result({ title: 'Start with ' + LV[k], stars: Math.ceil((k + 1) / 2), lines: [`${z.right} of ${qs.length} right`, `Your speaking course now shows ${LV[k]}. You can switch the level at any time.`], xp: 20, coins: 5, again: 'spplace', out: 'speak' });
  } });
};

/* ---------- pronunciation ---------- */
A.prons = () => screen(`${topbar('Aussprache')}<div class="pad stack"><p class="mute">The sounds that learners find hardest. Hear them, tell them apart, say them.</p><div class="panel">${D.plessons.map(l => `<button class="li" data-a="pron:${l.id}"><b class="grow">${esc(l.t)}</b>${stars(S.spk.pron[l.id] || 0)}</button>`).join('')}</div></div>`, { back: A.speak });
const plesson = id => D.plessons.find(l => l.id === id);
A.pron = id => {
  const l = plesson(id), chip = w => `<button data-a="psay:${esc(w)}">${esc(w)}</button>`; MIC = () => { };
  screen(`${topbar(esc(l.t))}<div class="pad stack"><div class="panel lesson"><p>${l.h}</p></div>${l.words.length ? `<div class="panel"><h3>Tap to listen</h3><div class="ch" style="margin-top:10px">${l.words.map(chip).join('')}</div></div>` : ''}
  ${l.pairs.length ? `<div class="panel"><h3>Hear the difference</h3>${l.pairs.map(p => `<div class="ch" style="margin-top:10px">${p.map(chip).join('')}</div>`).join('')}</div><button class="btn sec" data-a="phear:${id}">Listening test</button>` : ''}<button class="btn" data-a="pspeak:${id}">Speak</button></div>`, { back: A.prons });
};
A.psay = w => speak(D.say.one(w));
const pronDone = (id, n) => { if (n > (S.spk.pron[id] || 0)) S.spk.pron[id] = n; };
A.phear = id => {
  const l = plesson(id), qs = shuffle([...l.pairs, ...l.pairs]).map(p => { const w = pick(p), o = shuffle(p); return { key: '', head: 'Which word do you hear?', big: '', plain: '♪', hear: true, say: D.say.one(w), opts: o, ok: o.indexOf(w), why: esc(w) }; }), n = qs.length;
  runQuiz({ title: l.t, qs, noRedo: true, exit: () => A.pron(id), done: z => result({ title: l.t, stars: pct(z.right, n), lines: [`${z.right} of ${n} right`], xp: z.right * 3, coins: Math.ceil(z.right / 2), again: 'phear:' + id, out: 'pron:' + id }) });
};
A.pspeak = id => {
  const l = plesson(id), w = l.words.map(x => ({ de: x, clip: D.say.one(x), mode: 'sound', among: [x, ...l.words.filter(y => y !== x)] })), p = l.pairs.map(x => ({ de: x[0], clip: D.say.one(x[0]), mode: 'sound', among: x })), s = l.sents.map(x => ({ de: x, clip: D.say.text(x), mode: 'repeat' }));
  MIC = sayMic; runSay({ title: esc(l.t), items: [...w.slice(0, 4), ...p, ...s], exit: () => A.pron(id), done: r => { const n = sayStars(r.avg); pronDone(id, n); result({ title: l.t, stars: n, lines: [`${r.good} of ${r.n} understood`], xp: 10 + r.good * 3, coins: n * 3, again: 'pspeak:' + id, out: 'pron:' + id }); } });
};
