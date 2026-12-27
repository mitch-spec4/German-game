'use strict';
/* All artwork is drawn here as SVG, so there are no image files. */
const IC = {
  back: '<path d="M15 5l-7 7 7 7"/>', home: '<path d="M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-6h4v6"/>', map: '<circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M6 8v5a4 4 0 004 4h5"/>',
  game: '<path d="M7 8h10a5 5 0 010 10c-2 0-2-2-5-2s-3 2-5 2A5 5 0 017 8zM8 11v4M6 13h4M16 12h.01M18 14h.01"/>', book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>',
  exam: '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7M9 7h3"/>', me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  star: '<path fill="currentColor" d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.500l6.300-.7z"/>', coin: '<circle cx="12" cy="12" r="8.500" fill="#ffcf24" stroke="#b88f00"/><path d="M12 8v8" stroke="#b88f00"/>',
  flame: '<path fill="#ff7a3c" stroke="none" d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2.500-6.500C10 8 11 9 11 10c1-2 1.500-5 1-8z"/>', heart: '<path fill="#ff5a5a" stroke="none" d="M12 20S4 15 4 9a4 4 0 018-1.500A4 4 0 0120 9c0 6-8 11-8 11z"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>', cards: '<rect x="4" y="7" width="12" height="14" rx="2"/><path d="M8 4h10a2 2 0 012 2v11"/>',
  train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M9 14h.01M15 14h.01M8 17l-2 4M16 17l2 4"/>', bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  gram: '<path d="M4 7h16M4 12h10M4 17h13"/>', link: '<rect x="2" y="9" width="8" height="7" rx="1"/><rect x="14" y="9" width="8" height="7" rx="1"/><path d="M10 13h4M4 19h.01M8 19h.01M16 19h.01M20 19h.01"/>',
  boss: '<path d="M5 9L4 3l5 3h6l5-3-1 6a7 7 0 01-7 11A7 7 0 015 9zM9 12h.01M15 12h.01M9 16h6"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  tick: '<path d="M5 12l5 5 9-10"/>', ear: '<path d="M7 9a5 5 0 0110 0c0 4-4 4-4 8a3 3 0 01-5 2M10 9a2 2 0 014 0"/>', pen: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  pairs: '<rect x="3" y="4" width="8" height="7" rx="1.500"/><rect x="13" y="13" width="8" height="7" rx="1.500"/><path d="M13 7h5v3M11 17H6v-3"/>', flag: '<path d="M6 21V4h12l-3 4 3 4H6"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', err: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>', play: '<path fill="currentColor" d="M7 4l13 8-13 8z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  half: '<path d="M5 19L19 5M7 7h.01M17 17h.01"/>', bretzel: '<path d="M12 20C5 18 2 12 5 8s7 0 7 4 4 6 6 8M12 20c7-2 10-8 7-12s-7 0-7 4-4 6-6 8"/>', right: '<path d="M9 5l7 7-7 7"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

const CITIES = [
  ['Hamburg', 'Familie & Freunde', '#ff9e6d', '#5a4a8c'], ['Bremen', 'Wohnen', '#ffd28a', '#3b7a8f'], ['Hannover', 'Einkaufen & Alltag', '#8fe0d0', '#2c6f9e'],
  ['Köln', 'Essen & Feste', '#ffa8b4', '#6b3f86'], ['Frankfurt', 'Arbeit & Beruf', '#a8d8ff', '#33508f'], ['Heidelberg', 'Schule & Ausbildung', '#ffc977', '#a8485a'],
  ['Stuttgart', 'Verkehr & Technik', '#c8e88c', '#2f7d6b'], ['München', 'Gesundheit & Sport', '#b9e6ff', '#3a77b8'], ['Nürnberg', 'Kultur & Freizeit', '#ffb27a', '#7d3350'],
  ['Dresden', 'Reisen', '#ffe39a', '#c0683f'], ['Leipzig', 'Medien & Kommunikation', '#c6b6ff', '#443a86'], ['Berlin', 'Umwelt & Gesellschaft', '#ff8f8f', '#2a2f63']
].map(([name, theme, a, b]) => ({ name, theme, a, b }));

/* skyline building blocks, ground at y=120 */
const R = (x, y, w) => `<path d="M${x} 120V${y}h${w}V120z"/>`, T = (x, y, w, h) => `<path d="M${x} ${y}l${w / 2} -${h}l${w / 2} ${h}z"/>`,
  O = (x, y, w, h) => `<path d="M${x} ${y}c0 -${h} ${w} -${h} ${w} 0z"/>`, P = (x, y, h, w = 2) => `<path d="M${x - w / 2} ${y}v-${h}h${w}v${h}z"/>`;
const SKY = [
  R(150, 78, 74) + '<path d="M150 78q12 -30 24 -12q10 -26 24 -8q12 -20 26 8v14z"/>' + R(258, 70, 20) + T(256, 70, 24, 14) + O(259, 58, 18, 14) + P(268, 48, 22) + '<path d="M96 120V60h5v24h26v-5l-34 -22 4 -5 40 26v5h-10v37h-5V92h-21v28z"/>' + R(300, 92, 34),
  R(160, 72, 90) + T(160, 72, 90, 20) + R(170, 60, 16) + T(168, 60, 20, 24) + R(224, 60, 16) + T(222, 60, 20, 24) + R(280, 48, 16) + T(278, 48, 20, 30) + R(300, 48, 16) + T(298, 48, 20, 30) + R(110, 90, 40) + T(110, 90, 20, 14) + T(130, 90, 20, 14),
  R(140, 82, 130) + T(140, 82, 28, 18) + T(242, 82, 28, 18) + R(185, 62, 40) + O(183, 62, 44, 40) + R(199, 30, 12) + T(197, 30, 16, 14) + R(300, 88, 30) + T(300, 88, 30, 16),
  R(180, 80, 84) + R(182, 56, 24) + T(180, 56, 28, 48) + R(210, 56, 24) + T(208, 56, 28, 48) + T(234, 80, 34, 18) + '<path d="M290 120v-22q35 -26 70 0v22h-5v-18q-30 -18 -60 0v18z"/>' + R(120, 94, 44) + T(120, 94, 22, 12) + T(142, 94, 22, 12),
  R(130, 58, 26) + R(162, 34, 24) + P(174, 34, 16) + R(192, 48, 28) + T(192, 48, 28, 16) + R(226, 22, 22) + P(237, 22, 16, 3) + R(254, 44, 30) + R(290, 62, 24) + T(290, 62, 24, 12) + R(318, 76, 30),
  '<path d="M90 120L170 70h120l60 50z" opacity=".7"/>' + R(190, 46, 22) + O(189, 46, 24, 12) + R(212, 58, 46) + R(258, 40, 20) + '<path d="M258 40l3 -9 5 6 5 -7 7 10z"/>' + '<path d="M20 120v-20h150v20h-12q-8 -14 -18 0h-14q-8 -14 -18 0h-14q-8 -14 -18 0h-14q-8 -14 -18 0z"/>',
  '<path d="M80 120q90 -44 280 -24v24z" opacity=".7"/>' + P(236, 100, 62, 7) + '<path d="M224 42h24l-4 -13h-16z"/>' + P(236, 30, 24, 3) + R(130, 84, 44) + R(150, 66, 14) + '<path d="M290 120V92h50v28z"/>' + O(298, 92, 34, 12),
  R(170, 82, 80) + T(166, 82, 88, 16) + R(172, 46, 22) + O(170, 47, 26, 22) + P(183, 34, 14) + R(226, 46, 22) + O(224, 47, 26, 22) + P(237, 34, 14) + '<path d="M250 120l40 -44 22 18 24 -30 40 56z" opacity=".55"/>' + R(110, 92, 40) + T(110, 92, 40, 14),
  '<path d="M100 120l60 -30h150l50 30z" opacity=".7"/>' + R(170, 60, 24) + '<path d="M166 60h32l-16 -26z"/>' + R(194, 74, 60) + T(194, 74, 60, 18) + R(254, 44, 20) + T(250, 44, 28, 28) + R(290, 80, 30) + T(288, 80, 34, 22),
  R(180, 74, 60) + '<path d="M178 74q2 -44 32 -46q30 2 32 46z"/>' + R(203, 18, 14) + O(202, 19, 16, 13) + P(210, 11, 9) + R(172, 66, 10) + T(171, 66, 12, 12) + R(238, 66, 10) + T(237, 66, 12, 12) + R(268, 60, 18) + O(266, 60, 22, 16) + P(277, 49, 16) + '<path d="M60 120v-18h110v18h-10q-12 -14 -24 0h-12q-12 -14 -24 0h-12q-10 -14 -20 0z"/>',
  '<path d="M170 120l10 -34h70l10 34z"/>' + '<path d="M184 88l5 -42q26 -26 52 0l5 42z"/>' + '<path d="M200 38h30v-10h-30z"/>' + R(276, 40, 24) + '<path d="M276 40l24 -22v22z"/>' + R(120, 88, 40) + T(118, 88, 44, 16),
  P(296, 120, 84, 7) + '<circle cx="296" cy="44" r="13"/>' + P(296, 32, 28, 3) + '<path d="M140 120V76h104v44h-9V88h-10v32h-7V88h-11v32h-8V88h-13v32h-8V88h-11v32h-7V88h-10v32z"/>' + '<path d="M136 77v-9h112v9z"/>' + '<path d="M180 68v-6q4 -8 8 0l3 -5 4 5q4 -8 9 0v6z"/>' + R(326, 74, 26)
];
function skyline(i, cls = '') {
  const c = CITIES[i], id = 'g' + i + rnd(1e6);
  return `<svg class="${cls}" viewBox="0 0 360 120" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.b}"/><stop offset="1" stop-color="${c.a}"/></linearGradient></defs><rect width="360" height="120" fill="url(#${id})"/><circle cx="${236 + i * 37 % 100}" cy="36" r="17" fill="#fff" opacity=".55"/><g fill="#fff" opacity=".22"><ellipse cx="70" cy="34" rx="36" ry="7"/><ellipse cx="270" cy="22" rx="44" ry="6"/></g><g fill="${c.b}" opacity=".5" transform="translate(-120 8)">${SKY[(i + 5) % 12]}</g><g fill="#0a2430" opacity=".88">${SKY[i]}</g><path d="M0 114h360v6H0z" fill="#0a2430"/></svg>`;
}

/* the hero: Fritz the fox conductor */
const fox = (cls = '', col = '#c62f3b') => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="M72 84q26 -4 20 -34q-6 8 -16 12z" fill="#e8702a"/><path d="M88 58q4 -4 4 -8q-6 8 -10 9z" fill="#fff"/><path d="M28 96q-4 -34 22 -36q26 2 22 36z" fill="#16456a"/><path d="M42 62l8 34 8 -34z" fill="#fff"/><path d="M48 66h4l3 16 -5 7 -5 -7z" fill="${col}"/><path d="M20 20l6 28 14 -14zM80 20l-6 28 -14 -14z" fill="#e8702a"/><path d="M24 26l4 16 7 -8zM76 26l-4 16 -7 -8z" fill="#5a2a14"/><path d="M50 26c-22 0 -30 16 -26 26c5 12 18 19 26 19s21 -7 26 -19c4 -10 -4 -26 -26 -26z" fill="#e8702a"/><path d="M24 52c8 -3 18 0 26 14c8 -14 18 -17 26 -14c-5 12 -18 19 -26 19s-21 -7 -26 -19z" fill="#fff"/><circle cx="39" cy="47" r="4" fill="#0a2430"/><circle cx="61" cy="47" r="4" fill="#0a2430"/><circle cx="40.500" cy="45.500" r="1.300" fill="#fff"/><circle cx="62.500" cy="45.500" r="1.300" fill="#fff"/><ellipse cx="50" cy="64" rx="4.500" ry="3.200" fill="#0a2430"/><path d="M28 30q22 -12 44 0l-2 -13q-20 -11 -40 0z" fill="${col}"/><path d="M27 32q23 -12 46 0l2 -4q-25 -13 -50 0z" fill="#0a2430"/><circle cx="50" cy="17" r="4" fill="#ffcf24"/></svg>`;

const BOSSES = [['Das Perfekt-Phantom', '#b9a7ff', 'ghost'], ['Der Mieten-Hai', '#6fa7c9', 'shark'], ['Der Dativ-Dieb', '#7a6bb0', 'blob'], ['Die Endungs-Krake', '#ff7e8e', 'octo'], ['Der Nebensatz-Roboter', '#9fb7c4', 'robot'], ['Der Infinitiv-Drache', '#7cc06a', 'dragon'],
  ['Der Relativ-Oktopus', '#53c3b2', 'octo'], ['Der Konjunktiv-Geist', '#a8e2ff', 'ghost'], ['Der Passiv-Golem', '#c29a6c', 'robot'], ['Der Zeit-Drache', '#e88a4a', 'dragon'], ['Der Präpositions-Blob', '#c8d84f', 'blob'], ['Der große Prüfungs-Drache', '#e04848', 'dragon']];
function bossArt(i, cls = '') {
  const [, c, k] = BOSSES[i], eye = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x - 2}" cy="${y + 1}" r="${r / 2}" fill="#0a2430"/>`,
    brow = '<path d="M34 34l18 7M86 34l-18 7" stroke="#0a2430" stroke-width="4" stroke-linecap="round"/>', teeth = y => `<path d="M42 ${y}h36q-4 16 -18 16t-18 -16z" fill="#4a1020"/><path d="M46 ${y}l4 6 4 -6zM56 ${y}l4 6 4 -6zM66 ${y}l4 6 4 -6z" fill="#fff"/>`, dark = '<g fill="#0a2430" opacity=".18">';
  const body = {
    ghost: `<path d="M22 110V54a38 38 0 0176 0v56l-13 -9 -12 9 -13 -9 -13 9 -12 -9z" fill="${c}"/>${dark}<path d="M84 30q14 10 14 24v56l-13 -9z"/></g>`,
    blob: `<path d="M14 108q-6 -26 12 -40q-2 -42 36 -42t36 42q18 14 10 40z" fill="${c}"/><path d="M30 32l-6 -18 16 10zM90 32l6 -18 -16 10z" fill="${c}"/>${dark}<path d="M14 108q-3 -10 0 -18q46 12 94 0q3 8 0 18z"/></g>`,
    octo: `<g fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"><path d="M34 74q-22 10 -20 30M46 80q-10 14 -8 28M74 80q10 14 8 28M86 74q22 10 20 30"/></g><ellipse cx="60" cy="50" rx="40" ry="38" fill="${c}"/>${dark}<circle cx="30" cy="44" r="5"/><circle cx="88" cy="38" r="6"/><circle cx="78" cy="22" r="4"/></g>`,
    robot: `<path d="M58 20V8h4v12z" fill="#0a2430"/><circle cx="60" cy="8" r="5" fill="#ffcf24"/><rect x="24" y="20" width="72" height="56" rx="10" fill="${c}"/><rect x="32" y="80" width="56" height="30" rx="6" fill="${c}"/><rect x="12" y="82" width="15" height="24" rx="6" fill="${c}"/><rect x="93" y="82" width="15" height="24" rx="6" fill="${c}"/>${dark}<rect x="32" y="76" width="56" height="4"/><rect x="44" y="90" width="32" height="12" rx="3"/></g>`,
    dragon: `<path d="M22 70Q-4 50 6 26q14 6 28 26zM98 70q26 -20 16 -44q-14 6 -28 26z" fill="${c}" opacity=".75"/><path d="M30 112q-8 -30 10 -44h40q18 14 10 44z" fill="${c}"/><path d="M44 112q-4 -22 16 -30q20 8 16 30z" fill="#fff" opacity=".45"/><path d="M34 26L24 4l22 12zM86 26L96 4 74 16z" fill="#ffe9a8"/><rect x="26" y="16" width="68" height="60" rx="26" fill="${c}"/>`,
    shark: `<path d="M60 6q42 26 40 74q-2 30 -40 30t-40 -30q-2 -48 40 -74z" fill="${c}"/><path d="M34 74q26 -16 52 0q0 34 -26 34t-26 -34z" fill="#fff"/><path d="M20 76L2 96l20 -2zM100 76l18 20 -20 -2z" fill="${c}"/>`
  }[k];
  return `<svg class="${cls}" viewBox="0 0 120 116" aria-hidden="true">${body}${eye(44, 47)}${eye(76, 47)}${brow}${teeth(62)}${i === 11 ? '<path d="M38 18l4 -16 10 9 8 -11 8 11 10 -9 4 16z" fill="#ffcf24"/>' : ''}</svg>`;
}

