// Every shape the blocks can make. A shape is a relief lying on the x/z plane:
// each block is [x, z, width, depth, bottom, height, colour], and block 0 is the base.
// Colours are materials: metal and rough go from 0 to 1, glow 1 is a lamp, glow 2 is a wall with lit windows.

/**
 * A material for a block.
 * @typedef {{hex: string, rough: number, metal: number, glow: number}} Material
 *
 * One block: [x, z, width, depth, bottom, height, material].
 * @typedef {[number, number, number, number, number, number, Material]} Block
 *
 * Words on a product screen: [text, x, z, size, height, CSS colour, 'center' or nothing for left].
 * @typedef {[string, number, number, number, number, string, string?]} Label
 *
 * A finished shape. w and d are the footprint used to fit it on screen.
 * @typedef {{blocks: Block[], w: number, d: number, labels?: Label[], cars?: number}} Shape
 */

const mat = (hex, rough = .5, metal = 0, glow = 0) => ({ hex, rough, metal, glow });
/** Every material on the site, by name. @type {Record<string, Material>} */
export const C = {
  case: mat('#33272a', .38, .9), slab: mat('#171013', .42, .8), ink: mat('#2a1118', .5), wine: mat('#6d1429', .42),
  crimson: mat('#b3202f', .38), copper: mat('#e38c5e', .28, 1), blush: mat('#dba89b', .48), bone: mat('#f0e7dd', .5),
  white: mat('#fffaf4', .42), mist: mat('#e2d8ce', .55), smoke: mat('#8e7d7b', .5), lamp: mat('#ffc98a', .5, 0, 1),
  tower: mat('#3a2229', .36, .55, 2), stone: mat('#54343a', .5, .2, 2),
};

// ---------- keyboard ----------
// A key is written code|label|width, where code is KeyboardEvent.code and width defaults to one key.
const row = s => s.split(' ').map(k => { const [code, label, w] = k.split('|'); return { code, label, w: +w || 1 }; });
const letters = s => [...s].map(c => `Key${c}|${c}`).join(' ');
const ROWS = [
  row('Backquote|~ ' + [...'1234567890'].map(d => `Digit${d}|${d}`).join(' ') + ' Minus|- Equal|= Backspace|delete|2'),
  row(`Tab|tab|1.5 ${letters('QWERTYUIOP')} BracketLeft|[ BracketRight|] Backslash|\\|1.5`),
  row(`CapsLock|caps|1.75 ${letters('ASDFGHJKL')} Semicolon|; Quote|' Enter|enter|2.25`),
  row(`ShiftLeft|shift|2.25 ${letters('ZXCVBNM')} Comma|, Period|. Slash|/ ShiftRight|shift|2.75`),
  row('ControlLeft|ctrl|1.25 AltLeft|alt|1.25 MetaLeft|cmd|1.25 Space|codev.ing|6.25 MetaRight|cmd|1.25 AltRight|alt|1.25 Fn|fn|1.25 ControlRight|ctrl|1.25'),
];
/** The keys in block order: keys[i] is block i + 1, because block 0 is the case. @type {{code: string, label: string, w: number}[]} */
export const keys = [];
/** The opening keyboard. Building it also fills `keys`. @type {Shape} */
export const keyboard = (() => {
  const out = [[0, 0, 15.9, 5.9, -.5, .8, C.case]];
  ROWS.forEach((r, j) => {
    let x = -7.5;
    for (const k of r) {
      const plain = k.w === 1 || k.code === 'Backslash';
      const col = k.code === 'Enter' ? C.copper : k.code === 'Space' ? C.bone : k.code === 'Backquote' ? C.crimson : plain ? C.bone : C.wine;
      out.push([x + k.w / 2, j - 2, k.w - .1, .9, .38, .62, col]);
      keys.push(k);
      x += k.w;
    }
  });
  return { blocks: out, w: 16, d: 6 };
})();

