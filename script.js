// Photos are loaded from BEAT's current website. To self-host, copy them to
// images/ keeping the same sub-folders and change this one line to 'images/'.
const PHOTOS = 'https://www.beat-ashdod.co.il/wp-content/uploads/';
const EMAIL = 'beatashdod@gmail.com';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Content: [English, Hebrew] ---------- */
const ROOMS = [
  { id: 'disco', name: ['Disco', 'דיסקו'], min: 12, max: 20, c: '#c98bff', img: '2017/10/4.jpg', pos: '45%',
    text: ["A mirror ball, a wall hung with giant records and a stage. The look comes straight from the clubs of the '70s.", 'כדור מראות, קיר של תקליטי ענק ובמה, בהשראת מועדוני הלילה של שנות ה-70.'] },
  { id: 'jazz', name: ['Jazz', "ג'אז"], min: 6, max: 10, c: '#ff8a5c', img: '2017/10/9.jpg', pos: '64%',
    text: ['Trumpet and sax players cover the walls, around red sofas made for a small group.', 'נגני חצוצרה וסקסופון על הקירות, וספות אדומות לחבורה קטנה.'] },
  { id: 'pop', name: ['Pop', 'פופ'], min: 15, max: 25, c: '#7fd4ff', img: '2017/10/6-2.jpg', pos: '78%',
    text: ['Boomboxes from floor to ceiling, a stage and a giant screen. The room for songs everyone knows.', 'טייפים מהרצפה עד התקרה, במה ומסך ענק. החדר לשירים שכולם מכירים.'] },
  { id: 'rnb', name: ['R&B', 'R&B'], min: 6, max: 10, c: '#a9a4ff', img: '2017/10/7.jpg', pos: '62%',
    text: ['Deep blue walls, long black sofas and a big screen for slow jams with close friends.', 'קירות כחולים עמוקים, ספות שחורות ארוכות ומסך גדול, לערב עם החברים הקרובים.'] },
  { id: 'reggae', name: ['Reggae', 'רגאיי'], min: 6, max: 10, c: '#ffd23e', img: '2017/10/Reggae-5.jpg', pos: '45%',
    text: ['Green, yellow and red, of course. Hand drums in the corner and Jamaica on the walls.', "ירוק, צהוב ואדום, איך לא. תופי יד בפינה וג'מייקה על הקירות."] },
  { id: 'rock', name: ['Rock', 'רוק'], min: 25, max: 30, c: '#ff6a5e', img: '2017/10/rock-3.jpg', pos: '68%',
    text: ['Our biggest room, with a full stage, brick walls and slogans from half a century of rock.', 'החדר הגדול שלנו: במה, קירות לבנים וסיסמאות מהיסטוריית הרוק.'] },
  { id: 'samba', name: ['Samba', 'סמבה'], min: 15, max: 25, c: '#ffad42', img: '2017/10/samba-15.jpg', pos: '58%',
    text: ['Carnival colours, dancers on the walls, and a stage with a drum waiting on it.', 'צבעים של קרנבל, רקדנים על הקירות ובמה עם תוף שמחכה לכם.'] },
];
// Smallest room first, everywhere rooms are listed.
ROOMS.sort((a, b) => a.min - b.min || a.max - b.max);

const EVENTS = [
  { id: 'birthday', name: ['Birthday', 'יום הולדת'], text: ['Kids, teens or grown-ups, with your own cake and your own playlist.', 'לילדים, לנוער ולמבוגרים, עם העוגה שלכם והפלייליסט שלכם.'] },
  { id: 'hen', name: ['Bachelor or bachelorette party', 'מסיבת רווקים או רווקות'], text: ['One last night out before the ring goes on.', 'רגע לפני שעונדים את הטבעת.'] },
  { id: 'team', name: ['Team night', 'ערב גיבוש'], text: ['Hold the meeting, then hand your manager the microphone.', 'קודם הישיבה, אחר כך המיקרופון עובר למנהל.'] },
  { id: 'mitzvah', name: ['Bar or bat mitzvah', 'בר או בת מצווה'], text: ['A private room for the whole class.', 'חדר פרטי לכל הכיתה.'] },
  { id: 'army', name: ['Army send-off', 'מסיבת גיוס'], text: ['Get everyone together before enlistment day.', 'כל החברים יחד, רגע לפני הגיוס.'] },
  { id: 'big', name: ['The whole venue', 'כל המתחם'], text: ['For larger events, ask us about opening up all of BEAT.', 'לאירועים גדולים, דברו איתנו על פתיחת כל המתחם.'] },
];

