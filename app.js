/* WordUp — phone-first daily 5-minute trainer over the C1–C2 base in data/. Vanilla JS, hash routes. */
'use strict';

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е');
const pad = n => String(n).padStart(2, '0');
const dayStr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dayStr(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return dayStr(new Date(y, m - 1, d + n)); };
const hash = s => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h; };
const shuffle = (a, seed) => { a = a.slice(); let s = seed ?? Math.floor(Math.random() * 2 ** 31); const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; return n + ' ' + (m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many); };

/* ---------- 8×8 pixel icons ---------- */
const ICONS = {
  up: ['...##...', '..####..', '.######.', '########', '...##...', '...##...', '...##...', '...##...'],
  chat: ['########', '#......#', '#.#.#..#', '#......#', '########', '.##.....', '##......', '#.......'],
  pen: ['......##', '.....###', '....###.', '...###..', '..###...', '.###....', '###.....', '##......'],
  mic: ['..####..', '..#..#..', '..#..#..', '..####..', '#.####.#', '#......#', '.######.', '...##...'],
  book: ['###..###', '#..##..#', '#..##..#', '#..##..#', '#..##..#', '#..##..#', '########', '...##...'],
  card: ['.######.', '########', '##....##', '##.##.##', '##....##', '########', '.######.', '........'],
  bolt: ['....###.', '...###..', '..###...', '.######.', '...###..', '..###...', '.##.....', '#.......'],
  flame: ['...#....', '...##...', '..###...', '..####.#', '.#######', '.##.####', '.#...##.', '..####..'],
  cal: ['#.#..#.#', '########', '#......#', '#.##.#.#', '#......#', '#.#.##.#', '#......#', '########'],
  grid: ['###.###.', '###.###.', '###.###.', '........', '###.###.', '###.###.', '###.###.', '........'],
  spark: ['...#....', '...#....', '..###...', '#######.', '..###...', '...#....', '...#....', '........'],
  plus: ['........', '...##...', '...##...', '.######.', '.######.', '...##...', '...##...', '........'],
  check: ['........', '.......#', '......##', '#....##.', '##..##..', '.####...', '..##....', '........'],
  film: ['########', '#.#..#.#', '########', '#......#', '#......#', '########', '#.#..#.#', '########'],
  warn: ['...##...', '..#..#..', '..#..#..', '.#.##.#.', '.#.##.#.', '#......#', '#..##..#', '########'],
  search: ['.####...', '#....#..', '#....#..', '#....#..', '.####...', '.....##.', '......##', '........'],
  trash: ['..####..', '########', '.#....#.', '.#.##.#.', '.#.##.#.', '.#.##.#.', '.######.', '........'],
  play: ['##......', '####....', '######..', '########', '######..', '####....', '##......', '........'],
  sun: ['...#....', '.#.#.#..', '..###...', '#######.', '..###...', '.#.#.#..', '...#....', '........'],
  moon: ['..###...', '.##.....', '##......', '##......', '##......', '.##...#.', '..#####.', '........'],
  auto: ['..####..', '.##..#..', '###...#.', '###...#.', '###...#.', '###...#.', '.##..#..', '..####..']
};
const ICON_CACHE = {};
const px = (name, size = 16, color = 'currentColor') => {
  if (!ICON_CACHE[name]) { let r = ''; ICONS[name].forEach((row, y) => { let x = 0; while (x < 8) { if (row[x] === '#') { let w = 1; while (row[x + w] === '#') w++; r += `M${x} ${y}h${w}v1h-${w}z`; x += w; } else x++; } }); ICON_CACHE[name] = r; }
  return `<svg class="px" viewBox="0 0 8 8" width="${size}" height="${size}" fill="${color}" aria-hidden="true"><path d="${ICON_CACHE[name]}"/></svg>`;
};

