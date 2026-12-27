'use strict';
/* ---------- question makers ---------- */
const artSpan = w => w.art ? `<span class="c-${w.art}">${w.art}</span> ${esc(w.w)}` : esc(w.w);
// words that mean nearly the same must never be offered as a wrong answer
const SYN = [['günstig', 'preiswert'], ['die Praxis', 'Krankenhaus']];
const enTokens = w => w.en.toLowerCase().split(/[^a-z]+/).filter(t => t.length > 3);
const tooClose = (a, b) => { const t = enTokens(a); return enTokens(b).some(x => t.includes(x)) || SYN.some(g => g.includes(a.id) && g.includes(b.id)); };
const others = (w, n, f) => {
  const seen = new Set([f(w)]), out = [];
  for (const o of [...shuffle(D.words.filter(x => x.type === w.type && x.city === w.city)), ...shuffle(D.words.filter(x => x.type === w.type))]) {
    const v = f(o); if (v && !seen.has(v) && !tooClose(w, o)) { seen.add(v); out.push(v); if (out.length === n) break; }
  }
  return out;
};
const wKey = w => (w.lang ? 'Ew:' : 'w:') + w.id;
const mk = (o, right, wrong) => { const opts = shuffle([right, ...wrong]); return { ...o, opts, ok: opts.indexOf(right) }; };
const Q = {
  mean: (w, n = 3) => mk({ key: 'w:' + w.id, w, head: 'What does it mean?', big: esc(w.full), plain: w.full, say: D.say.word(w), why: esc(w.ex) }, w.en, others(w, n, x => x.en)),
  rev: (w, n = 3) => mk({ key: 'w:' + w.id, w, head: 'How do you say it in German?', big: esc(w.en), plain: w.en, after: D.say.word(w), why: esc(w.ex) }, w.full, others(w, n, x => x.full)),
  art: w => ({ key: 'w:' + w.id, w, head: 'der, die or das?', big: esc(w.w), plain: w.w, opts: ['der', 'die', 'das'], ok: ['der', 'die', 'das'].indexOf(w.art), after: D.say.word(w), why: `${w.full} (${esc(w.en)})`, arts: true }),
  plural: w => {
    const s = w.w, forms = shuffle([s + 'e', s + 'en', s + 's', s + 'er', s, s + 'n']).filter(x => x !== w.pl && !(/e$/.test(s) && /ee/.test(x.slice(-3))));
    return mk({ key: 'w:' + w.id, w, head: 'Which plural is right?', big: esc(w.full), plain: 'die … (Plural von ' + s + ')', why: `${esc(w.full)}, die ${esc(w.pl)}` }, 'die ' + w.pl, forms.slice(0, 2).map(x => 'die ' + x));
  },
  perf: w => mk({ key: 'w:' + w.id, w, head: 'Which Perfekt form is right?', big: esc(w.w), plain: w.w + ' (Perfekt)', why: esc(w.w + ', er ' + w.perf) }, 'er ' + w.perf, badPerf(w)),
  hear: w => mk({ key: 'w:' + w.id, w, head: 'Listen. Which word is it?', big: '', plain: '♪', say: D.say.word(w), hear: true, why: `${esc(w.full)} = ${esc(w.en)}` }, w.en, others(w, 3, x => x.en)),
  gram: i => mk({ key: 'g:' + i.id, head: 'Fill the gap', sent: esc(i.s).replace('___', '<span class="gap">&nbsp;</span>'), plain: i.s.replace('___', '…'), why: esc(i.s).replace('___', `<b>${esc(i.right)}</b>`) + '<br>' + esc(i.why) }, i.right, i.opts.slice(1)),
  byKey: k => k[0] === 'w' ? wordById[k.slice(2)] && Q.word(wordById[k.slice(2)]) : gramById[k.slice(2)] && Q.gram(gramById[k.slice(2)]),
  word: w => {
    const t = ['mean', 'rev', 'hear', 'mean', 'rev'];
    if (w.type === 'n') { t.push('art', 'art'); if (w.pl && w.pl !== '-' && w.pl !== w.w) t.push('plural'); }
    if (w.type === 'v') t.push('perf', 'perf');
    return Q[pick(t)](w);
  }
};
function badPerf(w) {
  const refl = /^(hat|ist) sich /.test(w.perf), p = w.perf.replace(/^(hat|ist) (sich )?/, ''), aux = w.perf.startsWith('hat') ? 'ist' : 'hat', inf = w.w.replace('sich ', ''), s = refl ? 'sich ' : '', own = aux === 'ist' ? 'hat' : 'ist';
  const alt = /t$/.test(p) ? p.replace(/e?t$/, 'en') : p.replace(/en$/, 't');
  return ['er ' + aux + ' ' + s + p, 'er ' + own + ' ' + s + (alt !== p ? alt : inf)];
}
const cityWords = c => D.words.filter(w => w.city === +c);
const cityGram = c => D.grammar.filter(g => g.city === +c);

