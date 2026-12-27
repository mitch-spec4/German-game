'use strict';
/* ---------- English section: level B1 to B2, separate from the German exam progress ---------- */
const eWords = u => D.ewords.filter(w => w.unit === +u);
const eOthers = (w, f, n = 2, same = true) => {
  const seen = new Set([f(w)]), out = [];
  for (const o of [...shuffle(D.ewords.filter(x => x.type === w.type && x.unit === w.unit)), ...shuffle(D.ewords.filter(x => x.type === w.type)), ...shuffle(D.ewords)]) {
    const v = f(o); if (!seen.has(v) && !(same && tooClose(w, o))) { seen.add(v); out.push(v); if (out.length === n) break; }
  }
  return out;
};
const blank = w => {
  const i = w.ex.toLowerCase().indexOf(w.w.replace(/^to /, '').toLowerCase());
  return i < 0 ? '' : w.ex.slice(0, i) + '___' + w.ex.slice(i + w.w.replace(/^to /, '').length);
};
const EQ = {
  mean: (w, n = 2) => mk({ key: wKey(w), w, head: 'What does it mean?', big: esc(w.w), plain: w.w, say: D.say.word(w), why: `${esc(w.w)} = ${esc(w.de)}<br>${esc(w.ex)}` }, w.en, eOthers(w, x => x.en, n)),
  de: (w, n = 2) => mk({ key: wKey(w), w, head: 'How do you say it in English?', big: esc(w.de), plain: w.de, after: D.say.word(w), why: esc(w.ex) }, w.w, eOthers(w, x => x.w, n)),
  def: (w, n = 2) => mk({ key: wKey(w), w, head: 'Which word is it?', sent: esc(w.en), plain: w.en, after: D.say.word(w), why: `${esc(w.w)} = ${esc(w.de)}<br>${esc(w.ex)}` }, w.w, eOthers(w, x => x.w, n)),
  hear: (w, n = 3) => mk({ key: wKey(w), w, head: 'Listen. Which word is it?', big: '', plain: '♪', say: D.say.word(w), hear: true, why: `${esc(w.w)} = ${esc(w.de)}` }, w.de, eOthers(w, x => x.de, n)),
  gap: w => { const s = blank(w); return s ? mk({ key: wKey(w), w, head: 'Fill the gap', sent: esc(s).replace('___', '<span class="gap">&nbsp;</span>'), plain: s.replace('___', '…'), after: D.say.ex(w), why: `${esc(w.ex)}<br>${esc(w.w)} = ${esc(w.en)}` }, w.w, eOthers(w, x => x.w)) : EQ.def(w); },
  gram: i => { const q = Q.gram(i); q.key = 'Eg:' + i.id; return q; },
  word: w => EQ[pick(['mean', 'de', 'def', 'hear', 'gap'])](w),
  byKey: k => k[1] === 'w' ? wordById[k.slice(3)] && EQ.word(wordById[k.slice(3)]) : gramById[k.slice(3)] && EQ.gram(gramById[k.slice(3)])
};

