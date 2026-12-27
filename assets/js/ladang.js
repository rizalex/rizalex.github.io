// Tema Ladang: adegan header, hewan, musim, dan latar tiap bagian.
// Semua gambar dibuat dari kode, tanpa aset dari game mana pun. Terang/gelap diatur theme.js.
(() => {
const root = document.documentElement;
const isDark = () => root.dataset.theme === 'dark';
const onTheme = fn => new MutationObserver(fn).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- Tombol tema: ikon matahari / bulan 12x12 ---------- */
const ICON = {
  sun: '.....XX.....|.X...XX...X.|..X......X..|....XXXX....|...XXXXXX...|XX.XXXXXX.XX|XX.XXXXXX.XX|...XXXXXX...|....XXXX....|..X......X..|.X...XX...X.|.....XX.....',
  moon: '....XXXX....|..XXXX......|.XXXX.......|.XXX........|XXXX........|XXXX........|XXXX.......X|XXXXX.....XX|.XXXXXX.XXX.|.XXXXXXXXXX.|..XXXXXXXX..|....XXXX....'
};
const toggler = document.querySelector('.tg');
const paintToggler = () => { const k = isDark() ? 'sun' : 'moon';
  toggler.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="' + ICON[k].split('|').map((row, y) => [...row].map((p, x) => p === 'X' ? 'M' + x + ' ' + y + 'h1v1h-1z' : '').join('')).join('') + '"/></svg>';
  toggler.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme'); };
paintToggler(); onTheme(paintToggler);

/* ---------- Pencarian artikel di /blog/ ---------- */
const find = document.getElementById('search-input');
if (find) {
  const cards = [...document.querySelectorAll('.bc')], none = document.getElementById('search-empty');
  const filter = () => { const words = find.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
    cards.forEach(c => { const text = c.textContent.toLowerCase(), ok = words.every(w => text.includes(w)); c.hidden = !ok; n += ok; }); none.hidden = n > 0; };
  find.addEventListener('input', filter); filter();
}

const cv = document.getElementById('scene'), g = cv.getContext('2d'), P = 4;
const base = document.createElement('canvas'), b = base.getContext('2d');
const head = cv.parentElement, dlg = document.querySelector('.dlg'), mini = !dlg; // mini = header pendek di halaman selain beranda
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W, H, hz, by, hx, wide, mid, fieldR = 0, fieldB = 0, sea = 'spring', tick = 0, herd = [], hearts = [];
try { sea = localStorage.getItem('ladang-season') || sea; } catch (e) {}

/* ---------- Sprite: satu huruf = satu piksel, garis tepi dibuat otomatis ---------- */
const C = { g: '#2f7d33', l: '#6cc04a', R: '#e2453c', Y: '#ffd23e', y: '#d99a26', O: '#f08a24', o: '#c9611a', K: '#f27fae', W: '#ffffff', w: '#e4e0c8',
  P: '#7b43b8', p: '#a873dc', N: '#7a4520', M: '#1f6b34', m: '#7ccb58', V: '#6a4fb0', v: '#a99be8', B: '#49a8e0', b: '#b5ecff' };
function sprite(rows, pal, line = '#2b1409') {
  const h = rows.length, w = rows[0].length, c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = w + 2; c.height = h + 2;
  const on = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== '.';
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
    const f = on(i, j) ? pal[rows[j][i]] : on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1) ? line : 0;
    if (f) { x.fillStyle = f; x.fillRect(i + 1, j + 1, 1, 1); }
  }
  return c;
}
const crop = s => sprite(s.split('|'), C, '#23340f');
const CROPS = {
  spring: [ // tulip, kembang kol, stroberi, wortel
    '..K.K.K..|..KKKKK..|..KKKKK..|...KKK...|....g....|.l..g..l.|.ll.g.ll.|..llgll..',
    '..WWWWW..|.WWwWwWW.|lWwWWWwWl|llWWwWWll|gllWWWllg|.ggllllg.',
    '...l.l...|.lgglggl.|lggRgRggl|g.RYgYR.g|..RR.RR..|...R.R...',
    'l...l...l|.l.lgl.l.|..lglgl..|...ggg...|..OOOOO..|..OOoOO..|...OOO...'],
  summer: [ // bunga matahari, jagung, tomat, semangka
    '..Y.Y.Y..|.YYYYYYY.|..YNNNY..|.YYNNNYY.|..YNNNY..|.YYYYYYY.|..Y.g.Y..|.ll.g.ll.|..llgll..|....g....',
    '....Y....|...YyY...|.l.YYY.l.|.llYyYll.|..lgggl..|....g....|.l..g..l.|..llgll..|....g....|....g....',
    '.lgggggl.|lgRRgggRl|ggRRgRRgg|lgggRRRgl|.gRRgRRg.|.gRRgggg.|...ggg...',
    '..l...l..|.lgl.lgl.|..gMMMg..|.MmMmMmM.|MmMmMmMmM|MmMmMmMmM|.MmMmMmM.'],
  fall: [ // gandum, anggur, terung, labu
    'Y..Y..Y..|YY.YY.YY.|YY.YY.YY.|Yy.Yy.Yy.|.y..y..y.|.y..y..y.|yy.yy.yy.',
    'NNNNNNNNN|NlggPPglN|NgPPPPggN|N.PPpP.lN|N..PP.gPN|N.gl..PPN|N......PN|N.......N',
    '..lgggl..|.lgggggl.|lgg.g.ggl|.gP.g.Pg.|.PPpgPPp.|.PPp.PPp.|..P...P..',
    '....g....|..l.g....|.OOoOoOO.|OOoOOOoOO|OOoOOOoOO|OOoOOOoOO|.OOoOoOO.'],
  winter: [ // buah kristal, krokus, holly, kubis ungu
    '....B....|...BbB...|..BbbbB..|..BbWbB..|..BbbbB..|...BbB...|.l..g..l.|..llgll..',
    '..P.P.P..|..PPPPP..|..PYPYP..|...PPP...|....g....|.l.lgl.l.|..lglgl..',
    '..l.g.l..|.lglRlgl.|lgRRgRRgl|.gRlglRg.|..lgggl..|...ggg...',
    '..VVVVV..|.VvVVVvV.|VvVvVvVvV|VVvVVVvVV|lVvvVvvVl|.lllllll.']
};
for (const k in CROPS) CROPS[k] = CROPS[k].map(crop);

const COW = ['................H..H..', '................WWWW..', '..WWWWWWWWWWWW.KKWWWW.', '.WWKKKWWWWKKWWWKKWEWW.', 'KWKKKKKWWKKKKWWWWWWPPP', 'KWKKKKKWWKKKKWWWWWPPPP', 'KWWKKKWWWWKKWWWW.WPPP.', 'KWWWWWWWWWWWWWWW......', '.GWWWWWWWWWWWWWW......', '.GGGGPPGGGGGGGGG......'];
const SHEEP = ['...CCCCCCCC......', '..CCCCCCCCCC.CC..', '.CCCCCCCCCCCCCCC.', 'CCCCcCCCcCCCFFFF.', 'CCCCCCCCCCCCFEFFF', 'CCcCCCcCCCcCFFFFF', 'CCCCCCCCCCCC.FFF.', '.cCCCCCCCCCc.....', '..cccccccccc.....'];
const HEN = ['......RR.', '.W...WWW.', 'WWW..WEWO', 'WWWWWWWR.', '.WWGWWW..', '..WWWW...'];
const legs = (body, pal, a, z) => [a, z].map(l => sprite(body.concat(l), pal));
const cowLegs = [['..WG.WG....WG.WG......', '..WG.WG....WG.WG......', '..KK.KK....KK.KK......'], ['...WG.WG..WG...WG.....', '...WG.WG..WG...WG.....', '...KK.KK..KK...KK.....']];
const shLegs = [['...FF.....FF.....', '...FF.....FF.....'], ['....FF...FF......', '....FF...FF......']];
const henLegs = [['..O..O...'], ['...OO....']];
const KIND = {
  cow: legs(COW, { W: '#fff', K: '#33292b', P: '#f3a7a7', H: '#e8d5a0', E: '#111', G: '#d3cdc8' }, ...cowLegs),
  brown: legs(COW, { W: '#b8703a', K: '#8a4a1f', P: '#f0b79a', H: '#f1e2b8', E: '#111', G: '#955427' }, ...cowLegs),
  sheep: legs(SHEEP, { C: '#fffaf0', c: '#d9d0c4', F: '#5a4a48', E: '#fff' }, ...shLegs),
  hen: legs(HEN, { W: '#fff', G: '#d8d2c4', R: '#e2453c', E: '#111', O: '#f08a24' }, ...henLegs),
  henb: legs(HEN, { W: '#c2703a', G: '#8f4a20', R: '#e2453c', E: '#111', O: '#f2b134' }, ...henLegs)
};
const HEART = sprite(['.RR.RR.', 'RWRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'], C);
const SCARE = sprite(['...NNNN...', '..NNNNNN..', '...yYYy...', '...YNYN...', 'N..YYYY..N', 'BBBBBBBBBB', '...BBBB...', '...BRBB...', '...BBBB...', '....NN....', '....NN....'], C);

/* ---------- Musim ---------- */
const Q = {
  spring: { g: ['#4f9a3a', '#6fb846', '#93d158'], h: ['#4a9a8a', '#3f8a55'], t: ['#d86a94', '#f3a3bf', '#ffd0dd'], f: ['#ff9ec4', '#fff', '#ffe066'], p: '#ffc4d6' },
  summer: { g: ['#3f8f36', '#5cab3a', '#83c64a'], h: ['#3b8f92', '#2f7d49'], t: ['#256b34', '#3a8a3c', '#62ad48'], f: ['#ffd23e', '#ff7a59', '#fff'], p: 0 },
  fall: { g: ['#a8752c', '#c99136', '#e3b04b'], h: ['#8a6a72', '#a35a34'], t: ['#a33c1e', '#d9622b', '#f29a3e'], f: ['#d9622b', '#a33c1e', '#f6d36b'], p: '#e8742e' },
  winter: { g: ['#b9d3e3', '#d7e7f1', '#f4fafd'], h: ['#7f9fc0', '#9fbdd4'], t: ['#8fb0c4', '#c9deea', '#ffffff'], f: ['#9fc0d6', '#fff', '#b9d3e3'], p: '#ffffff' }
};
const rnd = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const R = (x, y, w, h, c) => { b.fillStyle = c; b.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const oval = (x, y, rx, ry, c) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2)); R(x - w, y + j, w * 2, 1, c); } };
const blob = (x, y, r, c) => oval(Math.round(x), Math.round(y), Math.round(r), Math.max(1, Math.round(r)), c);
function tree(x, y, s, t) {
  oval(x, y, Math.round(s * 1.1), 2, '#00000030'); R(x - 2, y - s, 5, s + 1, '#4a2811'); R(x - 1, y - s, 2, s, '#8a5327');
  [[0, -1.9, 1.08], [-.8, -1.4, .83], [.8, -1.4, .83]].forEach(([i, j, k]) => blob(x + i * s, y + j * s, k * s, '#00000055'));
  [[0, -1.9, 1], [-.8, -1.4, .75], [.8, -1.4, .75]].forEach(([i, j, k]) => blob(x + i * s, y + j * s, k * s, t[0]));
  [[-.1, -2.1, .75], [-.9, -1.6, .5], [.7, -1.6, .5]].forEach(([i, j, k]) => blob(x + i * s, y + j * s, k * s, t[1]));
  [[-.35, -2.4, .35], [-1, -1.8, .22], [.55, -1.8, .2]].forEach(([i, j, k]) => blob(x + i * s, y + j * s, k * s, t[2]));
}
function house(x, y, snow) {
  oval(x + 21, y + 1, 25, 2, '#00000030');
  R(x, y - 20, 42, 20, '#c98a4b'); for (let i = 0; i < 5; i++) R(x, y - 17 + i * 4, 42, 1, '#a5672f');
  R(x, y - 20, 2, 20, '#5b2b10'); R(x + 40, y - 20, 2, 20, '#5b2b10'); R(x, y - 2, 42, 2, '#8b8378');
  R(x + 31, y - 44, 6, 14, '#8b8378'); R(x + 31, y - 41, 6, 1, '#6a635a'); R(x + 30, y - 45, 8, 2, '#6a635a');
  for (let i = 0; i < 16; i++) { R(x - 5 + i, y - 20 - i, 52 - i * 2, 1, '#5b1a14'); R(x - 4 + i, y - 20 - i, 50 - i * 2, 1, snow && i > 5 ? '#fff' : i % 4 === 3 ? '#8f2d23' : '#c4473a'); }
  R(x + 16, y - 15, 11, 15, '#5b2b10'); R(x + 18, y - 13, 7, 13, '#8a4a1f'); R(x + 23, y - 7, 1, 1, '#ffd84a');
  [5, 30].forEach(i => { R(x + i - 1, y - 15, 10, 10, '#5b2b10'); R(x + i + 1, y - 13, 6, 6, '#9fdcee'); R(x + i + 1, y - 13, 3, 2, '#dff6fb'); R(x + i, y - 5, 8, 2, '#8a5327'); R(x + i + 1, y - 6, 2, 1, '#f27fae'); R(x + i + 5, y - 6, 2, 1, '#ffd23e'); });
  R(x + 14, y, 15, 2, '#a9a091');
}
function barn(x, y, snow) {
  oval(x + 26, y + 1, 38, 2, '#00000030');
  // silo
  R(x + 51, y - 34, 13, 34, '#8b929b'); R(x + 53, y - 34, 3, 34, '#c3c9cf'); for (let i = 0; i < 5; i++) R(x + 51, y - 30 + i * 7, 13, 1, '#6d747d');
  for (let i = 0; i < 6; i++) R(x + 51 + i, y - 35 - i, 13 - i * 2, 1, snow ? '#fff' : '#b5483c');
  // badan & atap gambrel
  R(x, y - 24, 48, 24, '#a8322a'); for (let i = 3; i < 48; i += 5) R(x + i, y - 24, 1, 24, '#8a251f'); R(x, y - 24, 1, 24, '#f1e2cf'); R(x + 47, y - 24, 1, 24, '#f1e2cf');
  for (let i = 0; i < 18; i++) { const k = i < 9 ? i : 9 + (i - 9) * 2, w = 48 - k * 1.75; R(x + 24 - w / 2, y - 24 - i, w, 1, '#a8322a'); R(x + 24 - w / 2 - 3, y - 24 - i, 4, 1, snow ? '#fff' : '#4a3a44'); R(x + 23 + w / 2, y - 24 - i, 4, 1, snow ? '#fff' : '#4a3a44'); }
  R(x + 12, y - 43, 24, 3, snow ? '#fff' : '#4a3a44');
  R(x + 19, y - 36, 10, 9, '#f1e2cf'); R(x + 20, y - 35, 8, 7, '#3a1a14'); R(x + 20, y - 30, 8, 2, '#e3b04b');
  R(x + 11, y - 19, 26, 19, '#f1e2cf'); R(x + 13, y - 17, 10, 17, '#8a251f'); R(x + 25, y - 17, 10, 17, '#8a251f');
  for (let i = 0; i < 10; i++) { const j = Math.round(i * 1.6); [13, 25].forEach(k => { R(x + k + i, y - 17 + j, 1, 2, '#f1e2cf'); R(x + k + 9 - i, y - 17 + j, 1, 2, '#f1e2cf'); }); }
}
function hay(x, y) { R(x, y - 7, 11, 7, '#8a5a1a'); R(x + 1, y - 6, 9, 5, '#f0c24a'); R(x + 1, y - 4, 9, 1, '#d99a26'); R(x + 3, y - 7, 1, 7, '#a33c1e'); R(x + 7, y - 7, 1, 7, '#a33c1e'); }

