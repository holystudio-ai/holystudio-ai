(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Предметы можно двигать мышью ----------
     На тач-экранах отключено, чтобы не мешать прокрутке. */
  $$('[data-drag]').forEach((item) => {
    let start = null;

    item.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button) return;
      if (event.target.closest('a[href], button')) return;
      start = {
        x: event.clientX - Number(item.dataset.x || 0),
        y: event.clientY - Number(item.dataset.y || 0),
      };
      item.setPointerCapture(event.pointerId);
      item.classList.add('is-dragging');
    });

    item.addEventListener('pointermove', (event) => {
      if (!start) return;
      item.dataset.x = event.clientX - start.x;
      item.dataset.y = event.clientY - start.y;
      item.style.translate = `${item.dataset.x}px ${item.dataset.y}px`;
    });

    const stop = () => {
      start = null;
      item.classList.remove('is-dragging');
    };
    item.addEventListener('pointerup', stop);
    item.addEventListener('pointercancel', stop);
    item.addEventListener('dragstart', (event) => event.preventDefault());
  });

  /* ---------- Ошибки: кнопка «це про мене» ---------- */
  $$('[data-error-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const active = button.closest('[data-error]').classList.toggle('is-active');
      button.textContent = active ? 'виправимо на курсі' : 'це про мене';
      button.setAttribute('aria-pressed', active);
    });
  });

  /* ---------- Окно: ролики для брендов и документы ---------- */
  const dialog = $('#dialog');
  const dialogTitle = $('.dialog-title', dialog);
  const dialogBody = $('.dialog-body', dialog);

  const createVideo = (src, poster) => {
    const video = document.createElement('video');
    Object.assign(video, { src, controls: true, autoplay: true, playsInline: true });
    if (poster) video.poster = poster;
    return video;
  };

  const openDialog = (title, content) => {
    dialogTitle.textContent = title;
    dialogBody.replaceChildren(content);
    /* вертикальный ролик — окно уже; запасной путь без :has() */
    dialog.classList.toggle('is-vertical', content.tagName === 'VIDEO');
    dialog.showModal();
  };

  $$('[data-video]').forEach((button) => {
    button.addEventListener('click', () => {
      openDialog(button.dataset.title, createVideo(button.dataset.video, button.dataset.poster));
    });
  });

  /* TODO: когда появятся документы, поставить в href настоящие ссылки и убрать data-doc */
  $$('[data-doc]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const text = document.createElement('p');
      text.textContent = 'Документ ще не додано.';
      openDialog(link.textContent, text);
    });
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) dialogBody.replaceChildren();
  });

  /* ---------- Работы учеников ----------
     Видео загружается только после нажатия на обложку. */
  $$('[data-case]').forEach((button) => {
    button.addEventListener('click', () => {
      $$('.case video').forEach((video) => video.pause());
      const video = createVideo(button.dataset.case, $('img', button).src);
      button.replaceWith(video);
      video.focus();
    });
  });

  /* ---------- Горизонтальные рельсы: работы учеников и лента роликов ----------
     Стрелки лежат поверх кадров, на краях гаснут. */
  const bindRail = (rail, buttons) => {
    if (!rail) return;

    const step = () => Math.min(rail.clientWidth * 0.8, 720);

    const sync = () => {
      const max = rail.scrollWidth - rail.clientWidth - 2;
      buttons.forEach((button) => {
        const back = Number(button.dataset.scroll || button.dataset.railScroll) < 0;
        button.disabled = back ? rail.scrollLeft <= 2 : rail.scrollLeft >= max;
      });
    };

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const dir = Number(button.dataset.scroll || button.dataset.railScroll);
        rail.scrollBy({ left: dir * step(), behavior: reducedMotion ? 'auto' : 'smooth' });
      });
    });

    rail.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  };

  bindRail($('#cases-rail'), $$('.cases-rail-wrap [data-scroll]'));

  /* Рельсы с data-rail: каждая рельса берёт стрелки СВОЕЙ обёртки,
     поэтому ролики продакшену и кейсы листаются независимо. */
  $$('[data-rail]').forEach((rail) => {
    const wrap = rail.closest('.timeline') || rail.parentElement;
    bindRail(rail, $$('[data-rail-scroll]', wrap));
  });

  /* ---------- Спикер: половина регалий, остальное по кнопке ---------- */
  const speakerMore = $('[data-speaker-more]');
  if (speakerMore) {
    const list = $('#speaker-list');
    speakerMore.addEventListener('click', () => {
      const open = list.classList.toggle('is-open');
      speakerMore.setAttribute('aria-expanded', open);
      speakerMore.textContent = open ? 'Згорнути' : 'Показати всі регалії';
    });
  }

  /* ---------- Программа: дни курса ----------
     На компьютере один день всегда открыт, на телефоне открытый день можно свернуть. */
  $$('[data-day]').forEach((button) => {
    button.addEventListener('click', () => {
      const day = button.closest('li');
      const wasOpen = day.classList.contains('is-open');
      if (wasOpen && innerWidth > 1000) return;
      $$('.week > li').forEach((item) => {
        const open = item === day && !wasOpen;
        item.classList.toggle('is-open', open);
        $('[data-day]', item).setAttribute('aria-expanded', open);
      });
    });
  });

  /* ---------- Закреплённый таймер сверху ----------
     На первом экране цена и таймер УЖЕ видны в оффере, поэтому полоска
     сверху там была бы дублем. Показываем её только когда герой прокручен. */
  const timerBar = $('.timer-sticky');
  const hero = $('.hero');

  if (timerBar && hero) {
    const applyBar = (show) => timerBar.classList.toggle('is-visible', show);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => entries.forEach((entry) => applyBar(!entry.isIntersecting)),
        { threshold: 0 },
      );
      io.observe(hero);
    } else {
      applyBar(true);
    }
  }

  /* ---------- Липкая кнопка покупки ----------
     Правило: кнопка видна всегда ниже первого экрана и пропадает,
     когда в кадре уже есть настоящая кнопка покупки с тем же deeplink.
     Считаем по самим кнопкам через IntersectionObserver — надёжнее пикселей.
     Работает и на телефоне, и на компьютере. */
  const stickyButton = $('.btn-sticky');

  if (stickyButton) {
    const PAY = 'start=ZGw6MzUxODM2';
    const ctas = $$('a[href*="' + PAY + '"]').filter((el) => el !== stickyButton);

    const onScreen = new Set();
    const apply = () => {
      const visible = onScreen.size === 0;
      stickyButton.classList.toggle('is-visible', visible);
      stickyButton.inert = !visible;
    };

    if (ctas.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) onScreen.add(entry.target);
          else onScreen.delete(entry.target);
        });
        apply();
      }, { threshold: 0 });
      ctas.forEach((el) => io.observe(el));
    }
    apply();
  }
})();