/* ---------- pictures: small «stickers» that make the site feel alive ---------- */
const PICS = [{"src": "img/cat-nihao.webp", "alt": "Три котика и надпись «nihao»", "w": 401, "h": 560}, {"src": "img/cat-bike.webp", "alt": "Кот едет на старинном велосипеде, надпись «Destination unknown»", "w": 438, "h": 560}, {"src": "img/cat-table.webp", "alt": "Кот за столом с рождественским пудингом и кексами", "w": 413, "h": 560}, {"src": "img/kitten-lion.webp", "alt": "Котёнок смотрит в зеркало и видит льва, надпись «lie to yourself»", "w": 447, "h": 447}, {"src": "img/listen-learn.webp", "alt": "Знаки «не говорить» и «тише», надпись «I am talking, listen and learn»", "w": 558, "h": 560}, {"src": "img/ballin.webp", "alt": "Обезьянка в тёмных очках, надпись «to be ballin, you gotta b-all-in»", "w": 236, "h": 295}, {"src": "img/lock-in.webp", "alt": "Две обезьяны в деловых костюмах, надпись «lock in»", "w": 560, "h": 530}, {"src": "img/use-it.webp", "alt": "Мужчина держит мозг, надпись «Use it»", "w": 225, "h": 225}, {"src": "img/bear.webp", "alt": "Медведь смотрит в камеру, надпись «If you feel sad I can eat you»", "w": 460, "h": 515}, {"src": "img/use-ai.webp", "alt": "Мужчина отказывается от мозга, надпись «No thanks I use ai»", "w": 560, "h": 560}, {"src": "img/wizard.webp", "alt": "Волшебник идёт по лесной тропе, надпись «No, I will not be on time»", "w": 560, "h": 560}, {"src": "img/hater.webp", "alt": "Афганская борзая с развевающейся шерстью, надпись «I’m a hater.»", "w": 560, "h": 469}, {"src": "img/lowkey-forgot.webp", "alt": "Задумчивая обезьяна, надпись «When they ask how my day was but I lowkey forgot»", "w": 535, "h": 560}, {"src": "img/just-a-girl.webp", "alt": "Корги в очках у компьютера, надпись «dear professor have we considered I am just a girl»", "w": 560, "h": 448}, {"src": "img/listen-to-him.webp", "alt": "Белая собака на траве и стрелка, надпись «Listen to him»", "w": 560, "h": 359}, {"src": "img/goated.webp", "alt": "Кот и стрелка, надпись «Is he goated?»", "w": 516, "h": 388}, {"src": "img/less-i-know.webp", "alt": "Два кота на камне у моря, надпись «the less I know, the better»", "w": 560, "h": 420}, {"src": "img/moon-kittens.webp", "alt": "Три серых котёнка под луной", "w": 560, "h": 560}, {"src": "img/brrr.webp", "alt": "Белка в снегу, надпись «Brrrrrr…»", "w": 526, "h": 411}, {"src": "img/hedgehog.webp", "alt": "Ёж на клавиатуре, надпись «I have no idea what I’m doing»", "w": 407, "h": 401}, {"src": "img/chipmunk.webp", "alt": "Бурундук в колпаке с будильником", "w": 560, "h": 560}, {"src": "img/doge.webp", "alt": "Доге с крыльями и сердцем, надпись «Much generous, so kind, very heart»", "w": 204, "h": 204}, {"src": "img/thank-you.webp", "alt": "Попугай, надпись «Thank you!»", "w": 236, "h": 289}, {"src": "img/later-nerds.webp", "alt": "Улитка на скейтборде, надпись «Later Nerds»", "w": 560, "h": 511}, {"src": "img/nothing-like-yall.webp", "alt": "Улитка прыгает над другими улитками, надпись «im nothing like yall»", "w": 560, "h": 501}, {"src": "img/pepsi-dog.webp", "alt": "Щенок пьёт газировку через трубочку", "w": 360, "h": 360}, {"src": "img/party-dog.webp", "alt": "Бульдог в праздничном колпаке", "w": 315, "h": 560}, {"src": "img/dog-turtle.webp", "alt": "Пёс с черепахой на голове", "w": 418, "h": 560}, {"src": "img/seal-smile.webp", "alt": "Улыбающийся тюлень", "w": 560, "h": 344}, {"src": "img/everybunny.webp", "alt": "Кролик в траве, надпись «Good morning everybunny!»", "w": 560, "h": 419}, {"src": "img/stressin.webp", "alt": "Оленёнок с бабочкой, надпись «don’t be stressin’, life’s a blessin’»", "w": 560, "h": 557}, {"src": "img/girl-whatever.webp", "alt": "Кот медитирует у озера, надпись «Girl, whatever»", "w": 560, "h": 560}, {"src": "img/dont-worry.webp", "alt": "Два щенка в корзинке, надпись «Don’t worry»", "w": 300, "h": 300}, {"src": "img/squirrel-spoon.webp", "alt": "Белку кормят с ложки", "w": 560, "h": 374}, {"src": "img/hate-rat.webp", "alt": "Крыса в рамке файла, подпись «hate»", "w": 560, "h": 555}, {"src": "img/freak-out.webp", "alt": "Пёс в горах, надпись «everything will prob be okay but I gotta freak out first»", "w": 509, "h": 560}, {"src": "img/corgi-puddle.webp", "alt": "Корги стоит в ручье", "w": 560, "h": 420}, {"src": "img/off-to-work.webp", "alt": "Морская свинка, надпись «Off to work!»", "w": 383, "h": 305}, {"src": "img/be-nice.webp", "alt": "Бельк тюленя, надпись «Be nice. Be cool. Be happy»", "w": 560, "h": 469}, {"src": "img/sweater.webp", "alt": "Парень в свитере с блёстками", "w": 560, "h": 497}, {"src": "img/damn.webp", "alt": "Пухлая белая собака у моря, надпись «damn.»", "w": 560, "h": 469}, {"src": "img/phone-dog.webp", "alt": "Пёс прислушивается к телефонной трубке", "w": 560, "h": 385}, {"src": "img/can-dog.webp", "alt": "Пёс слушает через консервную банку", "w": 560, "h": 377}, {"src": "img/magnifier-dog.webp", "alt": "Пёс с лупой", "w": 500, "h": 512}, {"src": "img/book-dog.webp", "alt": "Пёс в очках читает книгу", "w": 560, "h": 560}, {"src": "img/pencil-dog.webp", "alt": "Пёс в галстуке с карандашом и блокнотом", "w": 560, "h": 560}, {"src": "img/tie-dog.webp", "alt": "Пёс в очках и галстуке поднял лапу", "w": 458, "h": 470}, {"src": "img/dachshund.webp", "alt": "Такса в очках", "w": 450, "h": 349}, {"src": "img/idea-dog.webp", "alt": "Пёс с лампочкой над головой", "w": 521, "h": 560}, {"src": "img/monkey-brain.webp", "alt": "Обезьяна держит мозг", "w": 560, "h": 464}, {"src": "img/thanks-friend.webp", "alt": "Мужчина в очках, надпись «Thank You My Friend»", "w": 560, "h": 560}, {"src": "img/chipmunk-hoodie.webp", "alt": "Бурундук в зелёной толстовке", "w": 560, "h": 530}, {"src": "img/facepalm-cat.webp", "alt": "Кот схватился лапой за голову", "w": 560, "h": 560}, {"src": "img/cooked.webp", "alt": "Обезьяна делает селфи, сзади лев, надпись «#cooked»", "w": 354, "h": 445}, {"src": "img/ok-bye.webp", "alt": "Девушка, надпись «ok bye»", "w": 560, "h": 492}, {"src": "img/stay-slay.webp", "alt": "Портрет в сиянии, надпись «keep rich, stay slay»", "w": 423, "h": 560}, {"src": "img/harder.webp", "alt": "Коллаж, надпись «Life is hard but I’m harder»", "w": 560, "h": 527}, {"src": "img/cringe.webp", "alt": "Коллаж, надпись «it takes practice to be this cringe»", "w": 560, "h": 560}, {"src": "img/new-week.webp", "alt": "Бурундук с розой, надпись «Happy New Week My Friends»", "w": 494, "h": 499}, {"src": "img/gumball.webp", "alt": "Мультяшный кот Гамбол в восторге", "w": 560, "h": 501}];
const PIC_REWARD = [0, 22, 21, 15, 23, 24, 28, 38, 30, 50, 54, 55, 56], PIC_LOST = [1, 19, 16, 43, 52, 40, 53], PIC_HUNGRY = [2, 8, 33];
const dayPick = (list, salt) => list[hash(today() + ':' + salt) % list.length];
const sticker = (i, cls = '', tag = 'div') => `<${tag} class="sticker ${cls}"${tag === 'button' ? ' type="button" data-pic aria-label="Следующая картинка"' : ''}><img src="${PICS[i].src}" alt="${PICS[i].alt}" width="${PICS[i].w}" height="${PICS[i].h}" decoding="async"></${tag}>`;
let picShift = 0; // taps on the home sticker step through the set

/* ---------- storage ---------- */
const DICT_KEY = 'wordup.mydict.v1', STATS_KEY = 'wordup.stats.v1';
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast('Не получилось сохранить: браузер не даёт доступ к хранилищу'); } };
let DICT = load(DICT_KEY, { items: {} }); if (!DICT.items) DICT.items = {};
let STATS = load(STATS_KEY, { xp: 0, streak: 0, lastDay: null, days: {} }); if (!STATS.days) STATS.days = {};
const saveDict = () => save(DICT_KEY, DICT);
const saveStats = () => save(STATS_KEY, STATS);
const INTERVALS = [1, 2, 4, 8, 16]; // days for boxes 1..5
const GOAL_CARDS = 10, NEW_PER_DAY = 6;
const todayRec = () => (STATS.days[today()] ||= { cards: 0, chal: 0, done: false });
const curStreak = () => (STATS.lastDay === today() || STATS.lastDay === addDays(today(), -1)) ? STATS.streak : 0;
const addXP = n => { STATS.xp += n; saveStats(); renderHud(); };

/* ---------- data ---------- */
let DATA, ITEMS = {}, ALL = [], UPS = [];
const KIND_LABEL = { up: 'слово', ph: 'фраза', wr: 'для письма', sp: 'для Speaking', custom: 'моё слово' };
const FN_WR = { opening: 'Вступление', adding: 'Добавить мысль', contrast: 'Противопоставление', cause_effect: 'Причина и следствие', example: 'Примеры', opinion: 'Мнение', concession: 'Уступка', hedging: 'Осторожно, без категоричности', emphasis: 'Акцент', conclusion: 'Вывод', inversion: 'Инверсия', cleft: 'Cleft: выделить главное', letter: 'Письмо', review: 'Обзор' };
const FN_SP = { buying_time: 'Потянуть время', opinion: 'Мнение', agreeing: 'Согласие', disagreeing: 'Несогласие', speculating: 'Догадки по фото', comparing: 'Сравнение', interacting: 'Вовлечь собеседника', clarifying: 'Переспросить', deciding: 'Прийти к решению' };
const TASKS = { essay: 'эссе', article: 'статья', letter: 'письмо', review: 'обзор', report: 'отчёт' };
const REG = { formal: 'формально', neutral: 'нейтрально', informal: 'неформально' };
const POS = { adj: 'прил.', verb: 'глагол', noun: 'сущ.', adv: 'нареч.', det: 'det' };