// ---------- code editor ----------
// Each line: indent, then token widths with a colour letter.
const LINES = [
  '0 3p 2.2w .6y 3.4r', '0 3p 1.6w .6y 4.2r', '',
  '0 2.6p 3.4b 1.2w', '1 2p 1.8w .5y 2.4b 1.6w', '1 2p 2.6w .5y 3.6r', '1 1.2p 3w 1.4y',
  '2 2.4b 1.2w 2.8r', '2 1.8p 2.2w', '1 .5y', '1 2.2p 1b 4w', '2 1.6b 2.8r 1.2w', '2 3b 1.4y 2w', '0 .5y',
];
const TOK = { p: C.blush, w: C.bone, y: C.copper, r: C.crimson, b: C.smoke };
/** The code editor. @type {Shape} */
export const code = (() => {
  const b = [[0, 0, 13, 10.6, -.4, .5, C.slab], [0, -4.8, 12.6, .7, .1, .22, C.case]];
  [C.crimson, C.copper, C.blush].forEach((c, i) => b.push([-5.9 + i * .55, -4.8, .34, .34, .3, .22, c]));
  LINES.forEach((l, j) => {
    const [ind, ...t] = l.split(' '), z = -3.8 + j * .66;
    b.push([-5.9, z, .3, .16, .1, .14, C.smoke]);
    let x = -5.2 + (+ind || 0) * .9;
    for (const k of t.filter(Boolean)) {
      const w = parseFloat(k) * .95;
      b.push([x + w / 2, z, w, .36, .1, .42, TOK[k.at(-1)]]);
      x += w + .22;
    }
  });
  return { blocks: b, w: 13, d: 10.6 };
})();

// ---------- products ----------
// Labels are [text, x, z, size, height, colour, align] and sit on top of the blocks.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const DARK = '#2a1118', LIGHT = '#fffaf4', SOFT = '#8a6f6c';
// A browser window around a product's own blocks and labels.
const browser = (body, labels) => ({
  w: 14.4, d: 10,
  blocks: [[0, 0, 14.4, 10, -.5, .5, C.case], [0, 0, 14, 9.6, -.1, .2, C.white], [0, -4.4, 14, .8, .06, .1, C.mist],
    ...[C.crimson, C.copper, C.smoke].map((c, i) => [-6.55 + i * .42, -4.4, .24, .24, .15, .12, c]),
    [0, -4.4, 5.4, .46, .14, .08, C.white], ...body],
  labels: [['codev.ing', 0, -4.4, .27, .23, SOFT, 'center'], ...labels],
});

