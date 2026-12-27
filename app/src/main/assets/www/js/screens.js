'use strict';
const STG = [['Neue Wörter 1', 'cards', 'Learn the first words'], ['Gleiswechsel', 'train', 'Steer onto der, die or das'], ['Neue Wörter 2', 'cards', 'Learn the rest'], ['Grammatik', 'gram', ''], ['Wortsturm', 'bolt', 'Defend the station'], ['Satzzug', 'link', 'Build sentences'], ['Boss', 'boss', '']];
const sKey = (c, s) => c + '-' + s, got = (c, s) => S.stages[sKey(c, s)] || 0;
const cityOpen = c => S.set.all || c === 0 || got(c - 1, 6) > 0, stageOpen = (c, s) => S.set.all || (cityOpen(c) && (s === 0 || got(c, s - 1) > 0));
function nextStage() { for (let c = 0; c < 12; c++) for (let s = 0; s < 7; s++) if (!got(c, s)) return [c, s]; return null; }
const daysLeft = () => { if (!S.set.date) return null; const [y, m, d] = S.set.date.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5) - dayNum(); };

function drawNav(tab) {
  const due = dueWords().length;
  nav.innerHTML = [['map', 'map', 'Reise'], ['speak', 'mic', 'Sprechen'], ['play', 'game', 'Üben'], ['exam', 'exam', 'Prüfung'], ['english', 'chat', 'English'], ['me', 'me', 'Profil']].map(([a, i, l]) => `<button data-a="${a}" class="${a === tab ? 'on' : ''}">${icon(i)}${l}${a === 'play' && due ? `<i>${due > 99 ? '99+' : due}</i>` : ''}</button>`).join('');
}
const hudBar = () => { const l = levelOf(S.xp), a = xpFor(l), b = xpFor(l + 1); return `<div class="hud"><div class="lvl">Level ${l}<div class="bar"><b style="width:${(S.xp - a) / (b - a) * 100}%"></b></div></div><span>${icon('flame')}${streakNow()}</span><span>${icon('coin')}${S.coins}</span></div>`; };

/* ---------- map ---------- */
function quests() { const d = today(); return [[`${S.set.goal} XP sammeln`, d.xp, S.set.goal, ''], ['20 Wörter üben', d.rev, 20, 'review'], ['1 Prüfungsteil machen', d.exam, 1, 'exam']]; }
function plan() {
  const n = daysLeft(), left = D.words.filter(w => !S.srs[w.id]).length;
  if (n === null) return '<button data-a="setdate" style="text-decoration:underline">Set your exam date to get a daily plan</button>';
  if (n < 0) return 'Your exam date is over. How did it go? You can set a new date in Profil.';
  if (n === 0) return 'Your exam is today. Viel Erfolg! You can do it.';
  const learn = Math.max(1, n - Math.min(7, Math.floor(n / 4)));
  return `<b>${n} ${n === 1 ? 'day' : 'days'} until your exam.</b> ${left ? `Learn about ${Math.ceil(left / learn)} new words a day` : 'You have met all the words. Keep reviewing'}${n <= 14 ? ' and do one exam part daily.' : '.'}`;
}
A.map = () => {
  const nx = nextStage(), due = dueWords().length;
  screen(`${hudBar()}<div class="today"><div class="panel stack"><p>${plan()}</p><div>${quests().map(q => `<div class="quest ${q[1] >= q[2] ? 'done' : ''}"><span class="tick">${q[1] >= q[2] ? icon('tick') : ''}</span><span class="grow">${q[0]}</span><span class="mute">${Math.min(q[1], q[2])}/${q[2]}</span></div>`).join('')}</div>
  ${nx ? `<button class="btn" data-a="stage:${nx[0]}:${nx[1]}">Weiter: ${CITIES[nx[0]].name}, ${STG[nx[1]][0]}</button>` : ''}${due ? `<button class="btn sec" data-a="review">${due} ${due === 1 ? 'word' : 'words'} to review</button>` : ''}</div></div>
  <div class="line">${CITIES.map((c, i) => { const n = [0, 1, 2, 3, 4, 5, 6].reduce((s, k) => s + got(i, k), 0), open = cityOpen(i), here = nx && nx[0] === i; return `<div class="stop ${got(i, 6) ? 'done' : here ? 'now' : ''} ${open ? '' : 'lock'}" ${here ? 'id="here"' : ''}>${here ? fox('hero') : ''}<button class="city" data-a="city:${i}">${skyline(i)}<span class="lab"><b>${c.name}</b>${c.theme}</span><span class="st">${open ? icon('star') + n + '/21' : icon('lock')}</span></button></div>`; }).join('')}</div>`, { tab: 'map' });
};
A.city = c => {
  c = +c; if (!cityOpen(c)) { sfx('no'); return toast(`Beat the boss in ${CITIES[c - 1].name} first.`); }
  screen(`<div class="sky">${skyline(c)}<button class="icon" data-a="back" aria-label="Back">${icon('back')}</button><h1>${CITIES[c].name}</h1></div><div class="pad stack">${STG.map((s, i) => { const o = stageOpen(c, i); return `<button class="stage ${o ? '' : 'lock'} ${i === 6 ? 'boss' : ''}" data-a="stage:${c}:${i}"><span class="n">${icon(o ? s[1] : 'lock')}</span><span class="grow"><b>${i === 6 ? BOSSES[c][0] : s[0]}</b><span class="small" style="opacity:.85">${i === 3 ? cityGram(c).map(g => g.t).join(' + ') : i === 6 ? 'Boss fight' : s[2]}</span></span>${stars(got(c, i))}</button>`; }).join('')}</div>`, { back: A.map });
};

