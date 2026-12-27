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
  const split = l => { const i = l.indexOf('|'); return [l.slice(0, i), l.slice(i + 1)]; };
  const voice = t => t.length % 2 ? 'w' : 'm';
  D.say = {
    split,
    word: w => [w.lang ? 'em' : 'm', w.full],
    ex: w => [(w.lang ? 'e' : '') + voice(w.ex), w.ex],
    train: t => [voice(t.de), t.de],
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
    return out;
  };
})();