const SKINS = { regio: ['Regionalbahn', '#d3252f', '#ffffff', 0], ice: ['Schnellzug', '#f2f5f7', '#d3252f', 150], sbahn: ['Berliner S-Bahn', '#e0a526', '#8d2323', 200], nacht: ['Nachtzug', '#27386e', '#ffcf24', 300], dampf: ['Dampflok', '#2a2f33', '#d3252f', 450], gold: ['Goldzug', '#ffcf24', '#7a5a00', 900] };
const loco = (k = S.skin) => { const [, a, b] = SKINS[k]; return `<svg viewBox="0 0 120 52" aria-hidden="true"><path d="M4 42V14q0 -6 6 -6h72q24 2 34 34z" fill="${a}" stroke="#0a2430" stroke-opacity=".35"/><path d="M4 30h108l3 6H4z" fill="${b}"/><path d="M84 13q14 3 21 15H84z" fill="#0a2430"/><g fill="#0a2430"><rect x="12" y="14" width="14" height="11" rx="2"/><rect x="31" y="14" width="14" height="11" rx="2"/><rect x="50" y="14" width="14" height="11" rx="2"/></g><g fill="#0b1c24" stroke="#8fb0bd" stroke-width="2"><circle cx="22" cy="44" r="6"/><circle cx="38" cy="44" r="6"/><circle cx="84" cy="44" r="6"/><circle cx="100" cy="44" r="6"/></g></svg>`; };