/* ---------- plain quiz ---------- */
let QZ;
function runQuiz(o) {
  QZ = { i: 0, right: 0, wrong: 0, redo: [], ...o };
  screen(`<div class="game">${topbar(o.title, '<div class="bar" style="width:32%"><b id="qbar" style="width:0"></b></div>')}<div class="body" id="qbody"></div></div>`, { back: () => confirmBox('Stop here?', 'You will lose this round.', 'Stop', o.exit) });
  nextQ();
}
function optsHtml(q, act = 'qans') {
  const two = q.opts.length > 3 && q.opts.every(x => x.length < 17);
  return `<div class="opts ${two ? 'two' : ''}">${q.opts.map((x, i) => `<button class="opt" data-a="${act}:${i}"><span class="${q.arts ? 'c-' + x : ''}">${esc(x)}</span></button>`).join('')}</div>`;
}
const promptHtml = q => `<div class="prompt stack"><p class="mute">${q.head}</p>${q.hear ? `<button class="speak" data-a="replay" aria-label="Play again">${icon('sound')}</button>` : q.sent ? `<p class="sent">${q.sent}</p>` : `<p class="big">${q.big}</p>`}</div>`;
function nextQ() {
  const q = QZ.q = QZ.qs[QZ.i];
  if (!q) return QZ.done(QZ);
  QZ.lock = false;
  $('#qbar').style.width = QZ.i / QZ.qs.length * 100 + '%';
  $('#qbody').innerHTML = promptHtml(q) + optsHtml(q) + '<div id="qwhy"></div>';
  if (q.say) speak(q.say);
}
A.replay = () => { const q = curQ(); if (q && q.say) speak(q.say); };
const curQ = () => $('#bossq') ? BS.q : QZ && QZ.q;
function settle(q, i) {
  const ok = i === q.ok;
  mistake(q.key, ok); if (q.w) grade(q.w, ok);
  if (q.after) speak(q.after);
  return ok;
}
A.qans = (i, el) => {
  if (QZ.lock) return; QZ.lock = true;
  const q = QZ.q, ok = settle(q, +i);
  $$('.opt').forEach((b, j) => b.classList.add(j === q.ok ? 'ok' : j === +i ? 'no' : 'dim'));
  if (ok) { sfx('ok'); if (!q.again) QZ.right++; } else { sfx('no'); buzz(80); QZ.wrong++; if (!QZ.noRedo) QZ.qs.push({ ...q, again: true }); }
  QZ.i++; if (QZ.onAns) QZ.onAns(q, ok);
  $('#qwhy').innerHTML = `<div class="why ${ok ? '' : 'no'}"><b>${ok ? pick(L(['Richtig!', 'Super!', 'Genau!', 'Sehr gut!'], ['Correct!', 'Great!', 'Exactly!', 'Very good!'])) : L('Leider falsch.', 'Not quite.')}</b><br>${q.why || ''}</div><button class="btn" style="margin-top:12px" data-a="qnext">${L('Weiter', 'Next')}</button>`;
  $('#qwhy').scrollIntoView({ block: 'end' });
};
A.qnext = () => nextQ();