function paint() {
  const n = isDark(), q = Q[sea], r = rnd(31), snow = sea === 'winter';
  W = cv.width = base.width = Math.ceil(cv.clientWidth / P); H = cv.height = base.height = Math.ceil(cv.clientHeight / P);
  wide = W > 200; mid = W > 130;
  hz = Math.round(H * (mini ? .46 : wide ? .29 : .32)); by = hz + 34; hx = Math.round(wide ? W * .77 : W - 47);
  // langit
  R(0, 0, W, H, n ? '#13294a' : '#2f8fbd'); const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < hz + 8; y++) for (let x = 0; x < W; x++) if (B[(y % 4) * 4 + x % 4] / 16 < y / hz) R(x, y, 1, 1, n ? '#24456b' : '#6cc1de');
  if (n) { for (let i = 0; i < 60; i++) R(r() * W, r() * hz * .8, 1, 1, '#fff6d8'); blob(W * .42, hz * .3, 7, '#fff3cf'); blob(W * .42 + 3, hz * .3 - 2, 6, '#1a3556'); }
  [[.2, .52, 7], [.54, .34, 9], [.9, .78, 5]].forEach(([i, j, s]) => { const x = i * W, y = j * hz + 4;
    [['#00000018', 1], [n ? '#33567d' : '#fff', 0]].forEach(([c, d]) => [[0, 0, 1], [-1.2, .35, .7], [1.2, .3, .75]].forEach(([a, e, k]) => blob(x + a * s, y + e * s + d, s * k, c))); });
  // bukit, rumput, bunga liar
  q.h.forEach((c, i) => { for (let x = 0; x < W; x++) { const y = hz - 9 + i * 6 + Math.sin(x * (.03 + i * .012) + i * 2) * 5; R(x, y, 1, H - y, c); } });
  R(0, hz + 4, W, H, q.g[1]);
  for (let i = 0; i < W * H / 20; i++) { const x = r() * W, y = hz + 5 + r() * (H - hz), d = r() < .5; R(x, y, 1, 2, q.g[d ? 0 : 2]); R(x + 2, y, 1, 2, q.g[d ? 0 : 2]); R(x + 1, y + 1, 1, 1, q.g[d ? 0 : 2]); }
  for (let i = 0; i < W * H / 420; i++) { const x = r() * W, y = hz + 12 + r() * (H - hz - 14), c = q.f[i % 3]; R(x, y, 3, 1, c); R(x + 1, y - 1, 1, 3, c); R(x + 1, y, 1, 1, '#d99a26'); }
  // pagar
  for (let x = -4; x < W; x += 12) { R(x + 2, hz, 3, 10, '#4a2811'); R(x + 3, hz + 1, 1, 8, '#b87436'); R(x + 2, hz - 1, 3, 1, snow ? '#fff' : '#d9a05b'); }
  [hz + 2, hz + 6].forEach(y => { R(0, y, W, 2, '#8a5327'); R(0, y, W, 1, snow ? '#fff' : '#c98a4b'); });
  if (mini) { tree(Math.round(W * .06), hz + 21, 10, q.t); if (wide) { tree(Math.round(W * .36), hz + 13, 7, q.t); tree(Math.round(W * .74), hz + 12, 6, q.t); } tree(Math.round(W * .95), hz + 24, 11, q.t); place(); show(); return; }
  // jalan setapak dari pintu rumah
  for (let y = by; y < H; y++) { const o = Math.round(Math.sin(y * .1) * 3); R(hx + 15 + o, y, 13, 1, snow ? '#b7a48a' : '#c18f52'); R(hx + 16 + o, y, 11, 1, snow ? '#d3c5ae' : '#dcae6e'); if (r() < .3) R(hx + 17 + o + r() * 8, y, 2, 1, snow ? '#b7a48a' : '#c18f52'); }
  // kolam di sisi kiri kotak dialog
  if (wide) { const px = Math.round(W * .055), py = Math.round(H * .8); oval(px, py, 27, 15, snow ? '#9fb6c6' : '#8a6a3a'); oval(px, py, 25, 13, snow ? '#a9d6ea' : '#2b7fb0'); oval(px, py + 1, 21, 10, snow ? '#c9e9f5' : '#3f9fcf');
    [[-9, -3, 7], [3, 2, 9], [-13, 5, 6]].forEach(([i, j, w]) => R(px + i, py + j, w, 1, '#d6f3fb')); if (!snow) { oval(px + 10, py - 4, 4, 2, '#3f9a3a'); R(px + 9, py - 6, 3, 2, '#ff9ec4'); }
    [[-20, 9], [17, 9]].forEach(([i, j]) => { [0, 2, 4].forEach(k => R(px + i + k, py + j - 9 + k, 1, 9 - k, '#2f7d33')); R(px + i, py + j - 11, 1, 3, '#7a4520'); }); }
  // pohon & bangunan
  if (wide) { tree(Math.round(W * .465), hz + 20, 9, q.t); tree(Math.round(W * .73), hz + 17, 8, q.t); barn(Math.round(W * .5), by, snow); hay(Math.round(W * .5) - 9, by + 5); hay(Math.round(W * .5) - 14, by + 11); tree(Math.round(W * .97), by + 8, 13, q.t); tree(Math.round(W * .02), hz + 32, 12, q.t); tree(Math.round(W * .945), Math.round(H * .86), 12, q.t); }
  else tree(7, hz + 14, 7, q.t);
  house(hx, by, snow);
  // kebun: empat baris, empat jenis tanaman
  const cx = Math.round(W * (wide ? .08 : .03)), cw = wide ? Math.round(W * .345 / 12) * 12 + 2 : Math.floor((mid ? W * .44 : hx - 6 - cx) / 12) * 12 + 2, cy = hz + 16, plants = CROPS[sea].slice(mid ? 0 : 1);
  fieldR = cx + cw + 4; fieldB = cy + plants.length * 13;
  R(cx - 2, cy - 1, cw + 4, plants.length * 13 + 1, snow ? '#8a7468' : '#5e3216');
  plants.forEach((c, k) => { const y = cy + k * 13; R(cx, y + 2, cw, 9, snow ? '#a08877' : '#7f4a22'); R(cx, y + 2, cw, 1, snow ? '#fff' : '#a5672f'); R(cx, y + 6, cw, 1, snow ? '#8a7468' : '#6a3a19');
    for (let x = cx + 2; x + 10 <= cx + cw; x += 12) { oval(x + 5, y + 9, 5, 1, '#00000040'); if (wide && k === 2 && Math.abs(x - cx - cw / 2) < 6) b.drawImage(SCARE, x, y - 3); else b.drawImage(c, x, y + 11 - c.height); } });
  place(); show();
}