async function loadData() {
  const names = ['upgrades', 'phrases', 'writing-kit', 'speaking-kit', 'challenges'];
  const got = await Promise.all(names.map(n => fetch('data/' + n + '.json').then(r => { if (!r.ok) throw new Error(n); return r.json(); })));
  DATA = { upgrades: got[0], phrases: got[1], writing: got[2], speaking: got[3], challenges: got[4] };
  for (const b of DATA.upgrades) for (const u of b.upgrades) {
    const it = { id: u.id, kind: 'up', en: u.word, ru: u.ru, level: u.level, use: u.use, colloc: u.collocation, example: u.example, note: u.note, base: b.base, baseRu: b.ru, pos: b.pos };
    ITEMS[it.id] = it; UPS.push(it);
  }
  for (const p of DATA.phrases) ITEMS[p.id] = { id: p.id, kind: 'ph', en: p.phrase, ru: p.ru, level: p.level, use: p.use, type: p.type, meaning: p.meaning, example: p.example, note: p.note };
  for (const w of DATA.writing) ITEMS[w.id] = { id: w.id, kind: 'wr', en: w.phrase, ru: w.ru, fn: w.function, register: w.register, tasks: w.tasks, example: w.example, note: w.note };
  for (const s of DATA.speaking) ITEMS[s.id] = { id: s.id, kind: 'sp', en: s.phrase, ru: s.ru, fn: s.function, example: s.example, note: s.note };
  ALL = Object.values(ITEMS);
}
const item = id => {
  if (ITEMS[id]) return ITEMS[id];
  const e = DICT.items[id];
  if (e && e.custom) return { id, kind: 'custom', en: e.custom.word, ru: e.custom.ru, example: e.custom.example };
  return null;
};

/* ---------- dictionary & Leitner ---------- */
const inDict = id => !!DICT.items[id];
function addToDict(id, quiet) {
  if (inDict(id)) return false;
  DICT.items[id] = { status: 'new', box: 1, due: today(), added: today(), custom: null };
  saveDict(); if (!quiet) toast('Добавлено в словарь'); return true;
}
function removeFromDict(id) { delete DICT.items[id]; saveDict(); }
function grade(id, ok) {
  const e = DICT.items[id] || (DICT.items[id] = { status: 'new', box: 1, due: today(), added: today(), custom: null });
  e.box = ok ? Math.min(5, (e.box || 1) + 1) : 1;
  e.status = ok && e.box >= 5 ? 'known' : 'learning';
  e.due = addDays(today(), INTERVALS[e.box - 1]);
  e.last = today();
  saveDict();
  const r = todayRec(); r.cards++; saveStats();
  addXP(ok ? 2 : 1);
}
const dueIds = () => Object.entries(DICT.items).filter(([id, e]) => e.status !== 'known' && e.due <= today() && item(id)).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([id]) => id);
function markDayDone() {
  const r = todayRec(); if (r.done) return false;
  r.done = true;
  const t = today();
  STATS.streak = STATS.lastDay === addDays(t, -1) ? STATS.streak + 1 : STATS.lastDay === t ? STATS.streak : 1;
  STATS.lastDay = t; saveStats(); addXP(10); return true;
}

/* ---------- word of the day, clips, highlight ---------- */
const wordOfDay = () => UPS[hash(today()) % UPS.length];
function clipQuery(it) {
  if (it.kind === 'up') return it.en;
  let s = String(it.en).replace(/\(.*?\)/g, ' ').replace(/\bone's\b/gi, 'my').replace(/(\S+)\s*\/\s*\S+/g, '$1');
  const parts = s.split(/…|\.\.\.|\bsb\b|\bsth\b|\bsomebody\b|\bsomething\b/i).map(x => x.trim()).filter(Boolean);
  s = parts.sort((a, b) => b.length - a.length)[0] || s;
  return s.replace(/^to\s+/i, '').replace(/^[\s,.;:!?—–-]+|[\s,.;:!?—–-]+$/g, '').replace(/\s+/g, ' ');
}
function clips(it) { // real film clips with this phrase: PlayPhrase only (the user found it the most useful)
  return `<a class="btn sm" href="https://www.playphrase.me/#/search?q=${encodeURIComponent(clipQuery(it))}" target="_blank" rel="noopener">${px('film', 12)} в фильмах</a>`;
}
function markEx(ex, it) {
  const t = esc(ex);
  let terms = [];
  if (it.kind === 'up') { const w = it.en.toLowerCase(); terms.push(w.length > 5 ? w.slice(0, w.length - (w.endsWith('e') ? 1 : 2)) : w); }
  else terms.push(clipQuery(it).toLowerCase());
  for (const term of terms) {
    if (!term || term.length < 3) continue;
    const re = new RegExp('(' + esc(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + (it.kind === 'up' ? "[\\w'-]*" : '') + ')', 'i');
    if (re.test(t)) return t.replace(re, '<mark>$1</mark>');
  }
  return t;
}
const lvTag = l => l ? `<span class="tag lv ${l.toLowerCase()}">${l}</span>` : '';
const useTags = u => (u === 'essay' || u === 'both' ? `<span class="tag">${px('pen', 10)} эссе</span>` : '') + (u === 'speech' || u === 'both' ? `<span class="tag">${px('mic', 10)} речь</span>` : '');
const noteHtml = n => n ? `<div class="note">${px('warn', 12)}<span><b>Важно:</b> ${esc(n)}</span></div>` : '';
const dictBtn = id => inDict(id)
  ? `<button class="btn sm on" data-act="undict" data-id="${esc(id)}" aria-pressed="true">${px('check', 12)} в словаре</button>`
  : `<button class="btn sm" data-act="dict" data-id="${esc(id)}" aria-pressed="false">${px('plus', 12)} в словарь</button>`;


/* ---------- shell ---------- */
const NAV = [['home', 'cal', 'Сегодня'], ['upgrade', 'grid', 'База'], ['train', 'card', 'Учить'], ['dict', 'book', 'Словарь'], ['chal', 'spark', 'Фраза']];
const BASE_ROUTES = ['upgrade', 'phrases', 'writing', 'speaking'];
function renderNav(route) {
  const act = BASE_ROUTES.includes(route) ? 'upgrade' : route === 'today' ? 'home' : route;
  const nav = $('#nav');
  if (!nav.dataset.built) { // built once, so the glass lens can glide between tabs
    nav.innerHTML = '<i class="lens" aria-hidden="true"></i>' + NAV.map(([r, ic, t]) => `<a href="#${r}" data-r="${r}">${px(ic, 16)}<span>${t}</span></a>`).join('');
    nav.dataset.built = '1';
  }
  nav.querySelectorAll('a').forEach(x => { const on = x.dataset.r === act; x.classList.toggle('on', on); if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  moveLens(true);
}

/* iOS «Liquid Glass» tab bar: floating glass capsule; the lens glides (with a little jelly) to the active tab,
   and you can press and slide a finger along the bar like in Telegram — release opens the tab under the finger. */
function moveLens(animate) {
  const nav = $('#nav'), lens = nav && $('.lens', nav), on = nav && $('a.on', nav);
  if (!lens || !on || !document.documentElement.classList.contains('ios')) return;
  const x = on.offsetLeft, w = on.offsetWidth;
  const moved = lens.dataset.x !== String(x);
  lens.style.width = w + 'px'; lens.style.transform = `translateX(${x}px)`; lens.dataset.x = x;
  if (animate && moved && lens.dataset.ready) { lens.classList.remove('jelly'); void lens.offsetWidth; lens.classList.add('jelly'); }
  lens.dataset.ready = '1';
}
addEventListener('resize', () => moveLens(false));
(function lensDrag() {
  const nav = $('#nav'); if (!nav) return;
  let press = null, dragging = false, swallowClick = false;
  const items = () => [...nav.querySelectorAll('a')];
  const nearest = cx => items().reduce((b, a) => { const r = a.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - cx); return d < b.d ? { a, d } : b; }, { a: null, d: 1e9 }).a;
  nav.addEventListener('pointerdown', e => {
    if (!document.documentElement.classList.contains('ios') || !e.isPrimary) return;
    press = { x: e.clientX, id: e.pointerId }; dragging = false;
    $('.lens', nav)?.classList.add('held');
  });
  nav.addEventListener('pointermove', e => {
    if (!press || e.pointerId !== press.id) return;
    if (!dragging && Math.abs(e.clientX - press.x) < 6) return;
    if (!dragging) { dragging = true; try { nav.setPointerCapture(e.pointerId); } catch { } nav.classList.add('dragging'); }
    const lens = $('.lens', nav), n = nav.getBoundingClientRect(), w = lens.offsetWidth;
    const x = Math.max(4, Math.min(n.width - w - 4, e.clientX - n.left - w / 2));
    lens.style.transform = `translateX(${x}px)`;
    const t = nearest(e.clientX); items().forEach(a => a.classList.toggle('near', a === t));
  });
  const end = e => {
    if (!press || (e && e.pointerId !== press.id)) return;
    const lens = $('.lens', nav); lens?.classList.remove('held'); nav.classList.remove('dragging');
    items().forEach(a => a.classList.remove('near'));
    if (dragging && e && e.type === 'pointerup') {
      swallowClick = true; setTimeout(() => { swallowClick = false; }, 400);
      const t = nearest(e.clientX);
      if (t && !t.classList.contains('on')) location.hash = t.getAttribute('href'); else moveLens(true);
    } else if (dragging) moveLens(true);
    press = null; dragging = false;
  };
  nav.addEventListener('pointerup', end); nav.addEventListener('pointercancel', end);
  nav.addEventListener('click', e => { if (swallowClick) { e.preventDefault(); e.stopPropagation(); swallowClick = false; } }, true);
})();
/* theme: light («Пиксель-постер») by default; the button switches to dark («Терминал») and the choice is remembered. */
const THEME_KEY = 'wordup.theme.v3';
const currentTheme = () => { try { return localStorage.getItem(THEME_KEY) === 'night' ? 'night' : 'day'; } catch { return 'day'; } };
function applyTheme() {
  const t = currentTheme();
  if (document.documentElement.dataset.theme !== t) { document.documentElement.dataset.theme = t; if ($('#hud') && DATA) renderHud(); }
  const c = document.querySelector('meta[name=theme-color]'); if (c) c.content = t === 'day' ? '#d9f99d' : '#06100a';
}
function toggleTheme() {
  const next = currentTheme() === 'day' ? 'night' : 'day';
  try { if (next === 'day') localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, 'night'); } catch { }
  const root = document.documentElement; root.classList.add('theming'); setTimeout(() => root.classList.remove('theming'), 500);
  applyTheme(); renderHud();
  toast(next === 'day' ? 'Светлая тема' : 'Тёмная тема');
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) applyTheme(); });