// p: [shot, glass, bottle] for pours, or a single price. null = not sold that way.
const MENU = [
  { id: 'vodka', t: ['Vodka', 'וודקה'], parts: [{ rows: [
    { n: ['Russian Standard', 'רוסקי סטנדרט'], p: [14, 35, 200] },
    { n: ['Stoli Premium', 'סטולי פרימיום'], p: [14, 35, 200] },
    { n: ['Grey Goose', 'גרייגוס'], p: [21, 45, 250] },
    { n: ['Van Gogh, flavoured', 'ואן גוך בטעמים'], d: ['Açaí, double espresso, pineapple, melon, peach, forest fruits', 'אסאי, דאבל אספרסו, אננס, מלון, אפרסק, פירות יער'], p: [25, 45, 300] }] }] },
  { id: 'whisky', t: ['Whisky & cognac', 'וויסקי וקוניאק'], nav: ['Whisky', 'וויסקי'], parts: [
    { t: ['Whisky', 'וויסקי'], rows: [
      { n: ['Jameson', "ג'יימסון"], p: [15, 40, 220] },
      { n: ['Black Label', 'בלאק לייבל'], p: [21, 45, 270] },
      { n: ["Jack Daniel's", "ג'ק דניאלס"], p: [20, 40, 300] },
      { n: ['Gentleman Jack', "ג'נטלמן ג'ק"], p: [25, 50, 450] }] },
    { t: ['Cognac', 'קוניאק'], rows: [
      { n: ['Hennessy', 'הנסי'], p: [null, 49, 550] },
      { n: ['Rémy Martin VSOP', 'רמי מרטין VSOP'], p: [null, 75, 860] }] }] },
  { id: 'gin', t: ['Gin', "ג'ין"], parts: [{ rows: [
    { n: ["Gordon's", 'גורדונס'], p: [19, 41, 400] },
    { n: ["Hendrick's", 'הנדריקס'], p: [36, 75, 860] }] }] },
  { id: 'tequila', t: ['Tequila & rum', 'טקילה ורום'], parts: [
    { t: ['Tequila', 'טקילה'], rows: [
      { n: ['Jose Cuervo Gold', 'חוזה קווארבו גולד'], p: [15, 35, 520] },
      { n: ['Patrón Añejo', 'פטרון אנייחו'], p: [41, 84, 900] }] },
    { t: ['Rum', 'רום'], rows: [
      { n: ['Captain Morgan Spiced', 'קפטן מורגן מתובל'], p: [17, 35, 480] },
      { n: ['Bacardi White', 'בקרדי בהיר'], p: [17, 39, 540] }] }] },
  { id: 'aperitif', t: ['Aperitifs & liqueurs', 'אפריטיפים וליקרים'], nav: ['Aperitifs', 'אפריטיפים'], parts: [{ rows: [
    { n: ['Arak', 'ערק'], p: [12, 28, 180] },
    { n: ['Martini', 'מרטיני'], p: [null, 28, 280] },
    { n: ['Campari', 'קמפרי'], p: [16, 35, 380] },
    { n: ['Jägermeister', 'ייגרמייסטר'], p: [17, 36, 490] },
    { n: ['Fig liqueur', "ליקר פידג'"], p: [11, 25, 270] },
    { n: ['Drambuie', 'דרמבוי'], p: [21, 44, 500] }] }] },
  { id: 'wine', t: ['White wine', 'יין לבן'], nav: ['Wine', 'יין'], parts: [{ rows: [{ n: ['Blue Nun', 'בלו נאן'], p: [null, 45, 165] }] }] },
  { id: 'beer', t: ['Beer', 'בירה'], parts: [{ rows: [
    { n: ['Carlsberg', 'קרלסברג'], p: 25 }, { n: ['Heineken', 'היינקן'], p: 25 }, { n: ['Corona', 'קורונה'], p: 30 }] }] },
  { id: 'snacks', t: ['Soft drinks & snacks', 'שתייה קלה ונשנושים'], nav: ['Soft & snacks', 'קלה ונשנושים'], parts: [{ rows: [
    { n: ['Cola or Cola Zero', 'קולה או קולה זירו'], p: 12 }, { n: ['Energy drink', 'משקה אנרגיה'], p: 12 },
    { n: ['Mineral water', 'מים מינרליים'], p: 10 }, { n: ['Tea or black coffee', 'תה או קפה שחור'], p: 10 },
    { n: ['Nachos', "נאצ'וס"], p: 40 }] }] },
];