/* ---------- Hewan: berjalan, berhenti, dan bisa dielus (klik) ---------- */
function place() {
  const lo = mini ? hz + 19 : mid ? by + 13 : fieldB + 12, hi = mini ? H - 3 : Math.max(lo + 4, Math.round(dlg.offsetTop / P) - 6), key = [W, H, hi].join();
  if (herd.key === key) return;
  const kinds = wide ? ['cow', 'sheep', 'hen', 'brown', 'sheep', 'henb', 'sheep', 'hen'] : mid ? ['cow', 'sheep', 'hen', 'henb'] : ['cow', 'sheep', 'hen'];
  const x0 = mini ? 4 : mid ? fieldR + 2 : 2, x1 = W - 26;
  herd = kinds.map((k, i) => ({ k, x: x0 + (x1 - x0) * ((i + .4) / kinds.length), y: lo + (hi - lo) * [.55, .1, .95, .25, .9, .4, .6, .15][i], d: i % 2 ? 1 : -1, go: 0, wait: 8 + i * 5, x0, x1, lo, hi }));
  herd.key = key;
}
function step() {
  herd.forEach(a => {
    if (a.wait > 0) { if (--a.wait <= 0) { a.go = 12 + Math.random() * 26; a.d = a.x < a.x0 + 6 ? 1 : a.x > a.x1 - 6 ? -1 : Math.random() < .5 ? 1 : -1; a.s = (Math.random() - .5) * .5; } return; }
    const v = a.k.startsWith('hen') ? .9 : .5; a.x = Math.min(a.x1, Math.max(a.x0, a.x + a.d * v)); a.y = Math.min(a.hi, Math.max(a.lo, a.y + a.s));
    if (--a.go <= 0) a.wait = 14 + Math.random() * 40;
  });
  hearts = hearts.filter(h => ++h.t < 14);
}
const img = a => KIND[a.k][a.wait > 0 ? 0 : tick >> 1 & 1];
function show() {
  g.drawImage(base, 0, 0);
  [...herd].sort((p, q) => p.y - q.y).forEach(a => { const s = img(a), x = Math.round(a.x), y = Math.round(a.y) - s.height, peck = a.k.startsWith('hen') && a.wait > 0 && a.wait % 16 < 3 ? 1 : 0;
    g.fillStyle = '#00000033'; g.fillRect(x + 2, y + s.height - 2, s.width - 5, 2);
    g.save(); if (a.d < 0) { g.translate(x + s.width, y + peck); g.scale(-1, 1); g.drawImage(s, 0, 0); } else g.drawImage(s, x, y + peck); g.restore(); });
  // asap cerobong
  if (!mini) for (let i = 0; i < 4; i++) { const t = (tick * .35 + i * 6) % 24; g.fillStyle = `rgba(255,255,255,${.55 - t * .022})`; g.fillRect(Math.round(hx + 32 + Math.sin(t * .4 + i) * 2 + t * .2), Math.round(by - 48 - t), t > 10 ? 4 : 3, t > 10 ? 3 : 2); }
  if (isDark()) { g.fillStyle = 'rgba(12,22,58,.42)'; g.fillRect(0, 0, W, H); if (!mini) [5, 30].forEach(i => { g.fillStyle = 'rgba(255,216,74,.22)'; g.fillRect(hx + i - 3, by - 17, 14, 14); g.fillStyle = '#ffd84a'; g.fillRect(hx + i + 1, by - 13, 6, 6); });
    if (sea !== 'winter') { const r = rnd(5); g.fillStyle = '#f6ff8a'; for (let i = 0; i < W / 9; i++) { const x = r() * W, y = hz + 8 + r() * (H - hz - 8), f = r() * 40; if ((tick + f) % 40 < 18) g.fillRect(Math.round(x + Math.sin(tick * .06 + f) * 5), Math.round(y + Math.cos(tick * .05 + f) * 3), 1, 1); } } }
  const c = Q[sea].p; if (c) { const r = rnd(9); g.fillStyle = c; for (let i = 0; i < W / 6; i++) { const x = r() * W, y = r() * H, v = .6 + r(); g.fillRect(Math.round((x + tick * v * .6) % W), Math.round((y + tick * v) % H), sea === 'winter' ? 1 : 2, 1); } }
  hearts.forEach(h => g.drawImage(HEART, Math.round(h.x), Math.round(h.y - h.t * .8)));
}
const hit = e => { const o = cv.getBoundingClientRect(), x = (e.clientX - o.left) / P, y = (e.clientY - o.top) / P; if (e.target.closest('nav a,button,.dlg,.sea')) return; return herd.find(a => { const s = img(a); return x > a.x - 3 && x < a.x + s.width + 3 && y < a.y + 3 && y > a.y - s.height - 3; }); };
head.addEventListener('click', e => { const a = hit(e); if (!a) return; a.go = 0; a.wait = 22; const s = img(a); hearts.push({ x: a.x + s.width / 2 - 4, y: a.y - s.height - 7, t: 0 }); show(); });
head.addEventListener('pointermove', e => { head.style.cursor = hit(e) ? 'pointer' : ''; });