function renderHud() {
  const s = curStreak(), t = currentTheme(), other = t === 'day' ? 'тёмную' : 'светлую';
  $('#hud').innerHTML = `<span class="st" title="Дней подряд">${px('flame', 12)} ${s}</span><span class="xp" title="Очки опыта">${px('bolt', 12)} ${STATS.xp} XP</span><button class="theme" data-theme-btn aria-label="Сейчас ${t === 'day' ? 'светлая' : 'тёмная'} тема. Включить ${other}">${px(t === 'day' ? 'moon' : 'sun', 12)}<span>${t === 'day' ? 'ночь' : 'день'}</span></button>`;
}
let toastT;
function toast(msg) {
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; requestAnimationFrame(() => t.classList.add('show')); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1900);
}

/* ---------- pages ---------- */
const PAGES = {};
let cleanup = null;

PAGES.home = main => {
  const w = wordOfDay(), r = todayRec(), due = dueIds().length, n = Object.keys(DICT.items).length;
  const done = r.done;
  main.innerHTML = `
    <section class="today frame">
      <div class="today-top"><div class="today-txt">
        <div class="prompt">сегодня · ${new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}</div>
        ${done
          ? `<h1>Норма на сегодня есть</h1><p class="lead">${plural(r.cards, 'карточка', 'карточки', 'карточек')} и ${plural(r.chal, 'фраза', 'фразы', 'фраз')}. Серия: ${plural(curStreak(), 'день', 'дня', 'дней')} подряд.</p>`
          : `<h1>5 минут английского</h1><p class="lead">Слово дня, ${due ? plural(Math.min(due, GOAL_CARDS), 'карточка', 'карточки', 'карточек') + ' на повторение' : 'новые слова'} и одна фраза, которую нужно прокачать.</p>`}
      </div>${sticker((hash(today() + ':pic') + picShift) % PICS.length, 'corner', 'button')}</div>
      ${done
        ? `<div class="row"><a class="btn pri big" href="#today">${px('play', 14)} Ещё 5 минут</a></div>`
        : `<div class="meter" aria-label="Прогресс дня"><i style="width:${Math.min(100, Math.round(r.cards / GOAL_CARDS * 100))}%"></i></div>
           <div class="row"><a class="btn pri big" href="#today">${px('play', 14)} ${r.cards ? 'Продолжить' : 'Начать'}</a></div>`}
    </section>
    <div id="install">${installCard()}</div>
    <section class="wod frame">
      <div class="prompt">слово дня</div>
      <div class="from"><s>${esc(w.base)}</s> → </div>
      <div class="word">${esc(w.en)}</div>
      <div class="tags">${lvTag(w.level)}${useTags(w.use)}</div>
      <div class="ru">${esc(w.ru)}</div>
      <div class="ex card-ex">${markEx(w.example, w)}</div>
      ${noteHtml(w.note)}
      <div class="acts">${dictBtn(w.id)}${clips(w)}</div>
    </section>
    <section class="tiles">
      <a class="tile" href="#dict">${px('book', 22)}<b>Мой словарь</b><span>${n ? plural(n, 'слово', 'слова', 'слов') + (due ? ' · ' + due + ' к повторению' : '') : 'пока пусто'}</span></a>
      <a class="tile" href="#upgrade">${px('up', 22)}<b>Upgrade</b><span>${DATA.upgrades.length} простых слов → ${UPS.length} замен</span></a>
      <a class="tile" href="#phrases">${px('chat', 22)}<b>Фразы</b><span>${DATA.phrases.filter(p => p.type === 'idiom').length} идиом · ${DATA.phrases.filter(p => p.type === 'spoken').length} из живой речи</span></a>
      <a class="tile" href="#writing">${px('pen', 22)}<b>Writing Kit</b><span>${DATA.writing.length} связок для эссе и писем</span></a>
      <a class="tile" href="#speaking">${px('mic', 22)}<b>Speaking Kit</b><span>${DATA.speaking.length} фраз для устной части</span></a>
      <a class="tile" href="#chal">${px('spark', 22)}<b>Прокачай фразу</b><span>${DATA.challenges.length} простых предложений</span></a>
    </section>
    ${isStandalone() ? '' : !isPhone() && !isIOS()
      ? `<p class="foot bm">${px('plus', 10)} Добавь WordUp в закладки: <kbd>${/Mac/i.test(navigator.platform) ? '⌘' : 'Ctrl'}</kbd>+<kbd>D</kbd></p>`
      : installHidden() ? `<p class="foot"><button class="linkish" data-install-show>Установить WordUp на рабочий стол</button></p>` : ''}`;
};

/* --- catalog (База): compact rows, tap opens the details in place, filters behind one button --- */
const F = { q: '', level: 'all', use: 'all', pos: 'all', ptype: 'idiom', task: 'all', reg: 'all' };
const F_DEFAULT = { level: 'all', use: 'all', pos: 'all', task: 'all', reg: 'all' };
const SECTIONS = [['upgrade', 'Upgrade'], ['phrases', 'Фразы'], ['writing', 'Writing'], ['speaking', 'Speaking']];
const seg = (items, cur, key) => `<div class="seg" role="tablist">${items.map(([v, t]) => key === 'route'
  ? `<a href="#${v}" role="tab" class="${v === cur ? 'on' : ''}" aria-selected="${v === cur}">${t}</a>`
  : `<button type="button" data-f="${key}" data-v="${v}" role="tab" class="${v === cur ? 'on' : ''}" aria-selected="${v === cur}">${t}</button>`).join('')}</div>`;