/* ---------- stages ---------- */
const pct = (r, n) => { const p = r / n; return p >= .9 ? 3 : p >= .7 ? 2 : p >= .5 ? 1 : 0; };
function endStage(c, s, n, lines, xp, coins) {
  const k = sKey(c, s), old = S.stages[k] || 0; if (n > old) S.stages[k] = n;
  if (c === 11 && s === 6 && n && !old) { reward(300, 100); return finale(); }
  const more = n && s < 6 ? `stage:${c}:${s + 1}` : n && c < 11 ? `city:${c + 1}` : '';
  result({ title: `${CITIES[c].name}: ${s === 6 ? BOSSES[c][0] : STG[s][0]}`, stars: n, lines, xp: n ? xp : Math.round(xp / 4), coins: n ? coins : 0, again: `stage:${c}:${s}`, out: 'city:' + c, next: more });
}
A.stage = (c, s) => {
  c = +c; s = +s; if (!stageOpen(c, s)) { sfx('no'); return toast('Finish the stage before it first.'); }
  const exit = () => A.city(c), ws = cityWords(c), nouns = ws.filter(w => w.art), title = CITIES[c].name;
  if (s === 0 || s === 2) {
    const set = s === 0 ? ws.filter((w, i) => i % 2 === 0) : ws.filter((w, i) => i % 2);
    const quiz = () => { const qs = shuffle(set).slice(0, 14).map((w, i) => i % 3 === 0 ? Q.rev(w) : i % 3 === 1 ? Q.mean(w) : Q.word(w)), n = qs.length; runQuiz({ title, qs, exit, done: z => endStage(c, s, pct(z.right, n), [`${z.right} of ${n} right first time`], 40, 8) }); };
    const fresh = set.filter(w => !S.srs[w.id]); return fresh.length ? runCards(fresh, title, quiz, exit, true) : quiz();
  }
  if (s === 1) { let bag = []; return intro('Gleiswechsel', 'Tap the left, middle or right track, or swipe. Drive through the gate with the correct article. Coins on the tracks are yours.', () => runRunner({ make: () => { if (!bag.length) bag = shuffle(nouns); return Q.art(bag.pop()); }, count: 15, city: c, exit, done: r => endStage(c, s, r.lives > 0 ? r.lives : 0, [`${r.right} of 15 gates`, `${r.score} points`], 45, 8 + r.coins) }), exit); }
  if (s === 3) return lesson(cityGram(c), () => { const qs = shuffle(cityGram(c).flatMap(g => g.items)).slice(0, 12).map(Q.gram), n = qs.length; runQuiz({ title, qs, exit, done: z => endStage(c, s, pct(z.right, n), [`${z.right} of ${n} right first time`], 50, 10) }); }, exit);
  if (s === 4) return intro('Wortsturm', 'Words are falling on your station. Pick the meaning of the yellow word before it hits the roof. Five hits charge the lightning.', () => runStorm({ words: ws, count: 20, city: c, exit, done: r => endStage(c, s, r.lives > 0 ? r.lives : 0, [`${r.right} words stopped`, `${r.score} points`], 45, 8 + r.coins) }), exit);
  if (s === 5) return runTrains(shuffle(D.trains[c]), title, r => endStage(c, s, pct(r.right, r.list.length), [`${r.right} of ${r.list.length} trains right first time`], 50, 10), exit);
  intro(BOSSES[c][0], 'Answer before the bar runs out. Fast answers and every third hit in a row do double damage. You can use jokers from the shop.', () => runBoss(c, b => endStage(c, s, b.me <= 0 ? 0 : b.miss === 0 ? 3 : b.miss <= 2 ? 2 : 1, [b.me > 0 ? 'Boss defeated!' : 'The boss was stronger this time.', `${b.miss} mistakes`], 80, 15 + b.coins), exit), exit, bossArt(c));
};
let introFn;
function intro(t, text, go, back, art) { introFn = go; screen(`<div class="game">${topbar('')}<div class="pad stack center" style="margin:auto 0"><div style="width:180px;margin:0 auto">${art || (t === 'Wortsturm' ? fox() : loco())}</div><h1>${t}</h1><p class="mute">${text}</p></div><div class="pad"><button class="btn" data-a="go">Los!</button></div></div>`, { back }); }
A.go = () => { ac(); introFn(); };
function lesson(gs, go, back, label = 'Start the exercise') { introFn = go; screen(`${topbar(gs.length > 1 ? 'Grammatik' : gs[0].t)}<div class="pad stack">${gs.map(g => `<div class="panel lesson"><h2>${g.t}</h2><p class="mute">${g.en}</p>${g.h}</div>`).join('')}<button class="btn" data-a="go">${label}</button></div>`, { back }); }
function finale() {
  sfx('win'); screen(`<div class="game pad"><div class="stack center" style="margin:auto 0"><div style="width:170px;margin:0 auto">${fox()}</div><h1>Endstation Berlin!</h1><p>You crossed Germany, learned ${D.words.length} words and beat all twelve bosses. Now take the mock exams until every module is above 60 points.</p><p class="mute">+300 XP, +100 coins</p></div><button class="btn" data-a="exam">To the exam centre</button></div>`, { back: A.map });
}

