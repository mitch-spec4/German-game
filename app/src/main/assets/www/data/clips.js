// Turns the text data into objects and decides which voice speaks what.
// Shared by the app and by tools/list_clips.js, so file names always match.
(function () {
  const D = window.DATA;
  D.words = [];
  D.vocab.forEach((block, city) => block.trim().split('\n').forEach(line => {
    const [k, w, x, en, ex] = line.split('|');
    const noun = /^(der|die|das)$/.test(k);
    D.words.push({
      id: w, city, w, en, ex, type: noun ? 'n' : k,
      art: noun ? k : '', pl: noun ? x : '', perf: k === 'v' ? x : '',
      full: noun ? k + ' ' + w : w
    });
  }));
  D.trains = D.sentences.map(b => b.trim().split('\n').map(l => {
    const [de, en] = l.split('|');
    return { parts: de.split(' / '), de: de.split(' / ').join(' '), en };
  }));
  D.grammar.forEach(g => g.items = g.q.trim().split('\n').map((l, i) => {
    const [s, a, b, c, why] = l.split('|');
    return { id: g.id + i, s, right: a, opts: [a, b, c], why };
  }));
  D.ewords = [];
  D.eunits.forEach((u, unit) => u.w.trim().split('\n').forEach(line => {
    const [type, w, def, de, ex] = line.split('|');
    D.ewords.push({ id: 'en_' + w, lang: 'en', unit, city: unit, type, w, full: w, en: def, de, ex, art: '', pl: '', perf: '' });
  }));
  D.egrammar.forEach(g => g.items = g.q.trim().split('\n').map((l, i) => {
    const [s, a, b, c, why] = l.split('|');
    return { id: g.id + i, lang: 'en', s, right: a, opts: [a, b, c], why };
  }));
  // the speaking course: see speak1.js for the format
  D.sunits = []; D.swords = [];
  Object.keys(D.speak).forEach(lv => D.speak[lv].trim().split(/^# /m).slice(1).forEach((block, n) => {
    const u = { id: lv + '-' + n, lv, n, words: [], ph: [], dia: [], drill: [], pts: [], voice: n % 2 ? 'w' : 'm' };
    block.trim().split('\n').forEach((l, k) => {
      const p = l.split('|');
      if (!k) { [u.t, u.en] = p; return; }
      if (/^[WP]$/.test(l)) { u.mode = l; return; }
      if (/^[DGT] /.test(l) && u.mode !== l[0]) {
        u.mode = l[0]; const rest = l.slice(2);
        if (l[0] === 'D') { u.scene = rest.replace(/^[mw]\|/, ''); if (/^[mw]\|/.test(rest)) u.voice = rest[0]; }
        else if (l[0] === 'G') { [u.gt, u.gh] = rest.split('|'); } else u.task = rest;
        return;
      }
      if (u.mode === 'W') {
        const m = /^(der|die|das) (.+)$/.exec(p[0]), noun = !!m, verb = /^v /.test(p[1]), w = noun ? m[2] : p[0];
        u.words.push({ id: 's_' + u.id + '_' + w, sp: u.id, w, en: p[2], ex: '', type: noun ? 'n' : verb ? 'v' : 'a', art: noun ? m[1] : '', pl: noun ? p[1] : '', perf: verb ? p[1].slice(2) : '', full: p[0] });
      } else if (u.mode === 'P') u.ph.push({ id: u.id + '-' + u.ph.length, de: p[0], en: p[1] });
      else if (u.mode === 'D') u.dia.push({ me: l[0] === 'B', de: p[0].slice(2), en: p[1] });
      else if (u.mode === 'G') u.drill.push({ cue: p[0], de: p[1] });
      else if (l[0] === '>') u.pts.push({ t: p[0].slice(2), k: p[1].split(' ') });
      else if (l[0] === '=') u.model = l.slice(2);
    });
    // an example sentence from the same unit, if one contains the word
    u.words.forEach(w => { const st = w.w.replace(/^sich /, '').toLowerCase().slice(0, Math.max(4, w.w.length - 3)); const h = [...u.ph, ...u.dia].find(s => s.de.toLowerCase().split(/[^a-zäöüß]+/).some(t => t.startsWith(st))); if (h) w.ex = h.de; });
    D.sunits.push(u); D.swords.push(...u.words);
  }));
  D.plessons = D.pron.trim().split('\n').map(l => {
    const [id, t, h, w, pairs, s] = l.split('|'), f = x => x ? x.split(';') : [];
    return { id, t, h, words: f(w), pairs: f(pairs).map(x => x.split('/')), sents: f(s) };
  });
  D.place = D.placement.trim().split('\n').map(l => { const [lv, s, a, b, c] = l.split('|'); return { lv, s, right: a, opts: [a, b, c] }; });
  const split = l => { const i = l.indexOf('|'); return [l.slice(0, i), l.slice(i + 1)]; };
  const voice = t => t.length % 2 ? 'w' : 'm';
  D.say = {
    split,
    word: w => [w.lang ? 'em' : 'm', w.full],
    ex: w => [(w.lang ? 'e' : '') + voice(w.ex), w.ex],
    text: t => [voice(t), t],
    one: t => ['m', t],
    train: t => [voice(t.de), t.de],
    dia: (u, d) => [d.me ? (u.voice === 'm' ? 'w' : 'm') : u.voice, d.de],
    phrase: p => ['w', p.replace(/ \/ /g, ', ').replace(/ ?…/g, ' ').replace(/\s+/g, ' ').trim()]
  };
  D.clipFile = ([v, t]) => {
    // 32-bit FNV-1a in two 16-bit halves: only small integers, because some old WebViews get large ones wrong
    let hi = 0x811c, lo = 0x9dc5, g = 5381;
    for (const ch of unescape(encodeURIComponent(v + '|' + t))) {
      const c = ch.charCodeAt(0), x = lo ^ c, m = x * 0x193;
      hi = (hi * 0x193 + ((x & 0xff) << 8) + (m >> 16)) & 0xffff; lo = m & 0xffff;
      g = (g * 33 + c) & 0xffff;
    }
    return [hi, lo, g].map(n => n.toString(16).padStart(4, '0')).join('') + '.ogg';
  };
  D.allClips = () => {
    const out = [];
    D.words.forEach(w => out.push(D.say.word(w), D.say.ex(w)));
    D.ewords.forEach(w => out.push(D.say.word(w), D.say.ex(w)));
    D.trains.flat().forEach(t => out.push(D.say.train(t)));
    D.redemittel.forEach(r => r[1].forEach(p => out.push(D.say.phrase(p[0]))));
    D.exams.forEach(e => {
      const H = e.hoeren;
      [...H.t1.flatMap(x => x.s), ...H.t2.s, ...H.t3.s, ...H.t4.s,
        ...e.sprechen.flatMap(s => [...(s.partner || []), s.model])].forEach(l => out.push(split(l)));
    });
    D.sunits.forEach(u => {
      u.words.forEach(w => out.push(D.say.word(w)));
      [...u.ph, ...u.drill].forEach(p => out.push(D.say.text(p.de)));
      u.words.forEach(w => { if (w.ex) out.push(D.say.ex(w)); });
      u.dia.forEach(d => out.push(D.say.dia(u, d)));
      out.push(D.say.text(u.model));
    });
    D.plessons.forEach(l => { [...l.words, ...l.pairs.flat()].forEach(w => out.push(D.say.one(w))); l.sents.forEach(s => out.push(D.say.text(s))); });
    return out;
  };
})();