const chips = (key, opts, label) => `<div class="chips">${label ? `<span class="k">${label}</span>` : ''}${opts.map(([v, t]) => `<button type="button" class="chip${F[key] === v ? ' on' : ''}" data-f="${key}" data-v="${v}" aria-pressed="${F[key] === v}">${t}</button>`).join('')}</div>`;
const match = (it, q) => !q || norm([it.en, it.ru, it.colloc, it.base, it.baseRu, it.meaning, it.example].join(' ')).includes(q);
const useOk = u => F.use === 'all' || u === F.use || u === 'both';

function detailHtml(it) {
  const tags = useTags(it.use) + (it.register ? `<span class="tag mute">${REG[it.register]}</span>` : '') + (it.tasks ? it.tasks.map(t => `<span class="tag mute">${TASKS[t]}</span>`).join('') : '');
  return `${tags ? `<div class="tags">${tags}</div>` : ''}
    ${it.meaning ? `<div class="mean">${esc(it.meaning)}</div>` : ''}
    ${it.colloc ? `<div class="col">сочетание: <b>${esc(it.colloc)}</b></div>` : ''}
    ${it.example ? `<div class="ex">${markEx(it.example, it)}</div>` : ''}
    ${noteHtml(it.note)}
    <div class="acts">${dictBtn(it.id)}${clips(it)}</div>`;
}
const rowHtml = it => `<div class="ri${inDict(it.id) ? ' in' : ''}" data-id="${esc(it.id)}">
    <button type="button" class="rh" aria-expanded="false"><span class="rt"><b class="en">${esc(it.en)}</b><span class="ru">${esc(it.ru)}</span></span>
      <span class="rm">${it.level ? `<span class="lvl ${it.level.toLowerCase()}">${it.level}</span>` : ''}<i class="dot" title="В словаре"></i><span class="chev" aria-hidden="true">${px('play', 10)}</span></span></button>
    <div class="rb"><div class="rbi"></div></div></div>`;
const groupHtml = (title, sub, rows) => `<section class="grp"><h2>${title}${sub !== '' && sub != null ? ` <small>${sub}</small>` : ''}</h2><div class="rows">${rows}</div></section>`;
const countLine = n => `<p class="count">${plural(n, 'результат', 'результата', 'результатов')}</p>`;
const emptyLine = `<div class="empty">${sticker(dayPick(PIC_LOST, 'lost'), 'mid')}<p><b>Ничего не нашлось.</b> Такого слова пока нет в базе.</p><button type="button" class="btn sm" data-reset>Сбросить поиск и фильтры</button></div>`;

function catalog(main, sec, o) {
  const active = () => (o.keys || []).filter(k => F[k] !== F_DEFAULT[k]).length;
  main.innerHTML = `${seg(SECTIONS, sec, 'route')}
    <div class="tools"><label class="search">${px('search', 14)}<input id="q" type="search" placeholder="Найти слово" value="${esc(F.q)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Поиск"></label>
      ${o.filters ? `<button type="button" class="fbtn" data-ftoggle aria-expanded="false" aria-controls="fpanel">${px('grid', 12)}<span>Фильтры</span><b class="badge"${active() ? '' : ' hidden'}>${active()}</b></button>` : ''}</div>
    ${o.top ? o.top() : ''}
    ${o.filters ? `<div class="fpanel" id="fpanel"><div class="fin"><div class="fbody">${o.filters()}</div></div></div>` : ''}
    <div id="list"></div>`;
  const list = $('#list', main);
  const draw = () => { list.innerHTML = o.list(norm(F.q.trim())); const b = $('.badge', main); if (b) { b.textContent = active(); b.hidden = !active(); } };
  draw();
  main.addEventListener('click', e => {
    const f = e.target.closest('[data-f]');
    if (f) {
      F[f.dataset.f] = f.dataset.v;
      main.querySelectorAll(`[data-f="${f.dataset.f}"]`).forEach(x => { const on = x.dataset.v === f.dataset.v; x.classList.toggle('on', on); x.setAttribute(x.getAttribute('role') === 'tab' ? 'aria-selected' : 'aria-pressed', on); });
      return draw();
    }
    const tg = e.target.closest('[data-ftoggle]');
    if (tg) { const p = $('#fpanel', main), open = !p.classList.contains('open'); p.classList.toggle('open', open); tg.setAttribute('aria-expanded', open); tg.classList.toggle('on', open); return; }
    if (e.target.closest('[data-reset]')) { F.q = ''; Object.assign(F, F_DEFAULT); route(); return; }
    const h = e.target.closest('.rh'); if (!h) return;
    const ri = h.parentElement, open = !ri.classList.contains('open');
    list.querySelectorAll('.ri.open').forEach(x => { if (x !== ri) { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); } });
    const inner = $('.rbi', ri); if (open && !inner.firstChild) inner.innerHTML = `<div class="rd">${detailHtml(ITEMS[ri.dataset.id])}</div>`;
    ri.classList.toggle('open', open); h.setAttribute('aria-expanded', open);
    if (open) setTimeout(() => { const r = ri.getBoundingClientRect(), bottom = innerHeight - (isPhone() ? 96 : 24); if (r.bottom > bottom) scrollBy({ top: Math.min(r.bottom - bottom, r.top - 140), behavior: 'smooth' }); }, 320);
  });
  $('#q', main).addEventListener('input', e => { F.q = e.target.value; draw(); });
  $('#q', main).addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
}

PAGES.upgrade = main => catalog(main, 'upgrade', {
  keys: ['level', 'use', 'pos'],
  filters: () => chips('level', [['all', 'все'], ['C1', 'C1'], ['C2', 'C2']], 'уровень') + chips('use', [['all', 'везде'], ['essay', 'эссе'], ['speech', 'речь']], 'где') + chips('pos', [['all', 'все'], ['adj', 'прил.'], ['verb', 'глаголы'], ['noun', 'сущ.'], ['adv', 'нареч.']], 'часть речи'),
  list: q => {
    let n = 0;
    const html = DATA.upgrades.filter(b => F.pos === 'all' || b.pos === F.pos).map(b => {
      const baseHit = q && norm(b.base + ' ' + b.ru).includes(q);
      const ups = b.upgrades.map(u => ITEMS[u.id]).filter(it => (F.level === 'all' || it.level === F.level) && useOk(it.use) && (baseHit || match(it, q)));
      if (!ups.length) return ''; n += ups.length;
      return groupHtml(`<s>${esc(b.base)}</s> →`, esc(b.ru), ups.map(rowHtml).join(''));
    }).join('');
    return n ? countLine(n) + html : emptyLine;
  }
});
PAGES.phrases = main => catalog(main, 'phrases', {
  keys: ['use'],
  top: () => seg([['idiom', 'Идиомы'], ['spoken', 'Разговорные']], F.ptype, 'ptype'),
  filters: () => chips('use', [['all', 'везде'], ['essay', 'эссе'], ['speech', 'речь']], 'где'),
  list: q => {
    const its = DATA.phrases.filter(p => p.type === F.ptype).map(p => ITEMS[p.id]).filter(it => useOk(it.use) && match(it, q));
    return its.length ? countLine(its.length) + `<div class="rows">${its.map(rowHtml).join('')}</div>` : emptyLine;
  }
});
function grouped(kind, names, q, filter) {
  const its = ALL.filter(it => it.kind === kind && filter(it) && match(it, q));
  if (!its.length) return emptyLine;
  return countLine(its.length) + Object.keys(names).map(fn => { const g = its.filter(it => it.fn === fn); return g.length ? groupHtml(names[fn], g.length, g.map(rowHtml).join('')) : ''; }).join('');
}
PAGES.writing = main => catalog(main, 'writing', {
  keys: ['task', 'reg'],
  filters: () => chips('task', [['all', 'все'], ...Object.entries(TASKS)], 'задание') + chips('reg', [['all', 'любой'], ...Object.entries(REG)], 'стиль'),
  list: q => grouped('wr', FN_WR, q, it => (F.task === 'all' || it.tasks.includes(F.task)) && (F.reg === 'all' || it.register === F.reg))
});
PAGES.speaking = main => catalog(main, 'speaking', { list: q => grouped('sp', FN_SP, q, () => true) });