const SHOTS = [
  ['2017/09/gallery-5.jpg', ['A woman singing in front of the brick wall in the Rock room', 'אישה שרה מול קיר הלבנים בחדר הרוק']],
  ['2017/09/gallery-14.jpg', ['A couple singing on stage beside a drum kit', 'זוג שר על הבמה ליד מערכת תופים']],
  ['2017/10/2-1.jpg', ['A microphone on the stage of the Pop room', 'מיקרופון על הבמה בחדר הפופ']],
  ['2017/10/samba-9.jpg', ['Microphones and an ice bucket on the table', 'מיקרופונים ודלי קרח על השולחן']],
  ['2017/09/gallery-8.jpg', ['Friends singing together on green sofas', 'חברות שרות יחד על ספות ירוקות']],
  ['2017/09/gallery-13.jpg', ['A couple sharing one microphone', 'זוג חולק מיקרופון אחד']],
];

const HE = {
  skip: 'דילוג לתוכן',
  'nav.rooms': 'חדרים', 'nav.events': 'אירועים', 'nav.menu': 'תפריט', 'nav.gallery': 'גלריה', 'nav.contact': 'צור קשר',
  'hero.place': 'חדרי קריוקי פרטיים באשדוד', 'hero.l1': 'החדר שלכם.', 'hero.l2': 'הבמה שלכם.',
  book: 'הזמנת חדר', 'tour.short': 'סיור וירטואלי',
  'rooms.h': 'החדרים שלנו', 'rooms.p': 'שבעה חדרים, וכל אחד מעוצב סביב סגנון מוזיקה אחר. ספרו לנו כמה אתם, ונאיר את החדרים שמתאימים.',
  'rooms.size': 'כמה אתם?',
  'house.h': 'סוגרים את הדלת ושרים בקול.',
  'house.a': 'אף אחד לא שומע אתכם', 'house.a2': 'החדרים אטומים זה מזה, כך שגם הביישנים יכולים לשיר בשקט. או ברעש.',
  'house.b': 'מביאים אוכל מהבית', 'house.b2': 'הביאו איתכם או הזמינו משלוח למתחם. על הבר אנחנו אחראים.',
  'house.c': 'שירים בהמון שפות', 'house.c2': 'להיטים מכל הזמנים, עם מערכות סאונד, תאורה וקריוקי מקצועיות.',
  'house.d': 'מתאים לכל גיל', 'house.d2': 'ימי הולדת לילדים ומסיבות פרישה, באותם חדרים.',
  'tour.h': 'מסתובבים במקום עוד לפני שמזמינים', 'tour.btn': 'התחלת הסיור הווירטואלי',
  'events.h': 'מה חוגגים?', 'events.p': 'בחרו אירוע ונוסיף אותו לבקשה שלכם.', 'events.alt': 'קבוצה גדולה מצטלמת יחד באחד החדרים',
  'menu.h': 'מהבר שלנו', 'menu.p': 'המחירים בשקלים. תוספת ערבוב לכל משקה: 5 ₪.',
  'gallery.h': 'לילות ב-BEAT',
  'contact.h': 'הזמנת חדר', 'contact.p': 'מלאו את הפרטים ונכין לכם מייל מוכן לשליחה. ממהרים? התקשרו.',
  'f.name': 'שם', 'f.tel': 'טלפון', 'f.date': 'תאריך', 'f.guests': 'מספר אורחים', 'f.room': 'חדר', 'f.event': 'אירוע', 'f.msg': 'משהו נוסף שכדאי שנדע?', 'f.send': 'פתיחת מייל עם הבקשה',
  addr: 'היהלומים 19, אשדוד', 'hours.h': 'שעות פתיחה', 'hours.a': 'ראשון עד רביעי', 'hours.b': 'חמישי ושישי', 'hours.c': 'שבת',
  'hours.note': 'השעות בכפוף להזמנות, כדאי להתקשר לפני שמגיעים.',
};
const EN = {};
$$('[data-i18n]').forEach(el => { EN[el.dataset.i18n] = el.textContent; });
$$('[data-i18n-alt]').forEach(el => { EN[el.dataset.i18nAlt] = el.alt; });