/** The products a visitor can pick. The keys match the values of the `kind` radio buttons in index.html. @type {Record<string, Shape>} */
export const products = {
  web: browser([
    [-5.5, .45, 2.7, 8.3, .1, .16, C.wine], [-5.5, -2.1, 2.3, .62, .25, .12, C.copper],
    [-1.9, -2.55, 3.5, 1.9, .1, .3, C.bone], [1.85, -2.55, 3.5, 1.9, .1, .3, C.bone], [5.3, -2.55, 2.9, 1.9, .1, .55, C.crimson],
    [-.05, 1.65, 7.2, 5.7, .1, .12, C.mist],
    ...range(12, i => [-3.1 + i * .555, 3.35, .36, .6, .2, .35 + [.1, .25, .2, .4, .35, .6, .5, .8, .75, 1, 1.25, 1.6][i], i === 11 ? C.copper : i > 7 ? C.crimson : C.wine]),
    ...range(5, i => [5.3, -.75 + i * 1.18, 2.9, 1, .1, .2, C.bone]),
    ...range(5, i => [4.25, -.75 + i * 1.18, .5, .5, .28, .2, [C.copper, C.wine, C.blush, C.crimson, C.smoke][i]]),
  ], [
    ['Overview', -6.45, -2.1, .3, .39, DARK], ...['Orders', 'Customers', 'Products', 'Reports'].map((t, i) => [t, -6.45, -1.2 + i * .85, .3, .28, LIGHT]),
    ['Acme', -6.5, -3.15, .46, .28, LIGHT],
    ['Revenue', -3.4, -3.05, .28, .42, SOFT], ['$48,210', -3.4, -2.3, .72, .42, DARK],
    ['Orders', .35, -3.05, .28, .42, SOFT], ['1,306', .35, -2.3, .72, .42, DARK],
    ['Returning', 4.1, -3.05, .28, .67, LIGHT], ['62%', 4.1, -2.3, .72, .67, LIGHT],
    ['Sales this year', -3.35, -.75, .34, .24, DARK],
    ...range(5, i => [`Order ${1306 - i}`, 4.7, -.75 + i * 1.18, .28, .32, DARK]),
  ]),
  mobile: {
    w: 11.4, d: 11,
    blocks: [
      [-2.85, .3, 5.2, 10.4, -.5, .7, C.case], [2.95, -.3, 5.2, 10.4, -.5, .7, C.case],
      [-2.85, .3, 4.9, 10.1, .1, .16, C.white], [2.95, -.3, 4.9, 10.1, .1, .16, C.wine],
      [-2.85, -4.35, 1.3, .3, .24, .06, C.slab], [2.95, -4.95, 1.3, .3, .24, .06, C.slab],
      [-1.05, -3.35, .7, .7, .26, .2, C.copper],
      [-2.85, -1.55, 4.3, 2.1, .26, .3, C.crimson], [-2.95, -.9, 3.7, .16, .54, .08, C.wine], [-3.41, -.9, 2.78, .2, .56, .12, C.copper],
      ...range(4, i => [-2.85, .35 + i * 1.02, 4.3, .84, .26, .16, C.bone]),
      ...range(4, i => [-4.55, .35 + i * 1.02, .42, .42, .4, .16, i < 3 ? C.copper : C.mist]),
      ...range(4, i => [-4.45 + i * 1.07, 4.75, .4, .4, .26, i ? .1 : .24, i ? C.mist : C.crimson]),
      ...range(24, i => { const t = i / 24 * Math.PI * 2 - Math.PI / 2; return [2.95 + Math.cos(t) * 1.65, -1.5 + Math.sin(t) * 1.65, .34, .34, .24, i < 17 ? .5 : .16, i < 17 ? C.copper : C.crimson]; }),
      [2.95, 3.5, 3.9, 1, .26, .34, C.bone],
    ],
    labels: [
      ['Today', -4.95, -3.35, .72, .28, DARK], ['3 of 4 done', -4.75, -2.05, .46, .58, LIGHT],
      ...['Read ten pages', 'Walk outside', 'Practise piano', 'Call home'].map((t, i) => [t, -4.1, .35 + i * 1.02, .3, .44, DARK]),
      ['Focus', 2.95, -4.05, .46, .28, LIGHT, 'center'], ['17:42', 2.95, -1.5, .86, .28, LIGHT, 'center'],
      ['Piano, second session', 2.95, 1.35, .3, .28, LIGHT, 'center'], ['Pause', 2.95, 3.5, .42, .62, DARK, 'center'],
    ],
  },
  store: browser([
    [6, -3.45, 1.2, .62, .1, .24, C.crimson],
    ...range(8, i => [-5.02 + (i % 4) * 3.35, -1.3 + (i >> 2) * 3.8, 3.05, 3.5, .1, .14, C.bone]),
    ...range(8, i => [-5.02 + (i % 4) * 3.35, -1.85 + (i >> 2) * 3.8, 1.5, 1.5, .22, .1, C.mist]),
    ...range(8, i => [-5.02 + (i % 4) * 3.35, -1.85 + (i >> 2) * 3.8, [.9, .5, 1.3, .8, 1.1, .7, .45, 1][i], [.9, .5, .6, .8, .5, .7, .45, .7][i], .3, [.7, 1.6, .5, 1.2, .8, .5, 1.7, 1][i], [C.copper, C.crimson, C.wine, C.copper, C.crimson, C.case, C.copper, C.wine][i]]),
  ], [
    ['New arrivals', -6.5, -3.55, .42, .13, DARK], ['Bag 2', 6, -3.45, .27, .36, LIGHT, 'center'],
    ...['Desk cube', 'Pillar lamp', 'Pen tray', 'Tall vase', 'Bookend', 'Ink pot', 'Candle', 'Planter'].map((t, i) => [t, -6.35 + (i % 4) * 3.35, -.55 + (i >> 2) * 3.8, .29, .26, DARK]),
    ...['$48', '$120', '$36', '$84', '$52', '$28', '$19', '$64'].map((t, i) => [t, -6.35 + (i % 4) * 3.35, -.05 + (i >> 2) * 3.8, .29, .26, SOFT]),
  ]),
  tool: browser([
    ...range(4, i => [-5.1 + i * 3.4, .45, 3.15, 8.2, .1, .1, C.mist]),
    ...range(4, i => [-6.35 + i * 3.4, -3.15, .3, .3, .2, .16, [C.smoke, C.copper, C.crimson, C.wine][i]]),
    ...[4, 3, 2, 4].flatMap((n, i) => range(n, j => {
      const up = i === 1 && j === 0;
      return [[-5.1 + i * 3.4, -1.85 + j * 1.6, 2.8, 1.36, .2, up ? .9 : .2, up ? C.copper : C.white], [-4.1 + i * 3.4, -1.5 + j * 1.6, .4, .4, up ? 1.08 : .38, .14, up ? C.wine : [C.blush, C.crimson, C.smoke, C.copper][(i + j) % 4]]];
    }).flat()),
  ], [
    ...['To do', 'Doing', 'Review', 'Done'].map((t, i) => [t, -6.05 + i * 3.4, -3.15, .36, .22, DARK]),
    ...[['Fix login', 'Add search', 'Dark theme', 'Export CSV'], ['New checkout', 'Faster load', 'Help pages'], ['Billing', 'Invites'], ['Sign up', 'Profiles', 'Uploads', 'Backups']]
      .flatMap((l, i) => l.map((t, j) => [t, -6.3 + i * 3.4, -2.15 + j * 1.6, .29, i === 1 && !j ? 1.12 : .42, DARK])),
  ]),
};