/* --- flashcard runner (shared by «Сегодня» and «Учить») --- */
function cardFaces(it, mode) {
  const m = it.kind === 'up' && mode !== 'ru' ? 'up' : 'ru';
  const front = m === 'up'
    ? `<div class="q"><s>${esc(it.base)}</s> → ?</div><div class="hint">${esc(it.ru)} · ${it.level}</div>`
    : `<div class="q">${esc(it.ru)}</div><div class="hint">${it.kind === 'up' ? `${it.level} · вместо «${esc(it.base)}»` : KIND_LABEL[it.kind]}${it.kind === 'wr' ? ' · ' + (FN_WR[it.fn] || '') : it.kind === 'sp' ? ' · ' + (FN_SP[it.fn] || '') : ''}</div>`;
  const back = `<div class="a">${esc(it.en)}</div>
    ${it.colloc ? `<div class="hint">сочетание: ${esc(it.colloc)}</div>` : ''}
    ${it.example ? `<div class="ex">${markEx(it.example, it)}</div>` : ''}${noteHtml(it.note)}`;
  return { front, back };
}
function pickNew(n, seed, kinds) {
  const pool = ALL.filter(it => !inDict(it.id) && (!kinds || kinds.includes(it.kind)));
  const ups = shuffle(pool.filter(i => i.kind === 'up'), seed), rest = shuffle(pool.filter(i => i.kind !== 'up'), seed + 1);
  const out = []; let a = 0, b = 0;
  while (out.length < n && (a < ups.length || b < rest.length)) { if ((out.length % 3 !== 2 && a < ups.length) || b >= rest.length) out.push(ups[a++]); else out.push(rest[b++]); }
  return out.map(i => i.id);
}

function runCards(main, { ids, mode = 'mix', title, onFinish }) {
  const queue = ids.map(id => ({ id, again: false }));
  const res = [];
  let i = 0, shown = false;
  const total = () => queue.length;
  function draw() {
    if (i >= queue.length) return finish();
    const c = queue[i], it = item(c.id); if (!it) { i++; return draw(); }
    const f = cardFaces(it, mode);
    const isNew = !inDict(c.id) || DICT.items[c.id].status === 'new';
    main.innerHTML = `<div class="runhead"><a class="btn sm" href="#home" aria-label="Выйти">✕</a><div class="prog" aria-hidden="true">${queue.map((q, k) => `<i class="${k < i ? (res[k] ? 'ok' : 'no') : k === i ? 'cur' : ''}"></i>`).join('')}</div><span class="count">${i + 1}/${total()}</span></div>
      <p class="prompt">${title}${c.again ? ' · ещё раз' : isNew ? ' · новое' : ' · повторение'}</p>
      <section class="flash frame${shown ? '' : ' enter'}" aria-live="polite">${f.front}${shown ? '<hr><div class="back">' + f.back + '</div>' : ''}</section>
      <div class="answer">${shown
        ? `<button class="btn bad big" data-a="no">Не помню<span class="kbd">1</span></button><button class="btn pri big" data-a="yes">Знаю<span class="kbd">2</span></button>`
        : `<button class="btn pri big wide" data-a="show">Показать ответ<span class="kbd">пробел</span></button>`}</div>
      ${shown ? `<div class="row center">${clips(it)}</div>` : ''}`;
    main.querySelector('[data-a]').focus({ preventScroll: true });
  }
  function answer(a) {
    const c = queue[i];
    if (a === 'show') { shown = true; return draw(); }
    const ok = a === 'yes';
    if (!c.again) grade(c.id, ok);
    res[i] = ok;
    if (!ok && !c.again) queue.push({ id: c.id, again: true });
    i++; shown = false; draw();
  }
  function finish() {
    if (onFinish) return onFinish(res);
    const good = res.filter(Boolean).length;
    main.innerHTML = `<section class="done frame"><b>${good}/${res.length}</b><h2>Готово</h2><p class="lead">Карточки, которые ты не вспомнил, вернутся завтра.</p><div class="row center"><a class="btn pri" href="#train">Ещё раз</a><a class="btn" href="#home">На главную</a></div></section>`;
  }
  const onClick = e => { const b = e.target.closest('[data-a]'); if (b) answer(b.dataset.a); };
  const onKey = e => {
    if (e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (i >= queue.length) return;
    if (!shown && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); answer('show'); }
    else if (shown && e.key === '1') answer('no');
    else if (shown && (e.key === '2' || e.key === ' ')) { e.preventDefault(); answer('yes'); }
  };
  main.addEventListener('click', onClick); document.addEventListener('keydown', onKey);
  cleanup = () => { main.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  if (!queue.length) return finish();
  draw();
}

/* --- «Сегодня»: the daily 5 minutes --- */
PAGES.today = main => {
  const r = todayRec();
  const due = dueIds().slice(0, GOAL_CARDS);
  const newToday = Object.values(DICT.items).filter(e => e.added === today() && !e.custom).length;
  const nNew = Math.max(0, Math.min(GOAL_CARDS - due.length, r.done ? NEW_PER_DAY : NEW_PER_DAY - Math.min(newToday, NEW_PER_DAY)));
  const fresh = pickNew(nNew, hash(today() + ':' + r.cards));
  const w = wordOfDay();
  const ids = [...due, ...fresh];
  if (!inDict(w.id) && !ids.includes(w.id)) ids.unshift(w.id);
  const chal = pickChallenge();
  runCards(main, {
    ids, title: r.done ? 'ещё 5 минут' : 'сегодня',
    onFinish: res => chalStep(main, chal, () => {
      const first = markDayDone();
      const good = res.filter(Boolean).length;
      main.innerHTML = `<section class="done frame">${sticker(dayPick(PIC_REWARD, 'reward'), 'reward')}<div class="streak">${px('flame', 30, 'var(--warn)')}<b>${curStreak()}</b></div>
        <h2>${first ? plural(curStreak(), 'день', 'дня', 'дней') + ' подряд' : 'Отлично, ещё подход'}</h2>
        <p class="lead">${good} из ${res.length} вспомнил${first ? ' · +10 XP за день' : ''}. Завтра будут новые слова и повторение этих.</p>
        <div class="row center"><a class="btn pri" href="#today">${px('play', 14)} Ещё 5 минут</a><a class="btn" href="#home">Готово</a></div></section>`;
      renderHud();
    })
  });
};
function pickChallenge() {
  const done = STATS.chalDone || {};
  const order = shuffle(DATA.challenges, hash('chal'));
  return order.find(c => !done[c.id]) || order[hash(today()) % order.length];
}

/* --- «Прокачай фразу» --- */
function chalStep(main, c, onDone, nav) {
  main.innerHTML = `${nav ? nav.head : `<p class="prompt">последний шаг · прокачай фразу</p>`}
    <section class="chal frame">
      <div class="prompt">простая фраза</div>
      <div class="simple">${esc(c.simple)}</div>
      <label class="l" for="ans">Перепиши на уровне C1. Сначала подумай сам, подсказка ниже.</label>
      <textarea id="ans" class="f" rows="3" placeholder="Напиши свой вариант по-английски…" autocomplete="off" spellcheck="false"></textarea>
      <div class="row"><button class="btn" data-c="hint">Подсказка</button><button class="btn" data-c="check">Проверить</button><button class="btn" data-c="model">Показать эталон</button></div>
      <div id="out" aria-live="polite"></div>
    </section>
    <div class="row">${onDone ? `<button class="btn pri big wide" data-c="next">${nav ? 'Следующая фраза' : 'Дальше'}</button>` : ''}${nav ? nav.extra : ''}</div>`;
  const out = $('#out', main), st = { hint: false, check: false, model: false };
  const hintsIn = txt => c.hints.map(h => { const stem = norm(h).split(/\s+/).map(w => w.length > 5 ? w.slice(0, w.length - 2) : w); return { h, hit: stem.every(s => norm(txt).includes(s)) }; });
  const paint = () => {
    const txt = $('#ans', main).value.trim();
    let html = '';
    if (st.check) {
      if (!txt) html += `<p class="verdict">Сначала напиши свой вариант.</p>`;
      else { const hs = hintsIn(txt), n = hs.filter(x => x.hit).length; html += `<p class="verdict${n ? ' ok' : ''}">${n ? `Есть ${n === hs.length ? 'всё' : n + ' из ' + hs.length} из подсказок: ` : 'Слов из подсказки пока нет. Сравни с эталоном: '}${hs.map(x => `<span class="${x.hit ? 'hit' : 'miss'}">${esc(x.h)}</span>`).join(' ')}</p>`; }
    }
    if (st.hint && !st.check) html += `<div class="reveal"><span class="k">попробуй использовать</span><div class="tags">${c.hints.map(h => `<span class="tag">${esc(h)}</span>`).join('')}</div></div>`;
    if (st.model) html += `<div class="reveal"><span class="k">эталон</span>${c.models.map(m => `<div class="model">${esc(m)}</div>`).join('')}</div>`;
    out.innerHTML = html;
  };
  const onClick = e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const a = b.dataset.c;
    if (a === 'next') { mainCleanup(); return onDone(); }
    st[a] = true;
    if (a === 'check' && $('#ans', main).value.trim()) countChal(c.id);
    if (a === 'model') countChal(c.id);
    paint();
  };
  main.addEventListener('click', onClick);
  const mainCleanup = () => main.removeEventListener('click', onClick);
  const prev = cleanup; cleanup = () => { prev && prev(); mainCleanup(); };
}
function countChal(id) {
  STATS.chalDone ||= {}; if (STATS.chalDone[id]) return;
  STATS.chalDone[id] = today(); todayRec().chal++; saveStats(); addXP(3);
}
let chalIdx = null;
PAGES.chal = main => {
  const order = shuffle(DATA.challenges, hash('chal'));
  if (chalIdx === null) { const k = order.findIndex(c => !(STATS.chalDone || {})[c.id]); chalIdx = k < 0 ? 0 : k; }
  const c = order[chalIdx % order.length];
  const solved = Object.keys(STATS.chalDone || {}).length;
  chalStep(main, c, () => { chalIdx = (chalIdx + 1) % order.length; PAGES.chal(main); }, {
    head: `<div class="head"><h1>Прокачай фразу</h1><p class="lead">Простое предложение → твой вариант уровня C1–C2. Сначала сам, потом подсказка и эталон.</p><p class="count">${chalIdx % order.length + 1} из ${order.length} · сделано ${solved}</p></div>`,
    extra: ''
  });
};