/* ---------- practice ---------- */
A.play = () => {
  const due = dueWords().length, m = Object.keys(S.mist).length, t = (a, i, n, d) => `<button class="tile" data-a="${a}">${icon(i)}<span><b>${n}</b><small>${d}</small></span></button>`;
  screen(`${hudBar()}<div class="pad stack" style="padding-top:4px"><h2>Heute</h2><div class="tiles">${t('review', 'cards', 'Wiederholen', due ? due + ' words due' : 'Nothing due')}${t('mist', 'err', 'Fehlerheft', m ? m + ' mistakes to fix' : 'No open mistakes')}</div>
  <h2 style="margin-top:22px">Spielhalle</h2><div class="tiles">${t('arc:art', 'train', 'Artikel-Express', 'Endless. Best: ' + (S.best.runner || 0))}${t('arc:gram', 'train', 'Grammatik-Express', 'Endless. Best: ' + (S.best.rgram || 0))}${t('arc:storm', 'bolt', 'Wortsturm', 'Endless. Best: ' + (S.best.storm || 0))}${t('pairs', 'pairs', 'Paare', S.best.pairs ? 'Best: ' + mmss(S.best.pairs) : 'Match against the clock')}${t('trains', 'link', 'Satzzug', '8 random sentences')}${t('dict', 'ear', 'Diktat', 'Listen and type')}</div>
  <button class="rallycard" data-a="rally:play">${rallyArt()}<span class="lab"><b>Schnee-Rallye</b>3D race with German questions</span></button>
  <h2 style="margin-top:22px">Nachschlagen</h2><div class="tiles">${t('gramlist', 'gram', 'Grammatik', D.grammar.length + ' topics')}${t('vocab', 'book', 'Wörterbuch', D.words.length + ' words')}${t('phrases', 'chat', 'Redemittel', 'Phrases for the exam')}</div></div>`, { tab: 'play' });
};
A.review = () => {
  const ws = shuffle(dueWords()).slice(0, 20);
  if (!ws.length) return modal('<h2>Nothing due</h2><p>All your words are up to date. Learn new ones on the map, or play in the arcade.</p><button class="btn" data-a="close">OK</button>');
  runCards(ws, 'Wiederholen', f => result({ title: 'Wiederholen', stars: 3, lines: [`${f.n} words reviewed`, `${dueWords().length} still due`], xp: f.n * 2, coins: Math.ceil(f.n / 3), again: 'review', out: 'play' }), A.play);
};
A.mist = () => {
  const qs = shuffle(Object.keys(S.mist)).slice(0, 15).map(Q.byKey).filter(Boolean), n = qs.length;
  if (!n) return modal('<h2>No open mistakes</h2><p>Everything you get wrong lands here. Answer it correctly twice and it disappears.</p><button class="btn" data-a="close">OK</button>');
  runQuiz({ title: 'Fehlerheft', qs, exit: A.play, noRedo: true, done: z => result({ title: 'Fehlerheft', stars: pct(z.right, n), lines: [`${z.right} of ${n} right`, `${Object.keys(S.mist).length} mistakes left`], xp: z.right * 3, coins: Math.ceil(z.right / 3), again: 'mist', out: 'play' }) });
};
A.arc = k => {
  const met = D.words.filter(w => S.srs[w.id]), ws = met.length >= 30 ? met : D.words, nouns = ws.filter(w => w.art), short = D.grammar.flatMap(g => g.items).filter(i => i.opts.every(o => o.length < 13) && i.s.length < 62);
  const fin = (name, key) => r => { const best = r.score > (S.best[key] || 0); if (best) S.best[key] = r.score; result({ title: name, stars: r.score >= 300 ? 3 : r.score >= 150 ? 2 : r.score >= 50 ? 1 : 0, lines: [`${r.score} points`, best ? 'New record!' : `Record: ${S.best[key]}`], xp: Math.min(120, Math.round(r.score / 4)), coins: r.coins, again: 'arc:' + k, out: 'play' }); };
  let bag = []; const draw = l => { if (!bag.length) bag = shuffle(l); return bag.pop(); };
  if (k === 'art') intro('Artikel-Express', 'It gets faster and faster. How far can you go?', () => runRunner({ make: () => Q.art(draw(nouns)), exit: A.play, done: fin('Artikel-Express', 'runner') }), A.play);
  if (k === 'gram') intro('Grammatik-Express', 'Drive onto the track with the word that fills the gap.', () => runRunner({ make: () => Q.gram(draw(short)), exit: A.play, done: fin('Grammatik-Express', 'rgram') }), A.play);
  if (k === 'storm') intro('Wortsturm', 'Endless storm. Five hits charge the lightning.', () => runStorm({ words: ws, exit: A.play, done: fin('Wortsturm', 'storm') }), A.play);
};
A.trains = () => runTrains(shuffle(D.trains.flat()).slice(0, 8), 'Satzzug', r => result({ title: 'Satzzug', stars: pct(r.right, 8), lines: [`${r.right} of 8 right first time`], xp: r.right * 6, coins: r.right, again: 'trains', out: 'play' }), A.play);
A.gramlist = () => screen(`${topbar('Grammatik')}<div class="pad"><div class="panel">${D.grammar.map((g, i) => { const d = g.items.filter(x => { const s = S.gram[x.id]; return s && s[0] > 0 && s[0] >= s[1]; }).length; return `<button class="li" data-a="topic:${i}"><span class="grow"><b>${g.t}</b><br><span class="small mute">${g.en}</span></span><div class="bar" style="width:60px"><b style="width:${d / g.items.length * 100}%"></b></div></button>`; }).join('')}</div></div>`, { back: A.play });
A.topic = i => { const g = D.grammar[i]; lesson([g], () => { const qs = shuffle(g.items).map(Q.gram), n = qs.length; runQuiz({ title: g.t, qs, exit: A.gramlist, done: z => result({ title: g.t, stars: pct(z.right, n), lines: [`${z.right} of ${n} right first time`], xp: z.right * 4, coins: Math.ceil(z.right / 2), again: 'topic:' + i, out: 'gramlist' }) }); }, A.gramlist, 'Practise'); };
A.phrases = () => screen(`${topbar('Redemittel')}<div class="pad stack">${D.redemittel.map((r, i) => `<h2>${r[0]}</h2><div class="panel">${r[1].map((p, j) => `<button class="li" data-a="phr:${i}:${j}"><span class="grow"><b>${p[0]}</b><br><span class="small mute">${p[1]}</span></span><span class="icon">${icon('sound')}</span></button>`).join('')}</div>`).join('')}</div>`, { back: A.play });
A.phr = (i, j) => speak(D.say.phrase(D.redemittel[i][1][j][0]));
A.vocab = () => {
  screen(`${topbar('Wörterbuch')}<div class="pad stack"><input type="search" id="vs" placeholder="Search German or English" autocomplete="off"><div class="panel" id="vl"></div></div>`, { back: A.play });
  const list = () => { const q = $('#vs').value.toLowerCase().trim(), r = D.words.filter(w => !q || w.full.toLowerCase().includes(q) || w.en.toLowerCase().includes(q)); $('#vl').innerHTML = r.map(w => `<button class="li" data-a="word:${esc(w.id)}"><span class="grow"><b>${artSpan(w)}</b><br><span class="small mute">${esc(w.en)}</span></span>${S.srs[w.id] ? `<span class="tag ${S.srs[w.id].b >= 3 ? 'ok' : ''}">${S.srs[w.id].b}/7</span>` : ''}</button>`).join('') || '<p>No word found.</p>'; };
  $('#vs').addEventListener('input', list); list();
};
A.word = id => { const w = FC_w(id); modal(`<h1>${artSpan(w)}</h1><p style="font-weight:700">${esc(w.en)}</p>${w.type === 'n' ? `<p>${w.pl === '-' ? 'No common plural' : 'Plural: die ' + esc(w.pl)}</p>` : w.type === 'v' ? `<p>Perfekt: er ${esc(w.perf)}</p>` : ''}<p>${esc(w.ex)}</p><div class="row"><button class="btn sec" data-a="sayw">Word</button><button class="btn sec" data-a="sayex">Sentence</button></div><button class="btn" data-a="close">Close</button>`); A.sayw(); };
const FC_w = id => { FC = { w: wordById[id] }; return FC.w; };