// ---------- city ----------
/** The city. Blocks from index `cars` on are traffic. @type {Shape} */
export const city = (() => {
  const n = 13, b = [[0, 0, 13.6, 13.6, -.5, .6, C.slab]];
  let s = 7;            // a fixed seed, so every visitor gets the same city
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i % 4 === 2 || j % 5 === 2) continue;     // streets
    const r = Math.hypot(i - 6, j - 6), h = .4 + Math.max(0, 6.6 - r * 1.05) * (.35 + rnd() * .8) + rnd() * .5, k = rnd();
    b.push([i - 6, j - 6, .86, .86, .1, h, k < .72 ? C.tower : C.stone]);
  }
  // traffic: small blocks that drive along the streets (animated in scene.js)
  const cars = b.length;
  for (let c = 0; c < 14; c++) b.push([c % 2 ? [-4, 0, 4][c % 3] : 0, c % 2 ? 0 : [-4, 1, 6][c % 3], c % 2 ? .12 : .5, c % 2 ? .5 : .12, .1, .12, C.lamp]);
  return { blocks: b, w: 16, d: 15, cars };
})();

// ---------- a name, spelled in blocks ----------
// Five rows per letter, each row one base-32 digit holding five pixels.
const FONT = {
  a: 'ehvhh', b: 'uhuhu', c: 'fgggf', d: 'uhhhu', e: 'vgugv', f: 'vgugg', g: 'fgjhf', h: 'hhvhh', i: 'v444v', j: '711he', k: 'hisih', l: 'ggggv', m: 'hrlhh',
  n: 'hpljh', o: 'ehhhe', p: 'uhugg', q: 'ehlid', r: 'uhuih', s: 'fge1u', t: 'v4444', u: 'hhhhe', v: 'hhha4', w: 'hhlrh', x: 'ha4ah', y: 'ha444', z: 'v248v',
  0: 'ejlpe', 1: '4c44e', 2: 'u1egv', 3: 'u1e1u', 4: 'iiv22', 5: 'vgu1u', 6: 'eguhe', 7: 'v1244', 8: 'ehehe', 9: 'ehf1e', '.': '00004', '-': '00e00', '!': '44404', '?': 'u1604', '&': 'cicid',
};
/**
 * Spells a name in blocks. Accents are dropped, characters without a glyph are skipped, and an empty result becomes "?".
 * @param {string} text
 * @returns {Shape}
 * @example spell('codev.ing')
 */
export function spell(text) {
  const chars = [...text.toLowerCase().normalize('NFD')].filter(c => FONT[c] || c === ' ').join('').trim() || '?';
  // Six letters fit on a line. Short words share one; a dot starts a new line in a long name.
  const lines = [];
  for (const word of chars.split(/ +|(?=\.)/)) for (let i = 0; i < word.length; i += 6) {
    const part = word.slice(i, i + 6), prev = lines.at(-1), gap = part[0] === '.' ? '' : ' ';
    if (!i && prev && (prev + gap + part).length <= 6) lines[lines.length - 1] = prev + gap + part;
    else lines.push(part);
  }
  const cols = Math.max(...lines.map(l => l.length)) * 6 - 1, rows = lines.length * 6 - 1;
  const w = cols + 3, d = rows + 3, inks = [C.copper];
  const blocks = [[0, 0, w, d, -.6, .7, C.case]];
  let n = 0;
  lines.forEach((l, r) => [...l].forEach((c, k) => {
    if (c === ' ') return;
    const ink = inks[n++ % inks.length];
    [...FONT[c]].forEach((digit, y) => {
      const bits = parseInt(digit, 32);
      for (let x = 0; x < 5; x++) if (bits & (16 >> x)) blocks.push([k * 6 + x - (cols - 1) / 2, r * 6 + y - (rows - 1) / 2, 1, 1, .1, 1.2, ink]);
    });
  }));
  return { blocks, w, d };
}
