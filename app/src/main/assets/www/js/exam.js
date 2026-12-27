'use strict';
const MODS = {
  lesen: { n: 'Lesen', en: 'Reading', min: 65, ic: 'book' }, hoeren: { n: 'Hören', en: 'Listening', min: 40, ic: 'ear' },
  schreiben: { n: 'Schreiben', en: 'Writing', min: 60, ic: 'pen' }, sprechen: { n: 'Sprechen', en: 'Speaking', min: 15, ic: 'mic' },
  telc: { n: 'Sprachbausteine', en: 'telc grammar section', min: 20, ic: 'gram' }
};
const RF = ['Richtig', 'Falsch'], ABC = i => String.fromCharCode(97 + i);
const it = (q, opts, key, why, col) => ({ q, opts, key, why, col });
const mcItem = m => it(m[0], m[1], m[2], m[3], true);
const rfItem = m => it(m[0], RF, m[1] ? 0 : 1, m[2]);

/* Every part becomes: title, instruction and blocks of {html, audio, plays, items}. */
function examParts(ex, mod) {
  if (mod === 'telc') {
    const t = D.telc[ex], b = t.t2.bank;
    return [{ title: 'Teil 1', instr: 'Welche Lösung (a, b oder c) passt in die Lücken 1 bis 10?', blocks: [{ html: `<h3>${t.t1.title}</h3><div class="text pre">${t.t1.text}</div>`, items: t.t1.items.map((x, i) => it('Lücke ' + (i + 1), x[0], x[1])) }] },
      { title: 'Teil 2', instr: 'Welches Wort passt in die Lücken 1 bis 10? Sie können jedes Wort nur einmal verwenden. Nicht alle Wörter passen.', blocks: [{ html: `<h3>${t.t2.title}</h3><div class="text pre">${t.t2.text}</div>`, bank: true, items: t.t2.key.map((k, i) => ({ ...it('Lücke ' + (i + 1), b, b.indexOf(k)), alt: (t.t2.alt[i] || []).map(a => b.indexOf(a)) })) }] }];
  }
  const e = D.exams[ex];
  if (mod === 'lesen') {
    const L = e.lesen, ads = L.t3.ads.map(a => a[0]).concat('0');
    return [
      { title: 'Teil 1', time: 10, instr: 'Lesen Sie den Text und die Aufgaben 1 bis 6. Sind die Aussagen richtig oder falsch?', blocks: [{ html: `<h3>${L.t1.title}</h3><div class="text">${L.t1.text}</div>`, items: L.t1.items.map(rfItem) }] },
      { title: 'Teil 2', time: 20, instr: 'Lesen Sie die Texte aus der Presse. Wählen Sie bei jeder Aufgabe die richtige Lösung a, b oder c.', blocks: L.t2.map(t => ({ html: `<h3>${t.title}</h3><div class="text">${t.text}</div>`, items: t.items.map(mcItem) })) },
      { title: 'Teil 3', time: 10, instr: 'Lesen Sie die Situationen und die Anzeigen A bis J. Welche Anzeige passt? Jede Anzeige passt nur einmal. ' + L.t3.intro, blocks: [{ html: L.t3.ads.map(a => `<div class="ad"><b>${a[0]}: ${a[1]}</b><br>${a[2]}</div>`).join(''), bank: true, items: L.t3.items.map(x => it(x[0], ads, ads.indexOf(x[1]))) }] },
      { title: 'Teil 4', time: 15, instr: `Thema: „${L.t4.topic}“ Lesen Sie die Kommentare und wählen Sie Ja oder Nein. ${L.t4.q}`, blocks: L.t4.items.map(x => ({ html: `<div class="ad text" style="margin-bottom:12px"><b>${x[0]}</b><br>${x[1]}</div>`, items: [it(L.t4.q, ['Ja', 'Nein'], x[2] ? 0 : 1)] })) },
      { title: 'Teil 5', time: 10, instr: 'Lesen Sie den Text und die Aufgaben. Wählen Sie die richtige Lösung a, b oder c.', blocks: [{ html: `<h3>${L.t5.title}</h3><div class="text">${L.t5.text}</div>`, items: L.t5.items.map(mcItem) }] }];
  }
  const H = e.hoeren;
  return [
    { title: 'Teil 1', instr: 'Sie hören fünf kurze Texte. Sie hören jeden Text zweimal. Lesen Sie zuerst die Aufgaben.', blocks: H.t1.map((x, i) => ({ html: `<h3>Text ${i + 1}</h3>`, audio: x.s, plays: 2, items: [rfItem(x.rf), mcItem(x.mc)] })) },
    { title: 'Teil 2', instr: H.t2.intro + ' Sie hören den Text einmal.', blocks: [{ html: '', audio: H.t2.s, plays: 1, items: H.t2.items.map(mcItem) }] },
    { title: 'Teil 3', instr: H.t3.intro + ' Sie hören das Gespräch einmal. Sind die Aussagen richtig oder falsch?', blocks: [{ html: '', audio: H.t3.s, plays: 1, items: H.t3.items.map(rfItem) }] },
    { title: 'Teil 4', instr: H.t4.intro + ' Sie hören die Diskussion zweimal. Wer sagt was?', blocks: [{ html: '', audio: H.t4.s, plays: 2, items: H.t4.items.map(x => it(x[0], H.t4.who, x[1])) }] }];
}