/* ---------- exam centre ---------- */
function ready() {
  const mod = m => { const full = bestExam(m); if (full) return full; const parts = Object.entries(S.exam).filter(([k]) => k[0] === 'p' && k.split('-')[1] === m).map(([, v]) => v.best); const need = { lesen: 5, hoeren: 4, schreiben: 3, sprechen: 3 }[m]; return Math.round(parts.sort((a, b) => b - a).slice(0, need).reduce((a, b) => a + b, 0) / need); };
  const items = D.grammar.flatMap(g => g.items);
  return [['Lesen', mod('lesen')], ['Hören', mod('hoeren')], ['Schreiben', mod('schreiben')], ['Sprechen', mod('sprechen')], ['Wortschatz', Math.round(known() / D.words.length * 100)], ['Grammatik', Math.round(items.filter(i => { const s = S.gram[i.id]; return s && s[0] > 0 && s[0] >= s[1]; }).length / items.length * 100)]];
}
A.exam = () => {
  const r = S.run, n = daysLeft(), rd = ready();
  screen(`${hudBar()}<div class="pad stack" style="padding-top:4px"><div class="panel"><div class="row"><h2 class="grow">Exam readiness</h2>${n !== null && n >= 0 ? `<span class="tag">${n} ${n === 1 ? 'day' : 'days'} left</span>` : ''}</div>${rd.map(x => `<div class="li" style="min-height:42px;padding:7px 0"><span style="width:96px">${x[0]}</span><div class="bar grow"><b style="width:${x[1]}%;background:${x[1] >= 60 ? 'var(--ok)' : '#e39a1c'}"></b></div><b style="width:42px;text-align:right">${x[1]}%</b></div>`).join('')}<p class="small mute">Aim for 60% or more in every bar. Each module has to be passed.</p></div>
  ${r && r.mode === 'exam' ? `<button class="btn" data-a="exresume">Continue: ${MODS[r.mod].n}${r.done || r.mod === 'sprechen' ? '' : ' (' + mmss(r.left) + ' left)'}</button>` : ''}
  ${D.exams.map((e, i) => `<h2 style="margin-top:22px">${e.name}</h2><div class="tiles">${['lesen', 'hoeren', 'schreiben', 'sprechen'].map(m => { const b = S.exam[i + '-' + m]; return `<button class="tile" data-a="mod:${i}:${m}">${icon(MODS[m].ic)}<span><b>${MODS[m].n}</b><small>${MODS[m].min} min${b ? `. Best: ${b.best}/100` : ''}</small></span></button>`; }).join('')}</div>`).join('')}
  <h2 style="margin-top:22px">telc: Sprachbausteine</h2><p class="mute small">Only the telc B1 exam has this section.</p><div class="tiles">${D.telc.map((t, i) => { const b = S.exam[i + '-telc']; return `<button class="tile" data-a="mod:${i}:telc">${icon('gram')}<span><b>Übung ${i + 1}</b><small>20 gaps${b ? `. Best: ${b.best}/100` : ''}</small></span></button>`; }).join('')}</div>
  <button class="btn sec" data-a="howexam">How the B1 exam works</button></div>`, { tab: 'exam' });
};
A.mod = (ex, m) => {
  const M = MODS[m], parts = m === 'schreiben' || m === 'sprechen' ? D.exams[ex][m].map(t => t.t) : examParts(+ex, m).map((p, i) => p.title + ({ lesen: [': Blog', ': Zeitungstexte', ': Anzeigen', ': Meinungen', ': Regeln'], hoeren: [': Kurze Texte', ': Vortrag', ': Gespräch', ': Diskussion'], telc: [': Auswahl a, b, c', ': Wortliste'] }[m] || [])[i]);
  screen(`${topbar(M.n + (m === 'telc' ? '' : ': ' + D.exams[ex].name))}<div class="pad stack"><button class="btn" data-a="exstart:${ex}:${m}">Take it like the real exam (${M.min} min)</button><p class="mute small">${m === 'hoeren' ? 'Recordings play only as often as in the real exam.' : m === 'sprechen' ? 'Go through all parts with a virtual partner, record yourself and rate it.' : 'The clock runs. You can pause and continue later.'}</p><h2 style="margin-top:22px">Practise one part</h2><div class="panel">${parts.map((p, i) => { const b = S.exam[`p${ex}-${m}-${i}`]; return `<button class="li" data-a="exstart:${ex}:${m}:${i}"><b class="grow">${p}</b>${b ? `<span class="tag ${b.best >= 60 ? 'ok' : ''}">${b.best}%</span>` : ''}<span style="width:22px">${icon('right')}</span></button>`; }).join('')}</div></div>`, { back: A.exam });
};
A.howexam = () => screen(`${topbar('The B1 exam')}<div class="pad stack"><div class="panel lesson"><h2>Goethe / ÖSD Zertifikat B1</h2><table><tr><th>Modul</th><th>Time</th><th>Tasks</th></tr><tr><td>Lesen</td><td>65 min</td><td>5 parts, 30 questions</td></tr><tr><td>Hören</td><td>40 min</td><td>4 parts, 30 questions</td></tr><tr><td>Schreiben</td><td>60 min</td><td>3 texts</td></tr><tr><td>Sprechen</td><td>15 min</td><td>plan, present, discuss</td></tr></table><p>Each module has 100 points and you pass it with <b>60</b>. Modules can be taken and repeated separately.</p></div>
<div class="panel lesson"><h2>telc Deutsch B1</h2><p>One written exam (Lesen, Sprachbausteine, Hören, one letter) and one oral exam. You need 60% in the written and 60% in the oral part. Train the Sprachbausteine here; the reading, listening and speaking skills are the same.</p></div>
<div class="panel lesson"><h2>Tips for the day</h2><p><b>Lesen:</b> read the questions first, then look for the place in the text. The same words in question and text can be a trap.</p><p><b>Hören:</b> use the pauses to underline key words. If you miss one answer, let it go and listen on.</p><p><b>Schreiben:</b> tick off each of the three points. Keep five minutes to check verbs and endings.</p><p><b>Sprechen:</b> react to your partner. Asking "Können Sie das bitte wiederholen?" is fine.</p><p><b>Never leave a gap:</b> wrong answers cost nothing.</p></div><p class="small mute">The tasks in this app are original practice material and are not from Goethe, ÖSD or telc. Check the official website for the current rules of your exam.</p></div>`, { back: A.exam });