/* ---------- Papan musim & jam ---------- */
const btn = [...document.querySelectorAll('.sea button')];
const set = v => { sea = Q[v] ? v : 'spring'; document.documentElement.dataset.s = sea; btn.forEach(x => x.setAttribute('aria-pressed', x.dataset.v === sea)); paint(); try { localStorage.setItem('ladang-season', sea); } catch (e) {} };
btn.forEach(x => x.addEventListener('click', () => set(x.dataset.v)));
const clock = () => { const d = new Date(); document.getElementById('dy').textContent = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); document.getElementById('tm').textContent = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(); };
if (btn.length) { clock(); setInterval(clock, 15000); }
set(sea); onTheme(paint);
const ro = new ResizeObserver(paint); ro.observe(cv);
setInterval(() => { if (document.hidden || scrollY > innerHeight) return; if (still) { if (hearts.length) { hearts = hearts.filter(h => ++h.t < 14); show(); } return; } tick++; step(); show(); }, 150);

/* ---------- Latar tiap bagian (atribut data-bg: grass, soil, wood, rock) ---------- */
const PX = 4;
const seeded = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const tile = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  draw((a, b, i, j, f) => { x.fillStyle = f; x.fillRect(Math.round(a), Math.round(b), i, j); }, x); return { u: `url(${c.toDataURL()})`, w: w * PX, h: h * PX }; };
// lapis: [ubin, posisi, pengulangan], yang pertama paling atas
const lay = (el, list) => { const s = el.style; s.backgroundImage = list.map(l => l[0].u).join(); s.backgroundSize = list.map(l => `${l[0].w}px ${l[0].h}px`).join(); s.backgroundPosition = list.map(l => l[1]).join(); s.backgroundRepeat = list.map(l => l[2]).join(); s.imageRendering = 'pixelated'; };
const D1 = 'rgba(40,20,0,.09)', D2 = 'rgba(40,20,0,.2)', L1 = 'rgba(255,255,255,.28)';
const bgOf = e => getComputedStyle(e).backgroundColor;
const GRASS = { spring: '#6fb846', summer: '#5cab3a', fall: '#c99136', winter: '#d7e7f1' }, NIGHT = { spring: '#467c43', summer: '#3a743c', fall: '#7a633a', winter: '#8290a5' };
const BLOOM = { spring: ['#f3a3bf', '#ffffff'], summer: ['#f5c02e', '#ff8a66'], fall: ['#d9622b', '#b5451f'], winter: ['#ffffff', '#b4cfe0'] };
// tepi rumput bergerigi yang menjuntai ke bagian di bawahnya
const blades = (c, seed) => tile(120, 8, R => { const r = seeded(seed); R(0, 0, 120, 2, c); for (let x = 0; x < 120; x += 2) R(x, 0, 2, 2 + Math.floor(r() * 5), c); });