A.english = () => {
  const due = dueWords(D.ewords).length, m = Object.keys(S.emist).length, t = (a, i, n, d) => `<button class="tile" data-a="${a}">${icon(i)}<span><b>${n}</b><small>${d}</small></span></button>`, b = S.best.rally;
  screen(`${hudBar()}<div class="pad stack" style="padding-top:4px"><button class="rallycard big" data-a="rally:english">${rallyArt()}<span class="lab"><b>Snow Rally</b>3D race. The right answer is your turbo.${b ? `<br>Best place: ${b}` : ''}</span></button>
  <div class="tiles" style="margin-top:12px">${t('ereview', 'cards', 'Review', due ? due + ' words due' : 'Nothing due')}${t('emistakes', 'err', 'Mistakes', m ? m + ' to fix' : 'None open')}${t('edict', 'ear', 'Dictation', 'Listen and type')}${t('epairs', 'pairs', 'Pairs', S.best.epairs ? 'Best: ' + mmss(S.best.epairs) : 'Match against the clock')}</div>
  <h2 style="margin-top:22px">Words</h2><div class="panel">${D.eunits.map((u, i) => { const ws = eWords(i), k = known(ws); return `<button class="li" data-a="eunit:${i}"><span style="width:26px">${icon(u.ic)}</span><span class="grow"><b>${u.t}</b><br><span class="small mute">${k} of ${ws.length} learned</span></span>${stars(S.eunit['w' + i] || 0)}</button>`; }).join('')}</div>
  <h2 style="margin-top:22px">Grammar</h2><div class="panel">${D.egrammar.map((g, i) => `<button class="li" data-a="etopic:${i}"><b class="grow">${g.t}</b>${stars(S.eunit['g' + i] || 0)}</button>`).join('')}</div>
  <button class="btn sec" data-a="edictionary">Dictionary: ${D.ewords.length} words</button><p class="small mute">Level B1 to B2. English does not count towards your German exam readiness.</p></div>`, { tab: 'english' });
};
const eDone = (k, title, n, again) => z => { const s = pct(z.right, n); if (s > (S.eunit[k] || 0)) S.eunit[k] = s; result({ title, stars: s, lines: [`${z.right} of ${n} right first time`], xp: s ? 40 : 10, coins: s ? 8 : 0, again, out: 'english' }); };
A.eunit = i => {
  const u = D.eunits[i], ws = eWords(i), fresh = ws.filter(w => !S.srs[w.id]);
  const quiz = () => { const qs = shuffle(ws).map((w, j) => [EQ.de, EQ.mean, EQ.gap, EQ.hear, EQ.def][j % 5](w)); runQuiz({ title: u.t, qs, exit: A.english, done: eDone('w' + i, u.t, qs.length, 'eunit:' + i) }); };
  fresh.length ? runCards(fresh, u.t, quiz, A.english, true) : quiz();
};
A.etopic = i => {
  const g = D.egrammar[i];
  introFn = () => { const qs = shuffle(g.items).map(EQ.gram); runQuiz({ title: g.t, qs, exit: A.english, done: eDone('g' + i, g.t, qs.length, 'etopic:' + i) }); };
  screen(`${topbar(g.t)}<div class="pad stack"><div class="panel lesson">${g.h}</div><button class="btn" data-a="go">Practise</button></div>`, { back: A.english });
};
A.ereview = () => {
  const ws = shuffle(dueWords(D.ewords)).slice(0, 20);
  if (!ws.length) return modal('<h2>Nothing due</h2><p>Learn new words in a unit below. They come back here at the right time.</p><button class="btn" data-a="close">OK</button>');
  runCards(ws, 'Review', f => result({ title: 'Review', stars: 3, lines: [`${f.n} words reviewed`, `${dueWords(D.ewords).length} still due`], xp: f.n * 2, coins: Math.ceil(f.n / 3), again: 'ereview', out: 'english' }), A.english);
};
A.emistakes = () => {
  const qs = shuffle(Object.keys(S.emist)).slice(0, 15).map(EQ.byKey).filter(Boolean), n = qs.length;
  if (!n) return modal('<h2>No open mistakes</h2><p>Everything you get wrong in English lands here. Answer it correctly twice and it disappears.</p><button class="btn" data-a="close">OK</button>');
  runQuiz({ title: 'Mistakes', qs, exit: A.english, noRedo: true, done: z => result({ title: 'Mistakes', stars: pct(z.right, n), lines: [`${z.right} of ${n} right`, `${Object.keys(S.emist).length} left`], xp: z.right * 3, coins: Math.ceil(z.right / 3), again: 'emistakes', out: 'english' }) });
};
A.edictionary = () => {
  screen(`${topbar('Dictionary')}<div class="pad stack"><input type="search" id="vs" placeholder="Search English or German" autocomplete="off"><div class="panel" id="vl"></div></div>`, { back: A.english });
  const list = () => { const q = $('#vs').value.toLowerCase().trim(); $('#vl').innerHTML = D.ewords.filter(w => !q || w.w.includes(q) || w.de.toLowerCase().includes(q)).map(w => `<button class="li" data-a="eword:${esc(w.id)}"><span class="grow"><b>${esc(w.w)}</b><br><span class="small mute">${esc(w.de)}</span></span>${S.srs[w.id] ? `<span class="tag ${S.srs[w.id].b >= 3 ? 'ok' : ''}">${S.srs[w.id].b}/7</span>` : ''}</button>`).join('') || '<p>No word found.</p>'; };
  $('#vs').addEventListener('input', list); list();
};
A.eword = id => { const w = FC_w(id); modal(`<h1>${esc(w.w)}</h1><p style="font-weight:700">${esc(w.en)}</p><p>${esc(w.de)}</p><p>${esc(w.ex)}</p><div class="row"><button class="btn sec" data-a="sayw">Word</button><button class="btn sec" data-a="sayex">Sentence</button></div><button class="btn" data-a="close">Close</button>`); A.sayw(); };