const UI = {
  title: ['BEAT | Private karaoke rooms in Ashdod', 'BEAT | חדרי קריוקי פרטיים באשדוד'],
  guests: ['guests', 'אורחים'], bookRoom: ['Book this room', 'הזמנת החדר הזה'], look: ['Look around in 360°', 'סיור 360° בחדר'],
  shot: ['Shot', "צ'ייסר"], glass: ['Glass', 'מנה'], bottle: ['Bottle', 'בקבוק'], drink: ['Drink', 'משקה'], price: ['Price', 'מחיר'],
  anyRoom: ['Help me choose', 'עזרו לי לבחור'], noEvent: ['Just a night out', 'סתם ערב כיף'],
  none: ["That's more than one room holds. Ask us about the whole venue.", 'זה יותר ממה שחדר אחד מכיל. דברו איתנו על כל המתחם.'],
  fits: ['Fits you: ', 'מתאים לכם: '], close: ['Closest fit: ', 'הכי קרוב: '],
  eName: ['Enter your name.', 'הזינו שם.'], eTel: ['Enter a phone number with at least 9 digits.', 'הזינו מספר טלפון עם 9 ספרות לפחות.'],
  sent: ["Your email app should be open. Press send there to finish. If nothing opened, call 08-643-8093.", 'אפליקציית המייל אמורה להיפתח. לחצו שם על שליחה כדי לסיים. אם לא נפתח דבר, התקשרו 08-643-8093.'],
  subject: ['Room request', 'בקשה להזמנת חדר'],
  navLabel: ['Menu', 'תפריט ניווט'],
};

/* ---------- State ---------- */
let L = document.documentElement.lang === 'he' ? 1 : 0;
let open = ROOMS[0].id;
let sizeTouched = false;
let drinks = MENU[0].id;
const t = pair => pair[L];