function paintBg() {
  const n = isDark(), s = root.dataset.s || 'spring', each = (k, fn) => document.querySelectorAll(`[data-bg=${k}]`).forEach(fn);
  const grass = (n ? NIGHT : GRASS)[s], lite = n ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.45)', dim = n ? 'rgba(0,0,0,.2)' : D1;

  // Projects: rumput tenang, sedikit bunga (daun gugur / kilau salju), pagar di ujung bawah
  const lawn = tile(112, 96, R => { const r = seeded(12);
    for (let i = 0; i < 30; i++) { const x = 2 + r() * 104, y = 2 + r() * 88, c = i % 3 ? dim : lite; R(x, y, 1, 2, c); R(x + 1, y + 1, 1, 2, c); R(x + 2, y + 1, 1, 1, c); R(x + 3, y, 1, 2, c); }
    for (let i = 0; i < 7; i++) { const x = 4 + r() * 100, y = 4 + r() * 86, c = BLOOM[s][i % 2] + (n ? '80' : 'dd'); if (s === 'fall') { R(x, y, 3, 1, c); R(x + 1, y + 1, 3, 1, c); } else { R(x, y, 3, 1, c); R(x + 1, y - 1, 1, 1, c); R(x + 1, y + 1, 1, 1, c); } } });
  const fence = tile(16, 13, R => { const a = n ? '#2a170b' : '#5b2b10', b = n ? '#5b371b' : '#b87436', c = n ? '#7a4d28' : '#d9a05b';
    [4, 8].forEach(y => { R(0, y, 16, 2, b); R(0, y, 16, 1, c); R(0, y + 2, 16, 1, D2); }); R(6, 1, 4, 12, a); R(7, 2, 2, 11, b); R(7, 2, 1, 11, c); if (s === 'winter') { R(6, 0, 4, 1, '#fff'); R(0, 3, 6, 1, '#ffffffaa'); R(10, 3, 6, 1, '#ffffffaa'); } });
  each('grass', e => lay(e, [[blades(grass, 5), '0 0', 'repeat-x'], [fence, '50% 100%', 'repeat-x'], [lawn, '0 0', 'repeat']]));

  // Blog: tanah bergalur dengan kerikil, sebaris tanaman musim ini di bawah
  const soil = tile(96, 48, R => { const r = seeded(44); for (let y = 0; y < 48; y += 12) { R(0, y, 96, 1, 'rgba(255,220,170,.1)'); R(0, y + 9, 96, 2, 'rgba(0,0,0,.13)'); }
    for (let i = 0; i < 16; i++) R(r() * 93, r() * 47, 1 + (i % 2), 1, i % 3 ? 'rgba(0,0,0,.16)' : 'rgba(255,220,170,.2)'); });
  const rowOf = CROPS[s], crops = tile(rowOf.length * 18, 17, (R, x) => { R(0, 14, rowOf.length * 18, 3, 'rgba(0,0,0,.2)'); rowOf.forEach((c, i) => { R(i * 18 + 3, 14, 12, 1, 'rgba(0,0,0,.25)'); x.drawImage(c, i * 18 + 3, 15 - c.height); }); if (n) { x.globalCompositeOperation = 'source-atop'; R(0, 0, rowOf.length * 18, 17, 'rgba(12,22,58,.42)'); } });
  each('soil', e => lay(e, [[blades(e.previousElementSibling ? bgOf(document.body) : grass, 21), '0 0', 'repeat-x'], [crops, '50% 100%', 'repeat-x'], [soil, '0 0', 'repeat']]));

  // About: dinding papan di dalam rumah, balok kayu di atas dan lis di bawah
  const wall = tile(72, 80, R => { const r = seeded(8); [0, 24, 48].forEach((x, k) => { R(x, 0, 1, 80, n ? 'rgba(0,0,0,.35)' : D2); R(x + 1, 0, 1, 80, n ? 'rgba(255,255,255,.04)' : L1); if (k === 1) R(x + 1, 0, 23, 80, 'rgba(90,40,0,.045)');
    const y = [18, 58, 34][k]; R(x + 1, y, 23, 1, n ? 'rgba(0,0,0,.3)' : D1); [[4, -3], [19, -3], [4, 3], [19, 3]].forEach(([a, b]) => R(x + a, y + b, 1, 1, D2));
    for (let i = 0; i < 4; i++) R(x + 5 + r() * 12, r() * 70, 1, 5 + Math.round(r() * 7), D1); }); });
  const beam = tile(48, 7, R => { R(0, 0, 48, 7, n ? '#1f0f07' : '#5b2b10'); R(0, 1, 48, 4, n ? '#5b371b' : '#b87436'); R(0, 1, 48, 1, n ? '#7a4d28' : '#d9a05b'); R(23, 1, 1, 4, n ? '#1f0f07' : '#7a4520'); [3, 43].forEach(x => R(x, 3, 1, 1, n ? '#1f0f07' : '#5b2b10')); });
  each('wood', e => lay(e, [[beam, '0 0', 'repeat-x'], [beam, '0 100%', 'repeat-x'], [wall, '50% 0', 'repeat']]));

  // Footer: bawah tanah, batu samar dan beberapa permata di dasar
  const rock = tile(104, 56, R => { const r = seeded(63); for (let i = 0; i < 11; i++) { const x = r() * 94, y = 8 + r() * 42, w = 4 + Math.round(r() * 4); R(x + 1, y, w - 2, 1, 'rgba(255,220,170,.07)'); R(x, y + 1, w, 2, 'rgba(255,220,170,.045)'); R(x + 1, y + 3, w - 2, 1, 'rgba(0,0,0,.16)'); }
    for (let i = 0; i < 14; i++) R(r() * 102, r() * 54, 1, 1, 'rgba(0,0,0,.28)'); });
  const gems = tile(150, 15, R => { const o = n ? '#0d0603' : '#2e1305';
    [[10, 5, '#a873dc', '#dcc0ff'], [47, 8, '#49a8e0', '#c4efff'], [84, 4, '#e2453c', '#ffb0a6'], [121, 7, '#4fc27a', '#c8f7d4']].forEach(([x, y, c, h]) => { R(x - 4, y + 2, 13, 5, 'rgba(255,220,170,.12)'); R(x - 2, y + 1, 9, 7, 'rgba(255,220,170,.12)'); R(x, y - 1, 5, 7, o); R(x - 1, y, 7, 4, o); R(x + 1, y, 3, 5, c); R(x, y + 1, 5, 2, c); R(x + 1, y + 1, 1, 1, h); R(x + 2, y, 1, 1, h); }); });
  each('rock', e => lay(e, [[blades(grass, 77), '0 0', 'repeat-x'], [gems, '50% calc(100% - 12px)', 'repeat-x'], [rock, '0 0', 'repeat']]));
}
paintBg(); onTheme(paintBg);
const seasonObs = new MutationObserver(paintBg); seasonObs.observe(root, { attributes: true, attributeFilter: ['data-s'] });
})();
