/* =====================================================================
   AI-АДВЕНТ HOLYSTUDIO · віконця адвент-календаря
   Стиль «Оксамитове Різдво»: подарунки в стрічках і будиночки.
   Без бібліотек. Працює в будь-якому сайті (HTML, React, Next, Vue…).

   Підключення (порядок важливий):
     1) advent-windows.css у head
     2) порожній контейнер  div id="advent"  там, де мають бути віконця
     3) скрипти advent-config.js, потім advent-windows.js
     4) запуск:
       AdventWindows.mount(document.getElementById('advent'), {
         config: window.ADVENT_CONFIG,
         onOpen: function (day, data) { показати подарунок дня }   — необовʼязково
       });

   Якщо onOpen не передати — відкриється вбудоване вікно з подарунком.
   Також на контейнері спрацьовує подія 'advent:open' (detail: {day, data}).
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- кольори (збігаються з дизайн-системою «Оксамитове Різдво») ---------- */
  var PAL = {
    red:   { l: '#e0485a', m: '#b81d2c', d: '#7d0f1c' },
    wine:  { l: '#9a2333', m: '#6e0f1a', d: '#3c0a10' },
    green: { l: '#3f8a60', m: '#1f5c3d', d: '#0e2a1c' },
    cream: { l: '#ffffff', m: '#f7eedb', d: '#cdb995' },
    gold:  { l: '#fff2c9', m: '#e6c37a', d: '#a9823c' }
  };
  var INK = '#2a0c12';
  var SNOW = '#fff6e6';
  var SNOW_SH = '#e6d6b8';

  var MONTH_GEN = ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];

  /* ---------- піксельна графіка: карта символів → SVG ---------- */
  function pixelSVG(rows, colors, cls) {
    var h = rows.length, w = rows[0].length, out = '';
    for (var y = 0; y < h; y++) {
      var x = 0;
      while (x < w) {
        var ch = rows[y][x];
        if (ch === '.' || !colors[ch]) { x++; continue; }
        var x0 = x;
        while (x < w && rows[y][x] === ch) x++;
        out += '<rect x="' + x0 + '" y="' + y + '" width="' + (x - x0) + '" height="1" fill="' + colors[ch] + '"/>';
      }
    }
    return '<svg class="' + cls + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true" focusable="false">' + out + '</svg>';
  }
  function mirror(half, center) {
    return half.map(function (r, i) {
      return r + (center ? center[i] : '') + r.split('').reverse().join('');
    });
  }

  /* бант: ліва половина + центр, дзеркалиться */
  var BOW = mirror([
    '..ooo....',
    '.ollmo...',
    'olllmmo..',
    'oll..mmoo',
    'olm...mok',
    'olm..mmok',
    'ommmmmmok',
    '.oooooooo',
    '......omk',
    '.....omk.',
    '....omko.',
    '....ooo..'
  ], ['.', '.', '.', 'o', 'k', 'l', 'k', 'o', 'o', '.', '.', '.']);

  var LOCK = [
    '..oooo..',
    '.osssso.',
    '.os..so.',
    '.os..so.',
    'oooooooo',
    'ollggggo',
    'oggooggo',
    'ogggoggo',
    'oooooooo'
  ];

  var WREATH = [
    '..ggg..',
    '.gdydg.',
    'gd...dg',
    'gy...yg',
    'gd...dg',
    '.gdrdg.',
    '..rrr..',
    '.r.r.r.'
  ];

  var DOORWAY = [
    '..ffff..',
    '.fwwwwf.',
    'fwwhhwwf',
    'fwhhhhwf',
    'fwhhhhwf',
    'fwwhhwwf',
    'fwwwwwwf',
    'fwwwwwwf',
    'fwwwwwwf',
    'gggggggg'
  ];
  var DOOR = [
    '.dddd.',
    'dddddd',
    'dlddld',
    'dlddld',
    'dlddld',
    'dldkld',
    'dlddld',
    'dddddd'
  ];

  var SPARK = [
    '..y..',
    '..y..',
    'yywyy',
    '..y..',
    '..y..'
  ];

  /* дах будиночка: 22 пікселі завширшки, сходинками, зі снігом і бурульками */
  function roofRows(chimney) {
    var W = 22, R = 11, rows = [];
    for (var r = 0; r < R + 2; r++) rows.push(new Array(W).fill('.'));
    if (chimney) {                       // димар позаду даху
      for (var cy = 1; cy <= 6; cy++) for (var cx = 15; cx <= 17; cx++) rows[cy][cx] = (cy === 1) ? 's' : (cy % 2 ? 'b' : 'c');
      rows[0][15] = rows[0][16] = rows[0][17] = 's';
    }
    for (r = 0; r < R; r++) {
      var a = 10 - r, b = 11 + r;
      for (var x = a; x <= b; x++) {
        var ch = (r % 3 === 2) ? 'd' : 'm';   // смужки черепиці
        if (r < 2) ch = 's';                    // сніговий ковпак
        if (x === a || x === b) ch = 's';       // сніг по краю сходинок
        if ((x === a + 1 || x === b - 1) && r % 2 === 0 && r > 1) ch = 's';
        if (r === R - 1) ch = (x % 2 ? 'm' : 'd');
        rows[r][x] = ch;
      }
    }
    [1, 2, 5, 8, 11, 13, 16, 19, 20].forEach(function (x) { rows[R][x] = 'i'; });   // бурульки
    [2, 8, 13, 19].forEach(function (x) { rows[R + 1][x] = 'i'; });
    return rows.map(function (r) { return r.join(''); });
  }

  /* ---------- час за Києвом ---------- */
  function tzOffsetMs(date, tz) {
    var p = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
    var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return asUTC - Math.floor(date.getTime() / 1000) * 1000;
  }
  function zonedTime(y, m, d, h, tz) {
    var guess = Date.UTC(y, m - 1, d, h, 0, 0);
    var off = tzOffsetMs(new Date(guess), tz);
    var t = guess - off;
    var off2 = tzOffsetMs(new Date(t), tz);       // на випадок переходу на літній/зимовий час
    return new Date(guess - off2);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtLeft(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
    s -= d * 86400;
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return (d > 0 ? d + ' ДН ' : '') + pad(h) + ':' + pad(m) + ':' + pad(sec);
  }

  /* ---------- localStorage (з захистом, якщо недоступний) ---------- */
  function loadOpened(key) {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { return []; }
  }
  function saveOpened(key, arr) {
    try { localStorage.setItem(key, JSON.stringify(arr)); } catch (e) { /* без збереження */ }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- узгодження кольорів ---------- */
  var PATTERNS = ['dots', 'stripes', 'snow', 'check', 'plain'];
  function resolveLook(d, look, i) {
    var kind = d.finale ? 'box' : (look === 'gifts' ? 'box' : look === 'houses' ? 'house' : (d.kind || 'box'));
    var color = PAL[d.color] ? d.color : 'red';
    var accent = PAL[d.accent] ? d.accent : 'gold';
    if (kind === 'house') {
      if (accent === 'cream' || accent === color) accent = (color === 'red' || color === 'wine') ? 'green' : 'red';
      if ((color === 'red' && accent === 'wine') || (color === 'wine' && accent === 'red')) accent = 'green';
    } else {
      if (accent === color) accent = color === 'gold' ? 'red' : 'gold';
    }
    return {
      kind: kind, color: color, accent: accent,
      pattern: d.pattern || PATTERNS[i % PATTERNS.length],
      chimney: d.chimney != null ? !!d.chimney : (i % 2 === 0)
    };
  }

  /* ---------- розмітка одного віконця ---------- */
  function tileHTML(d, v, cfg) {
    var num = pad(d.day);
    var date = d.day + ' ' + MONTH_GEN[cfg.month - 1];
    var A = PAL[v.accent], C = PAL[v.color];
    var lock = pixelSVG(LOCK, { o: INK, s: '#c9a258', g: '#e6c37a', l: '#fff2c9' }, 'aw-lock');
    var spark = pixelSVG(SPARK, { y: '#ffe3a3', w: '#ffffff' }, 'aw-spark');
    var sparks = '<span class="aw-sparks" aria-hidden="true"><i>' + spark + '</i><i>' + spark + '</i><i>' + spark + '</i></span>';
    var label = d.finale ? '<span class="aw-label">сюрприз</span>' : '';
    var tag =
      '<span class="aw-tag"><b class="aw-num">' + num + '</b>' + label +
      '<span class="aw-date">' + (d.finale ? '25 ' + MONTH_GEN[cfg.month - 1] + ' · на Різдво' : date) + '</span></span>';

    var art;
    if (v.kind === 'box') {
      var bow = pixelSVG(BOW, { o: A.d, m: A.m, l: A.l, k: A.m }, 'aw-bow');
      art =
        '<span class="aw-beam" aria-hidden="true"></span>' +
        '<span class="aw-body"><i class="aw-rib aw-rib-v"></i><i class="aw-rib aw-rib-h"></i><i class="aw-glow"></i></span>' +
        '<span class="aw-lid"><i class="aw-rib aw-rib-v"></i></span>' +
        bow + tag + sparks +
        (d.finale ? '<img class="aw-pile aw-pile-l" src="' + cfg.assets + 'gift-red.png" alt=""><img class="aw-pile aw-pile-l2" src="' + cfg.assets + 'gift-silver.png" alt=""><img class="aw-pile aw-pile-r" src="' + cfg.assets + 'gift-gold.png" alt=""><img class="aw-pile aw-pile-r2" src="' + cfg.assets + 'gift-red.png" alt="">' : '');
    } else {
      var roof = pixelSVG(roofRows(v.chimney), {
        m: A.m, d: A.d, s: SNOW, i: SNOW_SH, b: '#c29a50', c: '#8f6a2e'
      }, 'aw-roof');
      var wreathColors = v.accent === 'green'
        ? { g: '#e6c37a', d: '#b08a43', y: '#fff2c9', r: '#c8283a' }
        : { g: '#2f7a52', d: '#1b5236', y: '#e6c37a', r: '#d23243' };
      var wreath = pixelSVG(WREATH, wreathColors, 'aw-wreath');
      var doorway = pixelSVG(DOORWAY, { f: '#e6c37a', g: '#a9823c', w: '#f2b95a', h: '#ffe9b0' }, 'aw-doorway-svg');
      var panel = pixelSVG(DOOR, { d: A.m, l: A.d, k: '#ffe3a3' }, 'aw-door-svg');
      art =
        '<span class="aw-facade">' +
          '<i class="aw-win aw-win-l"></i><i class="aw-win aw-win-r"></i>' +
          '<span class="aw-doorway">' + doorway +
            '<img class="aw-doorgift" src="' + cfg.assets + 'gift-gold.png" alt="">' +
            '<span class="aw-door">' + panel + wreath + '</span>' +
          '</span>' +
        '</span>' +
        roof + tag + sparks;
    }
    return '<span class="aw-rays" aria-hidden="true"></span><span class="aw-art">' + art + '</span>' + lock +
      '<span class="aw-chip" aria-hidden="true"></span>';
  }

  /* ---------- вбудоване вікно подарунка ---------- */
  function ensureModal(cfg) {
    var m = document.querySelector('dialog.aw-modal');
    if (m) return m;
    m = document.createElement('dialog');
    m.className = 'aw-modal';
    m.setAttribute('aria-labelledby', 'aw-modal-title');
    m.innerHTML =
      '<div class="aw-modal-card">' +
        '<button class="aw-modal-x" type="button" aria-label="Закрити">' +
          pixelSVG(['o...o', '.o.o.', '..o..', '.o.o.', 'o...o'], { o: INK }, '') +
        '</button>' +
        '<div class="aw-modal-num"></div>' +
        '<p class="aw-modal-date"></p>' +
        '<h3 class="aw-modal-title" id="aw-modal-title"></h3>' +
        '<p class="aw-modal-text"></p>' +
        '<a class="aw-btn" target="_blank" rel="noopener">ЗАБРАТИ ПОДАРУНОК</a>' +
        '<p class="aw-modal-next"></p>' +
      '</div>';
    document.body.appendChild(m);
    m.querySelector('.aw-modal-x').addEventListener('click', function () { m.close(); });
    m.addEventListener('click', function (e) { if (e.target === m) m.close(); });
    return m;
  }
  function showModal(d, cfg, nextText) {
    var m = ensureModal(cfg);
    m.querySelector('.aw-modal-num').innerHTML = '<span>' + pad(d.day) + '</span>';
    m.querySelector('.aw-modal-date').textContent = (d.day + ' ' + MONTH_GEN[cfg.month - 1]).toUpperCase();
    m.querySelector('.aw-modal-title').textContent = (d.title || 'Подарунок дня').toUpperCase();
    m.querySelector('.aw-modal-text').textContent = d.text || 'тут зʼявиться назва та короткий опис подарунка.';
    var btn = m.querySelector('.aw-btn');
    var url = d.url || cfg.fallbackUrl;
    if (url) { btn.href = url; btn.removeAttribute('aria-disabled'); }
    else { btn.removeAttribute('href'); btn.setAttribute('aria-disabled', 'true'); }
    m.querySelector('.aw-modal-next').textContent = nextText || '';
    if (typeof m.showModal === 'function') m.showModal(); else m.setAttribute('open', '');
  }

  /* ---------- підказка для закритого віконця ---------- */
  var toastTimer;
  function toast(text) {
    var t = document.querySelector('.aw-toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'aw-toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 2800);
  }

  /* =====================================================================
     mount
     ===================================================================== */
  function mount(root, opts) {
    opts = opts || {};
    var cfg = Object.assign({ assets: '/advent/assets/img/', look: 'mix', openHour: 12, timeZone: 'Europe/Kyiv', month: 12, year: 2026 }, opts.config || window.ADVENT_CONFIG || {});
    var nowFn = opts.now || function () {
      // перевірка будь-якої дати: ?advent-now=2026-12-08T13:00 (працює лише коли allowTestDate: true)
      var q = cfg.allowTestDate ? new URLSearchParams(location.search).get('advent-now') : null;
      var t = q ? new Date(q + (q.length <= 16 ? ':00+02:00' : '')) : null;
      return t && !isNaN(t) ? t : new Date();
    };
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var opened = loadOpened(cfg.storageKey || 'advent-opened');
    var tiles = [];
    var unlock = {};
    cfg.days.forEach(function (d) { unlock[d.day] = zonedTime(cfg.year, cfg.month, d.day, cfg.openHour, cfg.timeZone).getTime(); });

    root.classList.add('aw-grid');
    root.setAttribute('role', 'list');

    function render() {
      root.innerHTML = '';
      tiles = cfg.days.map(function (d, i) {
        var v = resolveLook(d, cfg.look, i);
        var el = document.createElement('button');
        el.type = 'button';
        el.className = 'aw aw--' + v.kind + (d.finale ? ' aw--finale' : '');
        el.setAttribute('role', 'listitem');
        el.dataset.day = d.day;
        el.dataset.color = v.color;
        el.dataset.accent = v.accent;
        el.dataset.pattern = v.pattern;
        el.innerHTML = tileHTML(d, v, cfg);
        el.addEventListener('click', function () { onClick(d, el); });
        root.appendChild(el);
        return { d: d, el: el };
      });
      update();
    }

    function stateOf(d, now) {
      var t = unlock[d.day];
      if (now < t) return 'locked';
      var next = unlock[d.day + 1];
      var isLast = !next;
      if ((next && now < next) || (isLast && now < t + 86400000)) return 'today';
      return 'past';
    }

    function nextLocked(now) {
      for (var i = 0; i < cfg.days.length; i++) if (now < unlock[cfg.days[i].day]) return cfg.days[i];
      return null;
    }

    function update() {
      var now = nowFn().getTime();
      var nl = nextLocked(now);
      tiles.forEach(function (t) {
        var s = stateOf(t.d, now);
        var isOpened = opened.indexOf(t.d.day) > -1 && s !== 'locked';
        var el = t.el;
        el.classList.toggle('is-locked', s === 'locked');
        el.classList.toggle('is-today', s === 'today');
        el.classList.toggle('is-past', s === 'past');
        el.classList.toggle('is-opened', isOpened);
        el.classList.toggle('is-next', !!nl && nl.day === t.d.day);
        var chip = el.querySelector('.aw-chip');
        var date = t.d.day + ' ' + MONTH_GEN[cfg.month - 1];
        if (s === 'today') chip.textContent = 'СЬОГОДНІ';
        else if (nl && nl.day === t.d.day) chip.innerHTML = '<span class="aw-chip-pre">ЩЕ </span>' + fmtLeft(unlock[t.d.day] - now);
        else chip.textContent = '';
        el.setAttribute('aria-label',
          s === 'locked' ? date + ': відкриється о ' + pad(cfg.openHour) + ':00'
          : (isOpened ? date + ': подарунок відкрито, подивитися ще раз' : date + ': відкрити подарунок'));
        el.setAttribute('aria-disabled', s === 'locked' ? 'true' : 'false');
      });
    }

    function nextText(day) {
      var nd = cfg.days.filter(function (x) { return x.day === day + 1; })[0];
      if (!nd) return 'з Різдвом! усі подарунки лишаються з тобою';
      var now = nowFn().getTime();
      if (now >= unlock[nd.day]) return 'наступне віконце вже відкрите';
      return 'наступне віконце — ' + nd.day + ' ' + MONTH_GEN[cfg.month - 1] + ' о ' + pad(cfg.openHour) + ':00';
    }

    function fire(d) {
      root.dispatchEvent(new CustomEvent('advent:open', { detail: { day: d.day, data: d }, bubbles: true }));
      if (typeof opts.onOpen === 'function') opts.onOpen(d.day, d);
      else showModal(d, cfg, nextText(d.day));
    }

    function onClick(d, el) {
      if (el.classList.contains('is-locked')) {
        el.classList.remove('is-shake'); void el.offsetWidth; el.classList.add('is-shake');
        toast('віконце ' + pad(d.day) + ' відкриється ' + d.day + ' ' + MONTH_GEN[cfg.month - 1] + ' о ' + pad(cfg.openHour) + ':00');
        return;
      }
      if (el.classList.contains('is-opened') || el.classList.contains('is-opening')) {
        if (!el.classList.contains('is-opening')) fire(d);
        return;
      }
      if (opened.indexOf(d.day) < 0) { opened.push(d.day); saveOpened(cfg.storageKey || 'advent-opened', opened); }
      if (reduce) { el.classList.add('is-opened'); fire(d); return; }
      el.classList.add('is-opening');
      setTimeout(function () {
        el.classList.remove('is-opening');
        el.classList.add('is-opened');
        fire(d);
      }, 950);
    }

    render();
    var timer = setInterval(update, 1000);

    return {
      refresh: update,
      setLook: function (look) { cfg.look = look; render(); },
      setNow: function (fn) { nowFn = fn; update(); },
      resetOpened: function () { opened = []; saveOpened(cfg.storageKey || 'advent-opened', opened); render(); },
      destroy: function () { clearInterval(timer); root.innerHTML = ''; }
    };
  }

  window.AdventWindows = { mount: mount };
})();