/* --- «Учить»: free training --- */
const T = { src: 'dict', mode: 'mix', n: 10 };
PAGES.train = main => {
  const nd = Object.keys(DICT.items).length, due = dueIds().length;
  main.innerHTML = `<div class="head"><h1>Учить</h1><p class="lead">Карточки по системе Лейтнера: «Знаю» отодвигает слово на 1 → 2 → 4 → 8 → 16 дней, «Не помню» возвращает его на завтра.</p></div>
    <section class="form">
      ${tChips('src', [['dict', `Мой словарь · ${nd}`], ['due', `К повторению · ${due}`], ['all', 'Вся база']], 'откуда')}
      ${tChips('mode', [['mix', 'вперемешку'], ['ru', 'RU → EN'], ['up', 'простое → upgrade']], 'режим')}
      ${tChips('n', [['10', '10'], ['20', '20'], ['40', '40']], 'карточек')}
      <button class="btn pri big wide" id="go">${px('play', 14)} Начать</button>
      <p class="count" id="tinfo"></p>
    </section>`;
  const info = () => {
    const ids = trainIds();
    $('#tinfo').textContent = ids.length ? `Будет ${plural(ids.length, 'карточка', 'карточки', 'карточек')}.` : (T.src === 'all' ? 'Нет подходящих карточек.' : 'В словаре пока нет таких карточек. Добавь слова кнопкой «в словарь» или выбери «Вся база».');
    $('#go').disabled = !ids.length;
  };
  info();
  main.querySelector('.form').addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    T[b.dataset.t] = b.dataset.t === 'n' ? +b.dataset.v : b.dataset.v;
    main.querySelectorAll(`[data-t="${b.dataset.t}"]`).forEach(x => { const on = String(T[b.dataset.t]) === x.dataset.v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    info();
  });
  $('#go').addEventListener('click', () => { const ids = trainIds(); if (ids.length) runCards(main, { ids, mode: T.mode, title: 'тренировка' }); });
};
const tChips = (key, opts, label) => `<div class="chips"><span class="k">${label}</span>${opts.map(([v, t]) => `<button class="chip${String(T[key]) === v ? ' on' : ''}" data-t="${key}" data-v="${v}" aria-pressed="${String(T[key]) === v}">${t}</button>`).join('')}</div>`;
function trainIds() {
  const okMode = id => { const it = item(id); return it && (T.mode !== 'up' || it.kind === 'up'); };
  let ids;
  if (T.src === 'due') ids = dueIds().filter(okMode);
  else if (T.src === 'dict') ids = shuffle(Object.keys(DICT.items).filter(okMode).sort((a, b) => (DICT.items[a].due || '').localeCompare(DICT.items[b].due || '')).slice(0, T.n * 2));
  else ids = shuffle(ALL.filter(it => T.mode !== 'up' || it.kind === 'up').map(it => it.id));
  return ids.slice(0, T.n);
}