/* ---------- running an exam. S.run survives closing the app ---------- */
let XP_; // parts of the running exam
const exName = r => r.mod === 'telc' ? 'telc Übung ' + (r.ex + 1) : D.exams[r.ex].name;
A.exstart = (ex, mod, part) => {
  const go = () => {
    const mode = part === undefined || part instanceof Element ? 'exam' : 'practice';
    S.run = { ex: +ex, mod, mode, only: mode === 'practice' ? +part : -1, cur: 0, ans: {}, plays: {}, left: MODS[mod].min * 60, texts: ['', '', ''], rate: {} };
    save(); closeModal(); A.exresume();
  };
  if (S.run && !S.run.done && S.run.mode === 'exam') { yesFn = go; modal(`<h2>Start a new exam?</h2><p>You have an unfinished ${MODS[S.run.mod].n} exam. Starting a new one deletes it.</p><button class="btn" data-a="exresume">Continue the old one</button><button class="btn sec" data-a="yes">Start new</button>`); }
  else go();
};
A.exresume = () => {
  closeModal(); const r = S.run; if (!r) return A.exam();
  if (r.mod === 'schreiben') return writing(); if (r.mod === 'sprechen') return speaking();
  XP_ = examParts(r.ex, r.mod); if (r.only >= 0) XP_ = [XP_[r.only]];
  if (r.done) return review(); drawPart(true);
};
const exQuit = () => S.run.mode === 'exam' ? confirmBox('Pause the exam?', 'Your answers and the remaining time are saved. You can continue later.', 'Pause', () => { saveNow(); A.exam(); }) : confirmBox('Stop here?', 'Your answers in this part will be lost.', 'Stop', () => { S.run = null; save(); A.exam(); });
function timer(onZero) {
  const r = S.run, show = () => { const e = $('#clock'); if (e) { e.textContent = mmss(r.left); e.style.color = r.left < 300 ? '#ff8d80' : ''; } };
  if (r.mode !== 'exam') return; show();
  if (window.Android) Android.keepAwake(true);
  let last = Date.now(), n = 0;
  const id = setInterval(() => { const now = Date.now(); if (document.hidden) { last = now; return; } r.left -= (now - last) / 1000; last = now; show(); if (++n % 10 === 0) save(); if (r.left <= 0) { r.left = 0; clearInterval(id); toast('Die Zeit ist um!'); onZero(); } }, 1000);
  leave(() => { clearInterval(id); if (window.Android) Android.keepAwake(false); });
}
const clock = () => S.run.mode === 'exam' ? '<span class="cond" id="clock" style="font-size:22px"></span>' : '<span class="tag">Practice</span>';
function itemHtml(x, p, i, n, rev, bank) {
  const r = S.run, a = (r.ans[p] || [])[i], letters = x.col || r.mod === 'telc' && !bank;
  const right = j => j === x.key || (x.alt || []).includes(j);
  return `<div class="q"><p>${n}. ${x.q}</p><div class="ch ${x.col ? 'col' : ''}">${x.opts.map((o, j) => {
    const used = bank && !rev && o !== '0' && a !== j && (r.ans[p] || []).includes(j);
    return `<button class="${rev ? (j === x.key ? 'ok' : a === j ? (right(j) ? 'ok' : 'no') : '') : a === j ? 'on' : used ? 'used' : ''}" ${rev ? 'disabled' : ''} data-a="exans:${p}:${i}:${j}">${letters ? ABC(j) + ') ' : ''}${o}</button>`;
  }).join('')}</div>${rev && x.why ? `<p class="small mute" style="font-weight:500;margin-top:8px">${x.why}</p>` : ''}${rev && a === undefined ? '<p class="small mute" style="font-weight:500;margin-top:8px">Not answered</p>' : ''}</div>`;
}
function playerHtml(b, p, bi, rev) {
  if (!b.audio) return '';
  const r = S.run, left = b.plays - (r.plays[p + '-' + bi] || 0), free = rev || r.mode !== 'exam';
  return `<div class="row" style="margin:12px 0"><button class="btn slim" style="display:flex;gap:8px;align-items:center" data-a="explay:${p}:${bi}:1" ${!free && left <= 0 ? 'disabled' : ''}><span style="width:20px">${icon('play')}</span>Anhören</button>${free ? `<button class="btn sec slim" data-a="explay:${p}:${bi}:.8">Slow</button>` : `<span class="small mute">${left > 0 ? `noch ${left}×` : 'Fertig gehört'}</span>`}<div class="bar grow"><b id="pb-${p}-${bi}" style="width:0"></b></div></div>${rev ? `<details><summary style="padding:8px 0;font-weight:700">Transcript</summary><div class="text">${b.audio.map(l => `<p>${D.say.split(l)[1]}</p>`).join('')}</div></details>` : ''}`;
}
function partHtml(p, rev) {
  const P = XP_[p]; let i = 0;
  return `<div class="panel lesson"><p class="mute" style="margin-top:0">${P.instr}</p>${P.time && !rev ? `<p class="small mute">Arbeitszeit: ${P.time} Minuten</p>` : ''}${P.blocks.map((b, bi) => `<div style="margin-top:14px">${b.html}${playerHtml(b, p, bi, rev)}${b.items.map(x => { const h = itemHtml(x, p, i, i + 1, rev, b.bank); i++; return h; }).join('')}</div>`).join('')}</div>`;
}
let playing = '';
function drawPart(first) {
  const r = S.run, last = r.cur === XP_.length - 1;
  screen(`${topbar(`${MODS[r.mod].n} ${XP_[r.cur].title}`, clock())}<div class="pad stack"><div id="part">${partHtml(r.cur)}</div>${XP_.length > 1 ? `<div class="row">${XP_.map((x, i) => `<button class="btn ${i === r.cur ? '' : 'sec'} slim grow" data-a="expart:${i}" aria-label="${x.title}">${i + 1}</button>`).join('')}</div>` : ''}<button class="btn" data-a="${last ? 'exend' : 'expart:' + (r.cur + 1)}">${last ? (r.mode === 'exam' ? 'Hand in' : 'Check answers') : 'Next part'}</button></div>`, { back: exQuit });
  playing = ''; timer(finishExam);
}
A.expart = i => { S.run.cur = +i; save(); drawPart(); };
A.exans = (p, i, j) => {
  const a = S.run.ans[p] || (S.run.ans[p] = []); a[i] = a[i] === +j ? undefined : +j; save(); sfx('tap');
  const y = app.scrollTop, open = playing; $$('.q', $('#part')).forEach((el, k) => { let n = 0; for (const b of XP_[p].blocks) for (const x of b.items) { if (n === k && (k === +i || b.bank)) el.outerHTML = itemHtml(x, p, k, k + 1, false, b.bank); n++; } }); app.scrollTop = y; playing = open;
};
A.explay = (p, b, rate, el) => {
  const r = S.run, k = p + '-' + b, B = XP_[p].blocks[b], exam = r.mode === 'exam' && !r.done;
  if (playing) { if (exam) return toast('The recording is still playing.'); if (playing === k) { playing = ''; stopSpeech(); $('#pb-' + k).style.width = 0; return; } }
  if (exam) { r.plays[k] = (r.plays[k] || 0) + 1; save(); const left = B.plays - r.plays[k]; el.disabled = left <= 0; $('.small', el.parentNode).textContent = left > 0 ? `noch ${left}×` : 'Läuft oder fertig gehört'; }
  playing = k;
  speak(B.audio.map(D.say.split), { rate: +rate * (S.set.slow && !exam ? .85 : 1), step: (i, n) => { const e = $('#pb-' + k); if (e) e.style.width = (i + 1) / n * 100 + '%'; }, done: () => { playing = ''; const e = $('#pb-' + k); if (e) e.style.width = 0; } });
};
A.exend = () => {
  const open = XP_.reduce((s, P, p) => s + P.blocks.flatMap(b => b.items).filter((x, i) => (S.run.ans[p] || [])[i] === undefined).length, 0);
  open ? confirmBox('Hand in now?', `${open} ${open === 1 ? 'question is' : 'questions are'} still open. There are no minus points, so guessing is worth it.`, 'Hand in', finishExam) : finishExam();
};
const scorePart = p => { const items = XP_[p].blocks.flatMap(b => b.items), a = S.run.ans[p] || []; return [items.filter((x, i) => a[i] !== undefined && (a[i] === x.key || (x.alt || []).includes(a[i]))).length, items.length]; };
function record(pts) {
  const r = S.run, k = r.mode === 'exam' ? r.ex + '-' + r.mod : `p${r.ex}-${r.mod}-${r.only}`, o = S.exam[k] || { best: 0, n: 0 };
  o.best = Math.max(o.best, pts); o.last = pts; o.n++; o.day = dayKey(); S.exam[k] = o;
  today().exam++; reward(r.mode === 'exam' ? 60 + Math.round(pts / 2) : 15 + Math.round(pts / 5), r.mode === 'exam' ? 20 : 5); saveNow();
}
function finishExam() {
  const r = S.run; if (r.done) return; closeModal();
  const s = XP_.map((x, p) => scorePart(p)), ok = s.reduce((a, b) => a + b[0], 0), n = s.reduce((a, b) => a + b[1], 0);
  r.done = true; r.pts = Math.round(ok / n * 100); record(r.pts); sfx(r.pts >= 60 ? 'win' : 'lose'); review();
}
const verdict = p => p >= 90 ? 'sehr gut' : p >= 80 ? 'gut' : p >= 70 ? 'befriedigend' : p >= 60 ? 'ausreichend' : 'nicht bestanden';
const ptsPanel = (p, sub) => `<div class="panel center"><p class="big-n" style="color:${p >= 60 ? 'var(--ok)' : 'var(--bad)'}">${p}<span style="font-size:24px"> / 100</span></p><p style="font-weight:700">${p >= 60 ? 'Bestanden: ' : ''}${verdict(p)}</p><p class="small mute">${sub}</p></div>`;
function review() {
  const r = S.run;
  screen(`${topbar(`${MODS[r.mod].n}: Ergebnis`)}<div class="pad stack">${ptsPanel(r.pts, `You need 60 to pass. ${exName(r)}${r.only >= 0 ? ', ' + XP_[0].title : ''}`)}
  <div class="panel">${XP_.map((P, p) => { const [a, b] = scorePart(p); return `<div class="li"><span class="grow">${P.title}</span><div class="bar" style="width:90px"><b style="width:${a / b * 100}%"></b></div><b>${a}/${b}</b></div>`; }).join('')}</div>
  ${XP_.map((P, p) => `<h2 style="margin-top:22px">${P.title}</h2>${partHtml(p, true)}`).join('')}<button class="btn" data-a="exleave">Done</button></div>`, { back: () => A.exleave() });
}
A.exleave = () => { S.run = null; save(); A.exam(); };

