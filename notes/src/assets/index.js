// Images exported from Figma are named by the first 8 characters of their image hash
// (e.g. img/423a15ea.png = Notebook clay mascot). Icons are the Icon/Line/* SVGs.
const images = import.meta.glob('./img/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' });
const icons = import.meta.glob('./icons/*.svg', { eager: true, query: '?raw', import: 'default' });

const byName = (mod) => Object.fromEntries(Object.entries(mod).map(([p, v]) => [p.split('/').pop().replace(/\.[^.]+$/, ''), v]));
const IMG = byName(images);
const ICON = byName(icons);

export const img = (hash) => IMG[hash] || null;
export const icon = (name) => ICON[name.replace(/\s+/g, '-').toLowerCase()] || null;

// Named shortcuts for images used on many screens
export const IMAGES = {
  portrait: 'db733e28',
  bell: '3041d29b',
  mascot: '423a15ea',
  clayNotebook: '96288f4c',
  clayCamera: 'f90db001',
  clayNewNote: '3e82bd6a',
  clayWorkspace: '8e35418b',
  categorySprite: 'ad79605a',
  doodle: 'de1ebb07',
  scanClay: 'e0feb62b',
  askAIClay: '67a23dab',
  imageClay: 'eb0596f8',
  drawClay: 'd6e7d318',
  signCheck: 'd379c05d',
  signWarning: 'de3e561e',
  signCross: '555e8308',
  character: '5407584e', // clay mascot used on status screens
  italianVerbs: '2df06894', // scan: Reading list page (key name kept)
  italianPage: '07c1e245',
  orderSheet: '88338e6c', // scan: order sheet (num.png)
  expensesReceipt: '580b49f3', // scan: expenses receipt
  categorySpriteColour: 'd67be2b3',
  home: '8970dbc2', docClay: '0a7a44d3', pencil: 'c4fec619', tableClay: 'e86d0cb9', brush: '410f41fa', eraser: '6d5d475f',
  magnifier: '6e177520', globe: '8545a3be', privacy: '687b5710', workingNote: 'b8827580', readingList: '74d6a84d', riskThumb: '35dfb60d',
  avatarSam: '25a3fc68', avatarLee: '96f453ab', avatarMia: 'b6e1b572',

};

// Clay category sprite (3 × 2 grid, 144 × 96 at 48 px icons): offset of each cell
export const CATEGORY_SPRITE = {
  'Work notes': [-1.7, -2.5],
  Contracts: [-48.6, -2.5],
  Reminders: [-93.5, -3.1],
  Calendars: [-1.7, -45.2],
  'Shopping lists': [-46.6, -45.2],
  Receipts: [-95.2, -46],
};

export const TEMPLATES = [
  { key: 'todo', label: 'To-do', hash: '09147f82' }, { key: 'cake', label: 'Cake', hash: 'b23c63a9' }, { key: 'shortcake', label: 'Shortcake', hash: '3376390c' },
  { key: 'bear', label: 'Bear', hash: '4ef6a350' }, { key: 'cats', label: 'Cats', hash: '87f5fb55' }, { key: 'lemon', label: 'Lemon', hash: 'cbcdbbb1' }, { key: 'apple', label: 'Apple', hash: '18c4abed' },
];
export const PAPERS = [{ key: 'ruled', label: 'Ruled', hash: 'd206c2f0' }, { key: 'diary', label: 'Diary', hash: '273f4387' }, { key: 'cats', label: 'Cats', hash: 'aa9c54c1' }];
export const LETTERS = { A: '95cc084b', B: '14580d70', C: 'f268bc7b', D: 'e126b056', E: 'd67d3079', F: '9e693962', G: '6e570b6a', H: 'c1b03212', I: 'babea048', J: '67e4f788', K: '629a69ba', L: '32d7e460', M: 'd99f5d30', N: '897d964d', O: '4d517129', P: '7d050f59', Q: '0c24281e', R: 'bbdd938c', S: '14a42802', T: 'c8ef9c0e', U: 'cbf395f2', V: '2d4128ef', W: '42a753fd', X: 'fde5663d', Y: 'c3fdd135', Z: 'b2c7ba23' };
export const SWATCHES = ['#fff3b0', '#fde2d3', '#ddf3e4', '#dcebfa', '#ede3fa', '#f2f2f2'];