/* ---------- profile ---------- */
A.me = () => {
  const wk = [6, 5, 4, 3, 2, 1, 0].map(o => { const k = dayKey(-o), d = new Date(k + 'T12:00'); return [['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()], (S.days[k] || {}).xp || 0]; }), mx = Math.max(S.set.goal, ...wk.map(x => x[1]));
  screen(`${hudBar()}<div class="pad stack" style="padding-top:4px"><div class="panel"><div class="row"><div style="width:84px">${fox()}</div><div class="grow"><h2>Level ${levelOf(S.xp)}</h2><p class="mute">${S.xp} XP, ${known()} words learned</p></div></div><h3 style="margin:14px 0 8px">XP this week</h3><div class="week">${wk.map(x => `<div>${x[1] || ''}<i style="height:${x[1] / mx * 50}px"></i>${x[0]}</div>`).join('')}</div></div>
  <div class="tiles"><button class="tile" data-a="shop">${icon('coin')}<span><b>Kiosk</b><small>Trains and jokers</small></span></button><button class="tile" data-a="settings">${icon('clock')}<span><b>Einstellungen</b><small>Exam date, reminder, backup</small></span></button></div>
  <h2 style="margin-top:22px">Erfolge</h2><div class="grid4">${ACH.map(a => `<div class="badge ${S.ach[a[0]] ? 'on' : ''}"><span>${icon(a[3])}</span><b>${a[1]}</b><br>${a[2]}</div>`).join('')}</div></div>`, { tab: 'me' });
};
const JOK = { time: ['Kaffee: +10 seconds', 40, 'clock'], half: ['50:50: remove wrong answers', 40, 'half'], heal: ['Brezel: +2 hearts', 50, 'bretzel'] };
A.shop = () => screen(`${topbar('Kiosk', `<span class="cond row" style="gap:5px"><span style="width:20px">${icon('coin')}</span>${S.coins}</span>`)}<div class="pad stack"><h2>Boss jokers</h2><div class="panel">${Object.entries(JOK).map(([k, j]) => `<div class="li"><span style="width:26px">${icon(j[2])}</span><span class="grow"><b>${j[0]}</b><br><span class="small mute">You have ${S.items[k]}</span></span><button class="btn slim" data-a="buy:item:${k}" ${S.coins < j[1] ? 'disabled' : ''}>${j[1]}</button></div>`).join('')}</div><h2 style="margin-top:22px">Trains</h2><div class="panel">${Object.entries(SKINS).map(([k, s]) => `<div class="li"><span style="width:92px">${loco(k)}</span><b class="grow">${s[0]}</b>${S.skin === k ? '<span class="tag ok">In use</span>' : S.skins.includes(k) ? `<button class="btn sec slim" data-a="buy:skin:${k}">Use</button>` : `<button class="btn slim" data-a="buy:skin:${k}" ${S.coins < s[3] ? 'disabled' : ''}>${s[3]}</button>`}</div>`).join('')}</div></div>`, { back: A.me });
A.buy = (t, k) => {
  if (t === 'item') { if (S.coins < JOK[k][1]) return; S.coins -= JOK[k][1]; S.items[k]++; }
  else { if (!S.skins.includes(k)) { if (S.coins < SKINS[k][3]) return; S.coins -= SKINS[k][3]; S.skins.push(k); } S.skin = k; }
  sfx('coin'); save(); const y = app.scrollTop; A.shop(); app.scrollTop = y;
};
A.setdate = () => { A.settings(); $('#sd').focus(); };
A.settings = () => {
  const sw = (k, n, d) => `<button class="li" data-a="tog:${k}" role="switch" aria-checked="${!!S.set[k]}"><span class="grow"><b>${n}</b>${d ? `<br><span class="small mute">${d}</span>` : ''}</span><span class="sw ${S.set[k] ? 'on' : ''}"></span></button>`;
  screen(`${topbar('Einstellungen')}<div class="pad stack"><div class="panel"><label><b>Exam date</b><input type="date" id="sd" value="${S.set.date}" style="margin-top:6px"></label><p style="margin:16px 0 6px"><b>Daily goal</b></p><div class="ch">${[50, 100, 200, 300].map(g => `<button class="${S.set.goal === g ? 'on' : ''}" data-a="goal:${g}">${g} XP</button>`).join('')}</div></div>
  <div class="panel">${sw('sound', 'Sound effects')}${sw('music', 'Music in games')}${sw('slow', 'Slower speech', 'Does not change the real exam mode')}${sw('all', 'Open all cities', 'Skip ahead if your exam is soon')}${window.Android ? sw('remind', 'Daily reminder') + (S.set.remind ? `<div class="li"><span class="grow">Time</span><input type="time" id="st" value="${S.set.time}" style="width:130px"></div>` : '') : ''}</div>
  <div class="panel"><b>Snow Rally graphics</b><div class="ch" style="margin-top:8px">${[['auto', 'Auto'], ['low', 'Low'], ['mid', 'Medium'], ['high', 'High']].map(g => `<button class="${S.set.gfx === g[0] ? 'on' : ''}" data-a="gfx:${g[0]}">${g[1]}</button>`).join('')}</div><p class="small mute" style="margin-top:8px">Auto picks the best look your phone can run smoothly.</p></div>
  <div class="panel stack"><h3>Backup</h3><p class="mute">Your progress is stored only on this phone. Save a file before you change phones or uninstall the app.</p><div class="row"><button class="btn sec" data-a="export">Save</button><button class="btn sec" data-a="import">Restore</button></div></div>
  <button class="btn red" data-a="reset">Delete all progress</button>
  <details class="panel"><summary style="font-weight:700">About</summary><p class="small" style="margin-top:8px">Gleis B1 works completely offline, has no ads and collects no data. Speech was generated with Piper using the voices Thorsten (Thorsten Müller, CC0) and Kerstin (CC0) for German, and John and LJ Speech (public domain) for English. Speech recognition: Vosk and its small German model (Alpha Cephei, Apache License 2.0) with JNA (Apache License 2.0); it runs on your phone and sends nothing. 3D graphics: three.js (MIT). Typeface: Barlow, SIL Open Font License.</p></details></div>`, { back: A.me });
  $('#sd').addEventListener('change', e => { S.set.date = e.target.value; save(); });
  if ($('#st')) $('#st').addEventListener('change', e => { S.set.time = e.target.value || '18:00'; save(); remind(); });
};
const remind = () => { if (window.Android) { const [h, m] = S.set.time.split(':').map(Number); Android.setReminder(S.set.remind, h, m); } };
A.tog = k => { S.set[k] = !S.set[k]; save(); if (k === 'remind') remind(); sfx('tap'); const y = app.scrollTop; A.settings(); app.scrollTop = y; };
A.goal = g => { S.set.goal = +g; save(); const y = app.scrollTop; A.settings(); app.scrollTop = y; };
A.gfx = g => { S.set.gfx = g; delete S.set.gfxDrop; save(); const y = app.scrollTop; A.settings(); app.scrollTop = y; };
A.export = () => {
  saveNow(); const j = JSON.stringify(S); if (window.Android) return Android.saveBackup(j);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([j], { type: 'application/json' })); a.download = 'gleis-b1-backup.json'; a.click();
};
A.import = () => { if (window.Android) return Android.loadBackup(); const i = document.createElement('input'); i.type = 'file'; i.onchange = async () => window.onBackup(await i.files[0].text()); i.click(); };
window.onBackup = t => {
  let o; try { o = JSON.parse(t); if (typeof o.xp !== 'number' || typeof o.srs !== 'object' || !o.srs) throw 0; } catch (e) { return modal('<h2>That did not work</h2><p>This file is not a Gleis B1 backup.</p><button class="btn" data-a="close">OK</button>'); }
  confirmBox('Restore this backup?', `It has ${o.xp} XP. Your current progress (${S.xp} XP) will be replaced.`, 'Restore', () => { S = merge(o); saveNow(); remind(); toast('Backup restored'); A.map(); });
};
A.reset = () => confirmBox('Delete everything?', 'All progress, coins and results will be deleted. This cannot be undone.', 'Delete', () => { const set = S.set; S = FRESH(); S.set = { ...set }; saveNow(); A.map(); });

/* ---------- start ---------- */
function welcome() {
  nav.hidden = true;
  screen(`<div class="game"><div class="sky" style="height:210px;flex:none">${skyline(0)}<h1>Gleis B1</h1></div><div class="body stack"><div class="row"><div style="width:92px;flex:none">${fox()}</div><p class="grow"><b>Hallo, ich bin Fritz!</b><br>I drive the train from Hamburg to Berlin. Twelve cities, twelve bosses, and at the end your B1 exam.</p></div><div class="panel"><label><b>When is your exam?</b><input type="date" id="wd" style="margin:8px 0"></label><p class="small mute">You can leave this empty and add it later.</p></div></div><div class="pad"><button class="btn" data-a="begin">Einsteigen, bitte!</button></div></div>`, { back: () => { } });
}
A.begin = () => { S.set.date = $('#wd').value; S.started = true; saveNow(); ac(); sfx('horn'); A.map(); };
S.started ? A.map() : welcome();