/* ---------- writing ---------- */
const words = t => (t.match(/[A-Za-zÄÖÜäöüß0-9][\wÄÖÜäöüß'’-]*/g) || []).length;
const writeTasks = r => { const all = D.exams[r.ex].schreiben; return r.only >= 0 ? [all[r.only]] : all; };
function writing() {
  const r = S.run; if (r.done) return writeReview();
  const T = writeTasks(r), t = T[r.cur], last = r.cur === T.length - 1;
  screen(`${topbar(T.length > 1 ? `Schreiben ${r.cur + 1}/${T.length}` : 'Schreiben', clock())}<div class="pad stack"><div class="panel"><h3>${t.t}</h3><p style="margin:8px 0">${t.task}</p><ul style="padding-left:20px">${t.points.map(p => `<li>${p}</li>`).join('')}</ul><p class="small mute" style="margin-top:8px">Circa ${t.words} Wörter, ${t.min} Minuten. Schreiben Sie zu allen drei Punkten${t.kind === 'forum' ? '' : ' und vergessen Sie Anrede und Gruß nicht'}.</p></div>
  <textarea id="wt" placeholder="${t.kind === 'formal' ? 'Sehr geehrte …' : t.kind === 'informal' ? 'Liebe …' : 'Meiner Meinung nach …'}" autocorrect="off" spellcheck="false">${esc(r.texts[r.cur])}</textarea><div class="row"><span class="cond grow" id="wc"></span>${r.mode === 'exam' ? '' : '<button class="btn sec slim" data-a="wphr">Useful phrases</button>'}</div>
  ${T.length > 1 ? `<div class="row">${T.map((x, i) => `<button class="btn ${i === r.cur ? '' : 'sec'} slim grow" data-a="wpart:${i}">${i + 1}</button>`).join('')}</div>` : ''}<button class="btn" data-a="${last ? 'wend' : 'wpart:' + (r.cur + 1)}">${last ? 'Hand in' : 'Next task'}</button></div>`, { back: exQuit });
  const ta = $('#wt'), cnt = () => { const n = words(ta.value); $('#wc').textContent = `${n} / ${t.words} Wörter`; $('#wc').style.color = n >= t.words * .9 ? '#6fe0a8' : ''; };
  ta.addEventListener('input', () => { r.texts[r.cur] = ta.value; cnt(); save(); }); cnt(); timer(() => { r.done = true; saveNow(); writeReview(); });
}
A.wpart = i => { S.run.cur = +i; save(); writing(); };
A.wphr = () => { const k = writeTasks(S.run)[S.run.cur].kind, i = { informal: 0, formal: 1, forum: 2 }[k]; modal(`<h2>${D.redemittel[i][0]}</h2><div>${D.redemittel[i][1].map(p => `<div class="li"><span><b>${p[0]}</b><br><span class="small mute">${p[1]}</span></span></div>`).join('')}</div><button class="btn" data-a="close">Back to my text</button>`); };
A.wend = () => { const go = () => { S.run.done = true; saveNow(); writeReview(); }; S.run.texts.slice(0, writeTasks(S.run).length).some(t => words(t) < 5) ? confirmBox('Hand in now?', 'At least one text is still empty.', 'Hand in', go) : go(); };
const LINKS = ['weil', 'dass', 'wenn', 'obwohl', 'deshalb', 'trotzdem', 'außerdem', 'denn', 'aber', 'damit', 'danach', 'einerseits', 'andererseits', 'zuerst', 'dann', 'als', 'nachdem', 'bevor', 'um', 'sondern', 'daher', 'zum beispiel'];
const SLIPS = [
  [/\b(weil|dass|obwohl|wenn|ob)\s+(ich|er|sie|es|wir|du|ihr|man)\s+(bin|ist|sind|habe|hat|haben|kann|können|muss|müssen|will|möchte|gehe|geht|war|hatte)\s+(?!,)[a-zäöüß]+/gi, 'After weil/dass/obwohl/wenn/ob the conjugated verb goes to the end'],
  [/\b(ich|er|sie|wir)\s+(habe|hat|haben)\s+([^\s.,!?]+\s+){0,5}(gegangen|gefahren|gekommen|geblieben|geflogen|gewesen|passiert|aufgestanden|umgezogen)\b/gi, 'This verb takes sein in the Perfekt, not haben'],
  [/\bfür\s+([^\s.,!?]+\s+){0,4}zu\s+[a-zäöüß]+en\b/gi, 'For a goal use um … zu, not für … zu'],
  [/\bmit\s+(der|die|das|den)\s+(Auto|Zug|Bus|Fahrrad|Freund|Bruder|Freunde)\b/g, 'mit takes the dative: mit dem Auto, mit dem Freund'],
  [/\bSehr geehrte Herr\b/g, 'It is „Sehr geehrter Herr …“'], [/\bSehr geehrter Frau\b/g, 'It is „Sehr geehrte Frau …“'],
  [/\b(liebe[rn]?|viele|herzliche)\s+(grüße|gruß)\b/g, 'Nouns take a capital letter: Grüße'],
  [/\bin (Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Wochenende)\b/g, 'With days use am: am Montag, am Wochenende'],
  [/\b(mehr|besser|größer|kleiner|schöner|billiger|teurer)\s+wie\b/gi, 'After a comparative use als, not wie'],
  [/\b(?!usw|bzw|evtl)[A-Za-zÄÖÜäöüß]{3,}[.!?]\s+[a-zäöüß]+/g, 'Start sentences with a capital letter']
];
function checkText(txt, t) {
  const n = words(txt), low = txt.toLowerCase(), out = [], used = LINKS.filter(l => new RegExp('(^|[^a-zäöüß])' + l + '($|[^a-zäöüß])').test(low));
  out.push([n >= t.words * .85, `${n} words (target: about ${t.words})`]);
  if (t.kind !== 'forum') {
    out.push([t.kind === 'formal' ? /sehr geehrte/i.test(txt) : /\b(liebe[r]?|hallo|hi)\b/i.test(txt.slice(0, 60)), 'Greeting (Anrede)']);
    out.push([t.kind === 'formal' ? /mit freundlichen grüßen/i.test(txt) : /(grüße|gruß|dein|deine|bis bald)\b/i.test(txt.slice(-90)), 'Closing (Gruß)']);
    if (t.kind === 'formal') out.push([!/\b(du|dir|dich|dein|deine)\b/i.test(txt), 'Formal Sie all the way through']);
  } else out.push([/(meinung|finde|denke|glaube|überzeugt)/i.test(txt), 'Your opinion is clear']);
  out.push([used.length >= (t.words > 50 ? 3 : 1), `Linking words: ${used.length ? used.join(', ') : 'none yet'}`]);
  const slips = [];
  if (txt.trim()) SLIPS.forEach(([re, msg]) => { const m = txt.match(re); if (m) slips.push([m[0].trim(), msg]); });
  return { out, slips };
}
const CRIT = [['Inhalt', 'I covered all three points'], ['Aufbau', 'My sentences are linked and in a logical order'], ['Wortschatz', 'I used varied, fitting words'], ['Grammatik', 'Verb positions, cases and endings are mostly right']];
const rubric = (k, crit) => crit.map((c, i) => `<div class="q"><p>${c[0]}<br><span class="small mute" style="font-weight:500">${c[1]}</span></p><div class="ch">${['no', 'partly', 'mostly', 'yes'].map((l, v) => `<button class="${S.run.rate[k + i] === v ? 'on' : ''}" data-a="rate:${k + i}:${v}">${l}</button>`).join('')}</div></div>`).join('');
A.rate = (k, v, el) => { S.run.rate[k] = +v; save(); sfx('tap'); $$('button', el.parentNode).forEach(b => b.classList.toggle('on', b === el)); };
function writeReview() {
  const r = S.run, T = writeTasks(r);
  screen(`${topbar('Schreiben: Auswertung')}<div class="pad stack"><p class="mute">The app checks form and typical mistakes. It cannot understand your text, so compare it with the sample and rate yourself honestly. A teacher or partner can rate it with you.</p>${T.map((t, i) => {
    const c = checkText(r.texts[i], t);
    return `<h2 style="margin-top:22px">${t.t}</h2><div class="panel"><div class="text pre">${esc(r.texts[i]) || '<span class="mute">No text</span>'}</div>${c.out.map(o => `<div class="li"><span class="tag ${o[0] ? 'ok' : 'no'}">${o[0] ? 'OK' : 'Check'}</span><span class="grow">${esc(o[1])}</span></div>`).join('')}${c.slips.map(s => `<div class="li"><span class="tag no">Look</span><span class="grow"><b>„${esc(s[0])}“</b><br>${s[1]}</span></div>`).join('')}
    <details><summary style="padding:12px 0;font-weight:700">Sample answer</summary><div class="text pre">${t.model}</div></details>${rubric('w' + i, CRIT)}</div>`;
  }).join('')}<button class="btn" data-a="wsave">Save my result</button></div>`, { back: () => confirmBox('Leave without a result?', 'Your text will be deleted.', 'Leave', A.exleave) });
}
function saveRated(keys, weights, title) {
  if (keys.some(k => S.run.rate[k] === undefined)) return toast('Please rate every point first.');
  let sum = 0, tot = 0; weights.forEach(([ks, w]) => { sum += w * ks.reduce((a, k) => a + S.run.rate[k] / 3, 0) / ks.length; tot += w; });
  const pts = Math.round(sum / tot * 100), r = S.run; record(pts); sfx(pts >= 60 ? 'win' : 'lose');
  screen(`${topbar(title)}<div class="pad stack">${ptsPanel(pts, 'Your own estimate. ' + exName(r))}<button class="btn" data-a="exleave">Done</button></div>`, { back: () => A.exleave() });
}
A.wsave = () => { const T = writeTasks(S.run), W = [40, 40, 20], g = T.map((t, i) => [CRIT.map((c, j) => 'w' + i + j), W[S.run.only >= 0 ? S.run.only : i]]); saveRated(g.flatMap(x => x[0]), g, 'Schreiben: Ergebnis'); };

/* ---------- speaking ---------- */
const SCRIT = [['Inhalt', 'I said something about every point'], ['Flüssigkeit', 'I spoke without very long pauses'], ['Sprache', 'Words and grammar were mostly right'], ['Aussprache', 'I would be understood easily']];
const speakTasks = r => { const all = D.exams[r.ex].sprechen; return r.only >= 0 ? [all[r.only]] : all; };
let REC = null, SP = { step: 0 };
function stopRec() { if (REC && REC.state !== 'inactive') REC.stop(); REC = null; }
function speaking() {
  const r = S.run, T = speakTasks(r), t = T[r.cur], last = r.cur === T.length - 1; SP = { step: 0, url: '' };
  screen(`${topbar(t.t.split(':')[0], '<span class="cond" id="sclock" style="font-size:22px"></span>')}<div class="pad stack"><div class="panel"><h3>${t.t}</h3><p style="margin:8px 0">${t.task}</p><ul style="padding-left:20px">${t.points.map(p => `<li>${p}</li>`).join('')}</ul></div>
  <div class="row"><button class="btn sec slim grow" data-a="sprep">Prepare (5 min)</button><button class="btn sec slim grow" data-a="sphr">Useful phrases</button></div>
  ${t.partner ? `<div class="panel"><b>${t.partner.length > 1 ? 'Your partner speaks. Answer after each question.' : 'Listen to the presentation first.'}</b><p class="mute small" id="sptext" style="margin:6px 0 12px">Nothing played yet</p><button class="btn" data-a="spart">Partner: play</button></div>` : ''}
  <div class="panel center"><button class="speak" data-a="srec" id="srec" aria-label="Record">${icon('mic')}</button><p style="margin-top:8px" id="srt">Tap to record yourself (about ${t.min} min)</p><audio id="saud" controls hidden style="width:100%;margin-top:10px"></audio></div>
  <details class="panel"><summary style="font-weight:700">Sample answer</summary><p class="text" style="margin:10px 0">${D.say.split(t.model)[1]}</p><button class="btn sec slim" data-a="smodel">Listen</button></details>
  <div class="panel">${rubric('s' + r.cur, SCRIT)}</div>
  ${T.length > 1 ? `<div class="row">${T.map((x, i) => `<button class="btn ${i === r.cur ? '' : 'sec'} slim grow" data-a="spgo:${i}">${i + 1}</button>`).join('')}</div>` : ''}<button class="btn" data-a="${last ? 'ssave' : 'spgo:' + (r.cur + 1)}">${last ? 'Save my result' : 'Next part'}</button></div>`, { back: exQuit });
  leave(() => { stopRec(); clearInterval(SP.iv); if (SP.url) URL.revokeObjectURL(SP.url); });
}
A.spgo = i => { S.run.cur = +i; save(); speaking(); };
const countTo = (from, dir) => { clearInterval(SP.iv); let s = from; const f = () => { const e = $('#sclock'); if (e) e.textContent = mmss(Math.max(0, s)); if (dir < 0 && s <= 0) { clearInterval(SP.iv); sfx('level'); toast('Time to speak!'); } s += dir; }; f(); SP.iv = setInterval(f, 1000); };
A.sprep = () => { countTo(300, -1); toast('Make notes. Do not write full sentences.'); };
A.sphr = () => { const x = D.redemittel[3 + (S.run.only >= 0 ? S.run.only : S.run.cur)]; modal(`<h2>${x[0]}</h2><div>${x[1].map(p => `<div class="li"><span><b>${p[0]}</b><br><span class="small mute">${p[1]}</span></span></div>`).join('')}</div><button class="btn" data-a="close">Close</button>`); };
A.spart = (el) => { const t = speakTasks(S.run)[S.run.cur], c = D.say.split(t.partner[SP.step]); speak(c); $('#sptext').textContent = `${SP.step + 1}/${t.partner.length}: ${c[1]}`; SP.step = (SP.step + 1) % t.partner.length; el.textContent = SP.step ? 'Partner: next' : t.partner.length > 1 ? 'Partner: start again' : 'Listen again'; };
A.smodel = () => speak(D.say.split(speakTasks(S.run)[S.run.cur].model));
A.srec = async () => {
  if (REC) { stopRec(); return; }
  try {
    stopSpeech(); const s = await navigator.mediaDevices.getUserMedia({ audio: true }); if (!$('#srec')) { s.getTracks().forEach(t => t.stop()); return; }
    const chunks = [], rec = REC = new MediaRecorder(s);
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = () => { s.getTracks().forEach(t => t.stop()); clearInterval(SP.iv); const a = $('#saud'); if (!a) return; if (SP.url) URL.revokeObjectURL(SP.url); a.src = SP.url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })); a.hidden = false; $('#srec').innerHTML = icon('mic'); $('#srec').style.background = ''; $('#srt').textContent = 'Listen to yourself, or tap to record again'; };
    rec.start(); countTo(0, 1); $('#srec').innerHTML = icon('stop'); $('#srec').style.background = '#ff8d80'; $('#srt').textContent = 'Recording. Tap to stop.';
  } catch (e) { modal('<h2>No microphone</h2><p>Allow the microphone for Gleis B1 in your phone settings to record yourself. Recordings stay on your phone and are deleted when you leave this page.</p><button class="btn" data-a="close">OK</button>'); }
};
A.ssave = () => { const r = S.run, T = speakTasks(r), W = [28, 40, 16], c = (i, j) => 's' + i + j, idx = T.map((t, i) => i); const g = idx.map(i => [[0, 1, 2].map(j => c(i, j)), W[r.only >= 0 ? r.only : i]]); g.push([idx.map(i => c(i, 3)), 16]); saveRated(g.flatMap(x => x[0]), g, 'Sprechen: Ergebnis'); };