/* ---------- rally menu ---------- */
const rallyArt = () => `<svg viewBox="0 0 390 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f9cc9"/><stop offset=".6" stop-color="#f3cfa6"/></linearGradient></defs><path fill="url(#ra)" d="M0 0h390v150H0z"/><path fill="#8ea6c0" d="M0 88l50-42 34 26 48-52 52 50 40-30 62 46 40-34 64 40v60H0z"/><path fill="#fff" opacity=".8" d="M132 20l20 19-14 5-9-6-12 7zM224 40l18 13-16 4-13-7z"/><path fill="#dfeaf5" d="M0 100q90-22 200-8t190-6v64H0z"/><path fill="#5d6f86" d="M196 92h12l70 58H112z"/><path fill="#e8f1fa" d="M190 104l-34 46h12l28-46zM212 104l30 46h12l-36-46z"/>${[20, 62, 100, 302, 338, 372].map((x, i) => `<path fill="#1d3b3a" d="M${x} ${44 + i % 3 * 9}l17 30h-9l13 24h-42l13-24h-9z"/><path fill="#eef6ff" opacity=".85" d="M${x} ${44 + i % 3 * 9}l8 14-7-3-8 4z"/>`).join('')}<g><path fill="#d9431e" d="M228 104l10-20h48l10 20 6 8v22h-80v-22z"/><path fill="#16232e" d="M241 88h42l7 15h-56z"/><path fill="#b83313" d="M228 80h68v5h-68z"/><path fill="#ff5a4a" d="M225 111h14v7h-14zM285 111h14v7h-14z"/><path fill="#fff" d="M251 110h22v9h-22z"/><path fill="#10181f" d="M224 128h17v13h-17zM283 128h17v13h-17zM222 121h80v7h-80z"/></g></svg>`;
const R_SETS = {
  ewords: ['English: definitions', 'Read the definition, take the right word', () => D.ewords.filter(w => w.w.length < 15 && w.en.length < 52), w => EQ.def(w)],
  ede: ['English: German to English', 'Read the German word, take the English one', () => D.ewords.filter(w => w.w.length < 15), w => EQ.de(w)],
  egram: ['English: grammar', 'Take the lane that fills the gap', () => D.egrammar.flatMap(g => g.items).filter(i => i.opts.every(o => o.length < 14)), i => EQ.gram(i)],
  art: ['German: der, die, das', 'Take the lane with the right article', () => { const n = D.words.filter(w => w.art), m = n.filter(w => S.srs[w.id]); return m.length > 25 ? m : n; }, w => Q.art(w)],
  gram: ['German: grammar', 'Take the lane that fills the gap', () => D.grammar.flatMap(g => g.items).filter(i => i.opts.every(o => o.length < 13) && i.s.length < 62), i => Q.gram(i)],
  words: ['German: words', 'Read the English word, take the German one', () => D.words.filter(w => w.full.length < 16), w => Q.rev(w, 2)]
};
A.rally = from => {
  const en = from === 'english', ks = Object.keys(R_SETS), order = en ? ks : [...ks.slice(3), ...ks.slice(0, 3)];
  screen(`${topbar('Snow Rally')}<div class="pad stack"><div class="rallycard">${rallyArt()}</div><p class="mute">Twelve gates to the finish. Tap or swipe to change lanes. The right answer gives you a turbo, a wrong one sends you into deep snow.</p><h2>What do you want to practise?</h2><div class="panel">${order.map(k => `<button class="li" data-a="race:${k}:${from}"><span class="grow"><b>${R_SETS[k][0]}</b><br><span class="small mute">${R_SETS[k][1]}</span></span><span style="width:22px">${icon('right')}</span></button>`).join('')}</div></div>`, { back: () => A[from]() });
};
A.race = (k, from) => {
  ac(); const [name, , list, mkq] = R_SETS[k]; let bag = []; const exit = () => A.rally(from);
  const o = { title: name, count: 12, exit, make: () => { if (!bag.length) bag = shuffle(list()); return mkq(bag.pop()); } };
  runRally({ ...o, done: r => {
    const st = r.pos === 1 ? 3 : r.pos <= 3 ? 2 : r.pos <= 4 ? 1 : 0; if (!S.best.rally || r.pos < S.best.rally) S.best.rally = r.pos;
    result({ title: 'Snow Rally: ' + name, stars: st, lines: [`Place ${r.pos} of 6`, `${r.right} of ${r.n} gates right`, `Top speed ${r.top} km/h`], xp: 10 + r.right * 4, coins: r.right + (7 - r.pos) * 2, again: `race:${k}:${from}`, out: 'rally:' + from });
  }, flat: () => { toast('This phone cannot show 3D. Here is the train version.'); runRunner({ ...o, count: 12, done: r => result({ title: name, stars: Math.max(0, r.lives), lines: [`${r.right} of 12 gates right`], xp: 10 + r.right * 3, coins: r.coins, again: `race:${k}:${from}`, out: 'rally:' + from }) }); } });
};
