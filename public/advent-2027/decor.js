/* HOLYSTUDIO AI-адвент · декор сцен і поява при скролі
   Кожна .scn має data-dec="valance lights beams bokeh snow floor" і data-sparks="N" */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STAR = '<svg viewBox="0 0 40 40"><path d="M20 0C21 12 28 19 40 20 28 21 21 28 20 40 19 28 12 21 0 20 12 19 19 12 20 0Z"/></svg>';

  // детермінований «рандом», щоб декор не стрибав між перезавантаженнями
  function rng(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }

  function el(cls, html) { var d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); if (html) d.innerHTML = html; return d; }

  function lights(r) {
    // гірлянда з провисаннями: дріт у SVG + лампочки в %
    var swags = 4, depth = 34, top = 8, wrap = el('dec-lights');
    var d = '';
    for (var s = 0; s < swags; s++) {
      var x0 = s * 1000 / swags, x1 = (s + 1) * 1000 / swags, xm = (x0 + x1) / 2;
      d += (s ? '' : 'M' + x0 + ' ' + top) + ' Q' + xm + ' ' + (top + depth * 2) + ' ' + x1 + ' ' + top;
    }
    wrap.innerHTML = '<svg class="wire" viewBox="0 0 1000 90" preserveAspectRatio="none"><path d="' + d + '"/></svg>';
    var colors = ['gold', 'warm', 'red', 'warm', 'green', 'gold', 'warm', 'blue'];
    var per = 7, i = 0;
    for (s = 0; s < swags; s++) {
      for (var j = 0; j < per; j++) {
        var u = (j + .5) / per, x = (s + u) / swags * 100;
        var y = top + 4 * u * (1 - u) * depth; // та сама квадратична крива, що й дріт
        var b = document.createElement('i');
        b.className = 'bulb ' + colors[i % colors.length];
        b.style.left = x + '%'; b.style.top = y + 'px';
        b.style.setProperty('--rot', ((u - .5) * -40).toFixed(1) + 'deg');
        b.style.animationDelay = (r() * 4).toFixed(2) + 's';
        wrap.appendChild(b); i++;
      }
    }
    return wrap;
  }

  function bokeh(r, theme) {
    var w = el('dec-bokeh'), pal = theme === 'blue' ? ['255,226,170', '170,200,255', '255,255,255'] :
      theme === 'green' ? ['255,226,170', '255,140,120', '200,255,220'] : ['255,226,170', '255,180,140', '255,240,210'];
    for (var k = 0; k < 14; k++) {
      var b = document.createElement('i'), side = k % 2 ? r() * 22 : 78 + r() * 22, s = 14 + r() * 70;
      b.style.left = side + '%'; b.style.top = (r() * 92) + '%';
      b.style.width = b.style.height = s + 'px';
      b.style.setProperty('--c', pal[k % pal.length]);
      b.style.setProperty('--o', (.18 + r() * .4).toFixed(2));
      b.style.animationDelay = (-r() * 14).toFixed(2) + 's';
      b.style.animationDuration = (10 + r() * 10).toFixed(1) + 's';
      w.appendChild(b);
    }
    return w;
  }

  function sparks(r, n) {
    var f = document.createDocumentFragment();
    for (var k = 0; k < n; k++) {
      var s = document.createElement('span'), left = k % 2 ? 2 + r() * 12 : 86 + r() * 12;
      s.className = 'spark'; s.setAttribute('aria-hidden', 'true');
      s.style.left = left + '%'; s.style.top = (6 + r() * 86) + '%';
      var size = k === 0 ? 44 : 12 + r() * 22;
      s.style.width = s.style.height = size + 'px';
      s.style.animationDelay = (r() * 4).toFixed(2) + 's';
      s.innerHTML = STAR; f.appendChild(s);
    }
    return f;
  }

  document.querySelectorAll('.scn').forEach(function (scn, idx) {
    var r = rng(idx * 97 + 13), dec = (scn.getAttribute('data-dec') || '').split(/\s+/), theme = scn.getAttribute('data-theme');
    var first = scn.firstElementChild;
    function add(node) { scn.insertBefore(node, first); }
    if (dec.indexOf('beams') > -1) {
      add(el('dec-beam l')); add(el('dec-beam r'));
    }
    if (dec.indexOf('bokeh') > -1) add(bokeh(r, theme));
    if (dec.indexOf('snow') > -1) add(el('dec-snow'));
    if (dec.indexOf('floor') > -1) add(el('dec-floor'));
    if (dec.indexOf('valance') > -1) add(el('dec-valance', '<i></i>'));
    if (dec.indexOf('lights') > -1) add(lights(r));
    add(sparks(r, +(scn.getAttribute('data-sparks') || 0)));
  });

  /* поява при скролі */
  var els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        var i = Array.prototype.indexOf.call(e.target.parentNode.children, e.target);
        var step = e.target.parentNode.classList.contains('steps') ? 260 : 70;
        e.target.style.transitionDelay = Math.min(i, 6) * step + 'ms';
        e.target.classList.add('in');
        // після появи прибираємо затримку, щоб hover реагував одразу
        setTimeout(function (t) { t.style.transitionDelay = ''; }, 1200 + Math.min(i, 6) * step, e.target);
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  els.forEach(function (e) { io.observe(e); });
})();