/* ---------- Render ---------- */
function renderRooms() {
  $('#stage').innerHTML = ROOMS.map(r => `
    <article class="room" data-id="${r.id}" style="--c:${r.c};--pos:${r.pos}">
      <img src="${PHOTOS + r.img}" alt="" decoding="async">
      <button class="room-btn" type="button" aria-expanded="false">
        <span class="room-name">${t(r.name)}</span>
        <span class="room-cap"><bdi dir="ltr">${r.min}–${r.max}</bdi> ${t(UI.guests)}</span>
      </button>
      <div class="room-info">
        <h3 tabindex="-1">${t(r.name)}</h3>
        <p class="room-cap"><bdi dir="ltr">${r.min}–${r.max}</bdi> ${t(UI.guests)}</p>
        <p>${t(r.text)}</p>
        <a class="btn" href="#contact" data-room="${r.id}">${t(UI.bookRoom)}</a>
        <button class="look" type="button" data-tour="${r.id}">${t(UI.look)}</button>
      </div>
    </article>`).join('');
  showRoom(open);
}
function showRoom(id) {
  open = id;
  $$('.room').forEach(el => {
    const on = el.dataset.id === id;
    el.classList.toggle('open', on);
    $('.room-btn', el).setAttribute('aria-expanded', on);
  });
}
// Rooms whose range contains n; otherwise the smallest room that still holds everyone.
function roomsFor(n) {
  const exact = ROOMS.filter(r => n >= r.min && n <= r.max);
  if (exact.length) return { list: exact, exact: true };
  const cap = Math.min(...ROOMS.filter(r => r.max >= n).map(r => r.max));
  return { list: ROOMS.filter(r => r.max === cap), exact: false };
}
function updateSize() {
  const n = +$('#size').value;
  $('#size-out').textContent = n;
  if (!sizeTouched) return;
  const { list, exact } = roomsFor(n);
  $$('.room').forEach(el => {
    const fit = list.some(r => r.id === el.dataset.id);
    el.classList.toggle('fit', fit);
    el.classList.toggle('off', !fit);
  });
  $('#size-msg').textContent = list.length ? t(exact ? UI.fits : UI.close) + list.map(r => t(r.name)).join(', ') : t(UI.none);
  if (list.length && !list.some(r => r.id === open)) showRoom(list[0].id);
}
function renderEvents() {
  $('#event-list').innerHTML = EVENTS.map(e => `<li><a href="#contact" data-event="${e.id}"><strong>${t(e.name)}</strong><span>${t(e.text)}</span></a></li>`).join('');
}
function renderMenu() {
  const heads = [UI.shot, UI.glass, UI.bottle];
  const part = (g, m) => {
    const pours = Array.isArray(m.rows[0].p);
    const sold = i => m.rows.some(r => r.p[i] != null);
    return `<table class="${pours ? 'pours' : 'single'}">
      <caption class="${m.t ? '' : 'sr'}">${t(m.t || g.t)}</caption>
      <thead class="${pours ? '' : 'sr'}"><tr><th scope="col"><span class="sr">${t(UI.drink)}</span></th>${
        pours ? heads.map((x, i) => sold(i) ? `<th scope="col">${t(x)}</th>` : '<td></td>').join('') : `<th scope="col">${t(UI.price)}</th>`}</tr></thead>
      <tbody>${m.rows.map(r => `<tr><th scope="row">${t(r.n)}${r.d ? `<small>${t(r.d)}</small>` : ''}</th>${
        (pours ? r.p : [r.p]).map(p => `<td>${p ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  };
  const src = g => `images/menu/${g.id}.webp`;
  $('#menu-photo').innerHTML = MENU.map(g => `<img src="${src(g)}" alt="" width="1024" height="1536" loading="lazy" data-g="${g.id}">`).join('');
  $('#menu-nav').innerHTML = MENU.map(g => `<button type="button" role="tab" id="mt-${g.id}" aria-controls="menu-${g.id}" data-g="${g.id}">${t(g.nav || g.t)}</button>`).join('');
  $('#menu-list').innerHTML = MENU.map(g => `
    <div class="pour" id="menu-${g.id}" data-g="${g.id}" role="tabpanel" aria-labelledby="mt-${g.id}">
      <header><img src="${src(g)}" alt="" width="1024" height="1536" loading="lazy"><h3>${t(g.t)}</h3></header>
      ${g.parts.map(m => part(g, m)).join('')}
    </div>`).join('');
  showDrinks(drinks);
}
// One category at a time, so the menu never stands between a visitor and the rest of the page.
function showDrinks(id) {
  drinks = id;
  $$('#menu-photo img, .pour').forEach(el => el.classList.toggle('on', el.dataset.g === id));
  const nav = $('#menu-nav');
  $$('button', nav).forEach(b => {
    const on = b.dataset.g === id;
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    if (on) nav.scrollBy({ left: b.getBoundingClientRect().left + b.offsetWidth / 2 - nav.getBoundingClientRect().left - nav.clientWidth / 2, behavior: 'smooth' });
  });
}
function renderSelects() {
  const fill = (sel, first, items) => {
    const v = sel.value;
    sel.innerHTML = `<option value="">${t(first)}</option>` + items.map(i => `<option value="${i.id}">${t(i.name)}</option>`).join('');
    sel.value = v;
  };
  fill($('#f-room'), UI.anyRoom, ROOMS);
  fill($('#f-event'), UI.noEvent, EVENTS);
}
function applyLang() {
  const he = L === 1, root = document.documentElement;
  root.lang = he ? 'he' : 'en';
  root.dir = he ? 'rtl' : 'ltr';
  document.title = t(UI.title);
  $$('[data-i18n]').forEach(el => { el.textContent = (he ? HE : EN)[el.dataset.i18n]; });
  $$('[data-i18n-alt]').forEach(el => { el.alt = (he ? HE : EN)[el.dataset.i18nAlt]; });
  const b = $('#lang');
  b.textContent = he ? 'English' : 'עברית';
  b.lang = he ? 'en' : 'he';
  $('#burger').setAttribute('aria-label', t(UI.navLabel));
  renderRooms(); renderEvents(); renderMenu(); renderSelects(); updateSize();
  $('#shots').innerHTML = SHOTS.map(([src, alt]) => `<figure><img src="${PHOTOS + src}" alt="${t(alt)}" loading="lazy"></figure>`).join('');
  $$('.err').forEach(e => { e.textContent = ''; });
  $$('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
  $('#form-status').textContent = '';
}

/* ---------- Behaviour ---------- */
$$('[data-photo]').forEach(i => { i.src = PHOTOS + i.dataset.photo; });
applyLang();

$('#lang').addEventListener('click', () => {
  L = L ? 0 : 1;
  try { localStorage.setItem('beat-lang', L ? 'he' : 'en'); } catch (e) {}
  const u = new URL(location); u.searchParams.delete('lang'); history.replaceState(null, '', u);
  applyLang();
});

const header = $('.site-header');
const onScroll = () => header.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const setNav = on => { header.classList.toggle('open', on); $('#burger').setAttribute('aria-expanded', on); };
$('#burger').addEventListener('click', () => setNav(!header.classList.contains('open')));
$('#nav').addEventListener('click', () => setNav(false));
addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });

$('#stage').addEventListener('click', e => {
  const btn = e.target.closest('.room-btn');
  if (!btn) return;
  const room = btn.closest('.room');
  showRoom(room.dataset.id);
  $('h3', room).focus({ preventScroll: true });
});
$('#menu-nav').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) showDrinks(b.dataset.g);
});
$('#menu-nav').addEventListener('keydown', e => {
  const step = { ArrowRight: L ? -1 : 1, ArrowLeft: L ? 1 : -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const i = MENU.findIndex(g => g.id === drinks);
  showDrinks(MENU[(i + step + MENU.length) % MENU.length].id);
  $('#mt-' + drinks).focus({ preventScroll: true });
});
$('#size').addEventListener('input', () => { sizeTouched = true; updateSize(); });

document.addEventListener('click', e => {
  const room = e.target.closest('[data-room]'), ev = e.target.closest('[data-event]');
  if (room) $('#f-room').value = room.dataset.room;
  if (ev) $('#f-event').value = ev.dataset.event;
  if ((room || ev) && sizeTouched) $('#f-guests').value = $('#size').value;
});

// Dates and "today" follow the venue's clock, not the visitor's.
const dateParts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(p => [p.type, p.value]));
const today = `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
$('#f-date').min = today;
$$('.hours tr').forEach(r => r.classList.toggle('today', r.dataset.days.includes(new Date(today + 'T12:00:00Z').getUTCDay())));

$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target.elements;
  const check = (input, ok, msg) => {
    if (ok) input.removeAttribute('aria-invalid'); else input.setAttribute('aria-invalid', 'true');
    $('#e-' + input.name).textContent = ok ? '' : t(msg);
    return ok;
  };
  const okName = check(f.name, f.name.value.trim() !== '', UI.eName);
  const okTel = check(f.tel, f.tel.value.replace(/\D/g, '').length >= 9, UI.eTel);
  if (!okName || !okTel) { (okName ? f.tel : f.name).focus(); return; }
  const lab = id => $(`label[for=${id}]`).textContent;
  const sel = s => s.options[s.selectedIndex].text;
  const body = [
    [lab('f-name'), f.name.value.trim()], [lab('f-tel'), f.tel.value.trim()], [lab('f-date'), f.date.value],
    [lab('f-guests'), f.guests.value], [lab('f-room'), sel(f.room)], [lab('f-event'), sel(f.event)], ['', f.msg.value.trim()],
  ].filter(r => r[1]).map(r => (r[0] ? r[0] + ': ' : '\n') + r[1]).join('\n');
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('BEAT: ' + t(UI.subject))}&body=${encodeURIComponent(body)}`;
  $('#form-status').textContent = t(UI.sent);
});
