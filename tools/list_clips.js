// Prints every audio clip the app needs as JSON: [[file, voice, text], ...]
global.window = global;
const d = __dirname + '/../app/src/main/assets/www/data/';
for (const f of ['vocab', 'grammar', 'exam1', 'exam2', 'english', 'speak1', 'speak2', 'clips']) require(d + f + '.js');
const m = new Map();
for (const c of DATA.allClips()) {
  const f = DATA.clipFile(c);
  if (m.has(f) && m.get(f)[2] !== c[1]) throw new Error('hash clash ' + c);
  m.set(f, [f, ...c]);
}
console.log(JSON.stringify([...m.values()]));