/* Таймер обратного отсчёта цены: 10 минут от загрузки страницы.
   Все элементы [data-timer] получают MM:SS каждую секунду, флип-табло
   [data-timer-flip] раскладывает те же цифры по плиткам. На нуле замирает. */
(() => {
  const MINUTES = 10;
  const nodes = document.querySelectorAll('[data-timer]');
  const flips = document.querySelectorAll('[data-timer-flip]');
  if (!nodes.length && !flips.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const end = Date.now() + MINUTES * 60000;
  let id = null;
  const tick = () => {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    const mm = String(Math.floor(left / 60)).padStart(2, '0');
    const ss = String(left % 60).padStart(2, '0');
    nodes.forEach((n) => { n.textContent = mm + ':' + ss; });
    const raw = mm + ss;
    flips.forEach((flip) => {
      flip.querySelectorAll('[data-digit]').forEach((digit, i) => {
        if (digit.textContent === raw[i]) return;
        digit.textContent = raw[i];
        if (!reduced && digit.animate) {
          digit.animate([{ translate: '0 4px' }, { translate: '0 0' }], { duration: 180, easing: 'ease-out' });
        }
      });
      const box = flip.closest('.hero-timer');
      if (box) box.hidden = left === 0;
    });
    if (!left && id) { clearInterval(id); id = null; }
  };
  tick();
  id = setInterval(tick, 1000);
})();