/* ---------- flash cards ---------- */
let FC;
function runCards(words, title, done, exit, learn) {
  FC = { q: [...words], n: words.length, seen: 0, done, learn };
  screen(`<div class="game">${topbar(title, '<span class="cond" id="fcn"></span>')}<div class="body" id="fc"></div></div>`, { back: exit });
  card();
}
function card() {
  const w = FC.w = FC.q[0]; if (!w) return FC.done(FC);
  $('#fcn').textContent = FC.q.length + ' left';
  const more = w.lang ? esc(w.de) : w.type === 'n' ? (w.pl === '-' ? 'no plural' : 'die ' + esc(w.pl)) : w.type === 'v' ? 'er ' + esc(w.perf) : '';
  const back = `<hr><p style="font-weight:700;font-size:21px">${esc(w.en)}</p><p class="mute">${more}</p>${w.ex ? `<p style="margin-top:12px">${esc(w.ex)}</p><button class="icon" style="margin:6px auto 0" data-a="sayex" aria-label="Play the sentence">${icon('sound')}</button>` : ''}`;
  $('#fc').innerHTML = `<div class="flash"><p class="w">${artSpan(w)}</p><button class="icon" style="margin:8px auto 0" data-a="sayw" aria-label="Play the word">${icon('sound')}</button><div id="fback" ${FC.learn ? '' : 'hidden'}>${back}</div></div><div id="fbtn">${FC.learn ? '<button class="btn" data-a="fcok:1">Got it</button>' : '<button class="btn" data-a="flip">Show answer</button>'}</div>`;
  speak(D.say.word(w));
}
A.sayw = () => speak(D.say.word(FC.w)); A.sayex = () => speak(D.say.ex(FC.w));
A.flip = () => { sfx('tap'); $('#fback').hidden = false; $('#fbtn').innerHTML = '<div class="row"><button class="btn red" data-a="fcok:0">Not yet</button><button class="btn" data-a="fcok:1">I knew it</button></div>'; };
A.fcok = k => {
  const w = FC.q.shift();
  if (FC.learn) { if (!S.srs[w.id]) S.srs[w.id] = { b: 0, due: dayNum(), ok: 0, bad: 0 }; save(); }
  else { grade(w, k === '1'); mistake(wKey(w), k === '1'); if (k === '0') FC.q.push(w); else FC.seen++; sfx(k === '1' ? 'ok' : 'no'); }
  card();
};

/* ---------- sentence train ---------- */
let ST;
function runTrains(list, title, done, exit) {
  ST = { list, i: 0, right: 0, wrong: 0, done };
  screen(`<div class="game">${topbar(title, `<span class="cond" id="stn"></span>`)}<div class="body" id="st"></div></div>`, { back: () => confirmBox('Stop here?', 'You will lose this round.', 'Stop', exit) });
  nextTrain();
}
function nextTrain() {
  const t = ST.t = ST.list[ST.i]; if (!t) return ST.done(ST);
  ST.put = [0]; ST.miss = false; ST.lock = false;
  do ST.mix = shuffle(t.parts.map((x, i) => i).slice(1)); while (t.parts.length > 3 && ST.mix.every((v, i) => v === i + 1));
  drawTrain();
}
function drawTrain(state) {
  const t = ST.t; $('#stn').textContent = `${ST.i + 1}/${ST.list.length}`;
  $('#st').innerHTML = `<p class="mute" style="margin-top:8px">Couple the wagons in the right order</p><p style="font:700 20px/1.35 Barlow;margin:4px 0 12px">${esc(t.en)}</p>
  <div class="track ${state === 'go' ? 'go' : ''}"><div style="width:96px;margin-bottom:0">${loco()}</div>${ST.put.map((p, k) => `<button class="wag ${k ? '' : 'loco'} ${state === 'bad' && k && t.parts[p] !== t.parts[k] ? 'bad' : ''}" data-a="unwag:${k}">${esc(t.parts[p])}</button>`).join('')}</div>
  <div class="yard">${ST.mix.map(p => ST.put.includes(p) ? '' : `<button class="wag" data-a="wag:${p}">${esc(t.parts[p])}</button>`).join('')}</div>
  <div style="margin-top:auto" id="stb">${state === 'show' ? `<div class="why no" style="margin-bottom:12px"><b>So ist es richtig:</b><br>${esc(t.de)}</div><button class="btn" data-a="wnext">Weiter</button>` : ST.put.length === t.parts.length && !ST.lock ? '<button class="btn" data-a="depart">Abfahrt!</button>' : ''}</div>`;
}
A.wag = p => { if (ST.lock) return; ST.put.push(+p); sfx('tap'); drawTrain(); };
A.unwag = k => { if (ST.lock || k === '0') return; ST.put.splice(+k, 1); sfx('tap'); drawTrain(); };
A.depart = () => {
  const t = ST.t, ok = ST.put.every((p, k) => t.parts[p] === t.parts[k]);
  if (ok) {
    ST.lock = true; if (!ST.miss) ST.right++; sfx('horn'); speak(D.say.train(t));
    const list = ST; drawTrain('go'); setTimeout(() => { if (ST === list && $('#st')) { $('#stb').innerHTML = `<div class="why" style="margin-bottom:12px"><b>Richtig!</b><br>${esc(t.de)}</div><button class="btn" data-a="wnext">Weiter</button>`; } }, 700);
  } else if (!ST.miss) { ST.miss = true; ST.wrong++; sfx('no'); buzz(80); drawTrain('bad'); toast('Not yet. Red wagons are in the wrong place.'); }
  else { ST.lock = true; sfx('no'); drawTrain('show'); speak(D.say.train(t)); }
};
A.wnext = () => { ST.i++; nextTrain(); };