/* --- «Словарь» --- */
const D = { st: 'all' };
PAGES.dict = main => {
  const ent = Object.entries(DICT.items).filter(([id]) => item(id));
  const cnt = s => ent.filter(([, e]) => e.status === s).length;
  const due = dueIds().length;
  main.innerHTML = `<div class="head"><h1>Мой словарь</h1><p class="lead">Слова и фразы, которые ты учишь. Хранятся в этом браузере: для другого устройства есть экспорт.</p></div>
    <div class="stats">
      <div class="stat"><b>${ent.length}</b><span>всего</span></div>
      <div class="stat"><b>${due}</b><span>к повторению</span></div>
      <div class="stat"><b>${cnt('learning') + cnt('new')}</b><span>учу</span></div>
      <div class="stat"><b>${cnt('known')}</b><span>знаю</span></div>
    </div>
    ${due ? `<a class="btn pri big wide" href="#train" data-due="1">${px('play', 14)} Повторить ${plural(due, 'карточку', 'карточки', 'карточек')}</a>` : ''}
    <details class="form" id="addbox"><summary class="btn">${px('plus', 12)} Добавить своё слово</summary>
      <form id="addf" class="form" style="padding:12px 0 0">
        <div class="two"><label class="l" for="aw">Слово или фраза<input id="aw" class="f" required autocomplete="off" spellcheck="false"></label>
        <label class="l" for="ar">Перевод<input id="ar" class="f" required autocomplete="off"></label></div>
        <label class="l" for="ae">Пример (необязательно)<input id="ae" class="f" autocomplete="off"></label>
        <button class="btn pri" type="submit">Добавить</button>
      </form></details>
    <div class="bar"><div class="chips">${['all', 'new', 'learning', 'known'].map(s => `<button class="chip${D.st === s ? ' on' : ''}" data-st="${s}" aria-pressed="${D.st === s}">${{ all: 'все', new: 'новые', learning: 'учу', known: 'знаю' }[s]}</button>`).join('')}</div></div>
    <div id="dl" class="list"></div>
    <div class="row"><button class="btn sm" id="exp">Экспорт .json</button><label class="btn sm" for="imp">Импорт .json</label><input id="imp" type="file" accept=".json,application/json" hidden></div>`;
  const ST = { new: 'новое', learning: 'учу', known: 'знаю' };
  const drawList = () => {
    const rows = ent.filter(([, e]) => D.st === 'all' || e.status === D.st).sort((a, b) => (b[1].added || '').localeCompare(a[1].added || ''));
    $('#dl').innerHTML = rows.length ? rows.map(([id, e]) => { const it = item(id); return `<div class="drow">
      <div><div class="w">${esc(it.en)}</div><div class="r">${esc(it.ru)}</div></div>
      <button class="btn sm" data-del="${esc(id)}" aria-label="Убрать «${esc(it.en)}» из словаря">${px('trash', 12)}</button>
      <div class="meta"><span class="tag st-${e.status}">${ST[e.status]}</span><span class="boxes" title="Коробка ${e.box} из 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= e.box ? 'f' : ''}"></i>`).join('')}</span><span class="count">${e.status === 'known' ? 'выучено' : e.due <= today() ? 'повторить сегодня' : 'повтор ' + new Date(e.due + 'T00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</span><span class="tag mute">${KIND_LABEL[it.kind]}</span></div></div>`; }).join('')
      : ent.length ? `<p class="empty">Таких слов нет.</p>`
      : `<div class="empty">${sticker(dayPick(PIC_HUNGRY, 'hungry'), 'mid')}<p><b>Словарь голодный.</b> Покорми его: нажимай «в словарь» на карточках в Базе или пройди «Сегодня», и новые слова попадут сюда сами.</p><a class="btn pri" href="#today">${px('play', 14)} Пройти «Сегодня»</a></div>`;
  };
  drawList();
  main.querySelector('.bar').addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (!b) return; D.st = b.dataset.st; PAGES.dict(main); });
  $('#dl').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; removeFromDict(b.dataset.del); toast('Убрано из словаря'); b.closest('.drow').classList.add('gone'); setTimeout(() => PAGES.dict(main), 240); });
  main.querySelector('[data-due]')?.addEventListener('click', () => { T.src = 'due'; });
  $('#addf').addEventListener('submit', e => {
    e.preventDefault();
    const word = $('#aw').value.trim(), ru = $('#ar').value.trim(), example = $('#ae').value.trim();
    if (!word || !ru) return;
    const id = 'custom-' + Date.now();
    DICT.items[id] = { status: 'new', box: 1, due: today(), added: today(), custom: { word, ru, example: example || null } };
    saveDict(); toast('Добавлено: ' + word); D.st = 'all'; PAGES.dict(main); $('#addbox').open = true; $('#aw').focus();
  });
  $('#exp').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ app: 'wordup', v: 1, exported: today(), ...DICT }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'wordup-slovar-' + today() + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#imp').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!d || typeof d.items !== 'object') throw new Error('format');
      let added = 0;
      for (const [id, v] of Object.entries(d.items)) {
        if (!v || typeof v !== 'object' || !(ITEMS[id] || (v.custom && v.custom.word))) continue;
        const cur = DICT.items[id];
        if (!cur || (v.box || 0) > (cur.box || 0)) { DICT.items[id] = { status: ['new', 'learning', 'known'].includes(v.status) ? v.status : 'new', box: Math.min(5, Math.max(1, +v.box || 1)), due: /^\d{4}-\d\d-\d\d$/.test(v.due) ? v.due : today(), added: v.added || today(), custom: v.custom ? { word: String(v.custom.word), ru: String(v.custom.ru || ''), example: v.custom.example ? String(v.custom.example) : null } : null }; added++; }
      }
      saveDict(); toast('Импортировано: ' + added); PAGES.dict(main);
    } catch { toast('Это не файл словаря WordUp'); }
  });
};

/* ---------- global clicks: add to dictionary, close clip menus ---------- */
/* ---------- install to home screen (PWA) ---------- */
let installEvt = null;
const INSTALL_KEY = 'wordup.install.hidden';
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isPhone = () => matchMedia('(pointer: coarse)').matches;
const installHidden = () => { try { return !!localStorage.getItem(INSTALL_KEY); } catch { return false; } };
function installCard(force) {
  if (isStandalone() || (!force && installHidden())) return '';
  if (!isPhone() && !isIOS()) return ''; // computers: no install card, just a quiet bookmark hint at the bottom
  let how;
  if (installEvt) how = `<button class="btn pri" data-install>${px('plus', 12)} Установить</button>`;
  else if (isIOS()) how = `<ol class="steps"><li>Нажми «Поделиться» <span class="share" aria-hidden="true">${px('up', 10)}</span> внизу экрана</li><li>Выбери «На экран Домой»</li></ol>`;
  else if (isPhone()) how = `<ol class="steps"><li>Открой меню браузера <b>⋮</b></li><li>Выбери «Установить приложение» или «Добавить на главный экран»</li></ol>`;
  else return '';
  return `<section class="install">
    <img src="icons/icon-96.png" width="52" height="52" alt="">
    <div class="it"><b>WordUp на рабочий стол</b><span>Своя иконка, открывается как приложение и работает без интернета.</span>${how}</div>
    <button class="x" data-install-x aria-label="Скрыть">✕</button></section>`;
}
const refreshInstall = () => { const slot = $('#install'); if (slot) slot.innerHTML = installCard(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; refreshInstall(); });
addEventListener('appinstalled', () => { installEvt = null; refreshInstall(); toast('WordUp на рабочем столе'); });

document.addEventListener('click', e => {
  if (e.target.closest('[data-theme-btn]')) return toggleTheme();
  const pic = e.target.closest('[data-pic]');
  if (pic) { picShift++; const i = (hash(today() + ':pic') + picShift) % PICS.length, img = pic.querySelector('img'); img.src = PICS[i].src; img.alt = PICS[i].alt; img.width = PICS[i].w; img.height = PICS[i].h; pic.classList.remove('wiggle'); void pic.offsetWidth; pic.classList.add('wiggle'); return; }
  if (e.target.closest('[data-install]') && installEvt) { const ev = installEvt; installEvt = null; ev.prompt(); ev.userChoice.finally(refreshInstall); return; }
  if (e.target.closest('[data-install-x]')) { try { localStorage.setItem(INSTALL_KEY, today()); } catch { } route(); toast('Установить можно внизу главной'); return; }
  if (e.target.closest('[data-install-show]')) { try { localStorage.removeItem(INSTALL_KEY); } catch { } route(); return; }
  const b = e.target.closest('[data-act]');
  if (b) {
    const id = b.dataset.id;
    if (b.dataset.act === 'dict') addToDict(id); else { removeFromDict(id); toast('Убрано из словаря'); }
    b.closest('.ri')?.classList.toggle('in', inDict(id));
    b.outerHTML = dictBtn(id);
  }
});

/* ---------- router ---------- */
let lastRoute = null;
function route() {
  const r = (location.hash.slice(1) || 'home').split('?')[0];
  const name = PAGES[r] ? r : 'home';
  if (cleanup) { cleanup(); cleanup = null; }
  if (name !== lastRoute) F.q = ''; lastRoute = name; // each catalog section starts with an empty search
  const main = $('#main');
  const fresh = main.cloneNode(false); main.replaceWith(fresh); // drop old listeners
  renderNav(name); renderHud();
  fresh.dataset.page = name;
  PAGES[name](fresh);
  document.title = name === 'home' ? 'WordUp' : ({ today: 'Сегодня', upgrade: 'Upgrade', phrases: 'Фразы', writing: 'Writing Kit', speaking: 'Speaking Kit', train: 'Учить', dict: 'Мой словарь', chal: 'Прокачай фразу' }[name]) + ' · WordUp';
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
loadData().then(route).catch(() => {
  $('#main').innerHTML = '<p class="empty">Не удалось загрузить базу слов. Проверь интернет и обнови страницу.</p>';
});