/* ---------- dictation ---------- */
let DK;
const normal = s => s.toLowerCase().replace(/[.,!?;:„“"–-]/g, ' ').replace(/\s+/g, ' ').trim();
function runDictation(en) {
  const pool = (en ? D.ewords.map(w => ({ de: w.ex, en: w.w + ' = ' + w.de, c: D.say.ex(w) })) : [...D.trains.flat().map(t => ({ de: t.de, en: t.en, c: D.say.train(t) })), ...D.words.map(w => ({ de: w.ex, en: w.full + ' = ' + w.en, c: D.say.ex(w) }))]).filter(x => x.de.length < 60);
  DK = { list: shuffle(pool).slice(0, 8), i: 0, right: 0, en };
  screen(`<div class="game">${topbar(en ? 'Dictation' : 'Diktat', '<span class="cond" id="dkn"></span>')}<div class="body stack" id="dk"></div></div>`, { back: en ? A.english : A.play }); nextDk();
}
function nextDk() {
  const x = DK.x = DK.list[DK.i];
  if (!x) return result({ title: L('Diktat', 'Dictation'), stars: DK.right >= 7 ? 3 : DK.right >= 5 ? 2 : DK.right >= 3 ? 1 : 0, lines: [`${DK.right} of ${DK.list.length} sentences right`], xp: DK.right * 6, coins: DK.right, again: DK.en ? 'edict' : 'dict', out: DK.en ? 'english' : 'play' });
  $('#dkn').textContent = `${DK.i + 1}/${DK.list.length}`;
  $('#dk').innerHTML = `<div class="row" style="justify-content:center;padding:16px 0"><button class="speak" style="margin:0" data-a="dkplay" aria-label="Play">${icon('sound')}</button><button class="btn sec slim" data-a="dkplay:slow">Slower</button></div><input type="text" id="dkin" placeholder="Type what you hear" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false">${DK.en ? '' : `<div class="uml">${['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(c => `<button data-a="umlaut:${c}">${c}</button>`).join('')}</div>`}<div id="dkr"><button class="btn" data-a="dkcheck">Check</button></div>`;
  speak(x.c);
}
A.dict = () => runDictation(false); A.edict = () => runDictation(true);
A.dkplay = s => speak(DK.x.c, { rate: s === 'slow' ? .7 : 1 });
A.umlaut = c => { const i = $('#dkin'); if (i.disabled) return; i.setRangeText(c, i.selectionStart, i.selectionEnd, 'end'); i.focus(); };
A.dkcheck = () => {
  const inp = $('#dkin'), a = normal(inp.value).split(' '), b = DK.x.de.split(' '), ok = normal(inp.value) === normal(DK.x.de);
  if (!inp.value.trim()) return; inp.disabled = true;
  if (ok) { DK.right++; sfx('ok'); } else sfx('no');
  const html = b.map(w => { const k = a.indexOf(normal(w)); if (k >= 0) a.splice(k, 1); return k >= 0 || !normal(w) ? esc(w) : `<u><b>${esc(w)}</b></u>`; }).join(' ');
  DK.i++; $('#dkr').innerHTML = `<div class="why ${ok ? '' : 'no'}" style="margin:0 0 12px"><b>${ok ? L('Perfekt!', 'Perfect!') : 'Almost. Check the underlined words:'}</b><br>${html}<br><span class="small">${esc(DK.x.en)}</span></div><button class="btn" data-a="dknext">${L('Weiter', 'Next')}</button>`;
};
A.dknext = nextDk;

/* ---------- pairs ---------- */
let PR;
function runPairs(en) {
  const all = en ? D.ewords : D.words, pool = shuffle(all.filter(w => S.srs[w.id])), ws = (pool.length >= 24 ? pool : shuffle(all)).slice(0, 24);
  PR = { en, best: en ? 'epairs' : 'pairs', lab: w => en ? w.de : w.en, ws, r: 0, t0: Date.now(), miss: 0 };
  screen(`<div class="game">${topbar(L('Paare', 'Pairs'), '<span class="cond" id="prt"></span>')}<div class="body"><div class="pairs" id="pr"></div></div></div>`, { back: en ? A.english : A.play });
  const iv = setInterval(() => $('#prt').textContent = mmss((Date.now() - PR.t0) / 1000), 500); leave(() => clearInterval(iv)); pairRound();
}
function pairRound() {
  const g = PR.ws.slice(PR.r * 6, PR.r * 6 + 6); PR.left = 6; PR.sel = null;
  if (!g.length) {
    const s = Math.round((Date.now() - PR.t0) / 1000), old = S.best[PR.best]; if (!old || s < old) S.best[PR.best] = s;
    return result({ title: L('Paare', 'Pairs'), stars: s < 75 ? 3 : s < 120 ? 2 : 1, lines: [`Time: ${mmss(s)}`, `Best: ${mmss(S.best[PR.best])}`, `${PR.miss} wrong tries`], xp: 25, coins: 8, again: PR.en ? 'epairs' : 'pairs', out: PR.en ? 'english' : 'play' });
  }
  const l = shuffle(g), r = shuffle(g); $('#pr').innerHTML = l.map((w, i) => `<button class="opt" data-a="pair:l:${esc(w.id)}">${esc(w.full)}</button><button class="opt" data-a="pair:r:${esc(r[i].id)}">${esc(PR.lab(r[i]))}</button>`).join('');
}
A.pairs = () => runPairs(false); A.epairs = () => runPairs(true);
A.pair = (side, id, el) => {
  if (!PR.sel || PR.sel.side === side) { $$('.pairs .sel').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); PR.sel = { side, id, el }; return sfx('tap'); }
  const s = PR.sel; PR.sel = null; s.el.classList.remove('sel');
  const ok = PR.lab(wordById[s.id]) === PR.lab(wordById[id]);
  if (ok) { sfx('coin'); [s.el, el].forEach(x => x.classList.add('gone')); grade(wordById[side === 'l' ? id : s.id], true); if (!--PR.left) { PR.r++; setTimeout(() => $('#pr') && pairRound(), 250); } }
  else { PR.miss++; sfx('no'); [s.el, el].forEach(x => { x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 300); }); }
};

/* ---------- result ---------- */
const stars = n => `<span class="stars">${[1, 2, 3].map(i => `<span class="${i <= n ? 'on' : ''}">${icon('star')}</span>`).join('')}</span>`;
function result({ title, stars: n, lines, xp, coins, again, out, next }) {
  today().game++; reward(xp, coins); sfx(n ? 'win' : 'lose'); Music.stop();
  screen(`<div class="game pad"><div class="stack center" style="margin:auto 0">${`<div style="width:130px;margin:0 auto">${fox()}</div>`}<h1>${n ? pick(L(['Geschafft!', 'Ausgezeichnet!', 'Weiter so!'], ['Well done!', 'Excellent!', 'Keep going!'])) : L('Noch einmal!', 'Try again!')}</h1><p class="mute">${title}</p>
  <div style="display:flex;justify-content:center;transform:scale(2);margin:26px">${stars(n)}</div><div class="panel">${lines.map(l => `<p>${l}</p>`).join('')}<p style="font-weight:700;margin-top:8px">+${xp} XP, +${coins} coins</p></div></div>
  <div class="stack">${next ? `<button class="btn" data-a="${next}">${L('Weiter', 'Next')}</button>` : ''}<button class="btn ${next ? 'sec' : ''}" data-a="${again}">Play again</button><button class="btn sec" data-a="${out}">Back</button></div></div>`, { back: () => A[out.split(':')[0]](...out.split(':').slice(1)) });
}
