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
    dialog.showModal();
  };

  $$('[data-video]').forEach((button) => {
    button.addEventListener('click', () => {
      openDialog(button.dataset.title, createVideo(button.dataset.video));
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

  /* ---------- Лента кадров: останавливаем, когда к ней тянутся ----------
     Лента едет непрерывно, и попасть мышью по кадру трудно: он уезжает
     из-под курсора. Останавливаем её, пока указатель внутри. */
  const timelineTrack = $('.timeline ul');
  const timelineBand = $('.timeline');
  if (timelineTrack && timelineBand) {
    const setPlay = (state) => { timelineTrack.style.animationPlayState = state; };
    timelineBand.addEventListener('pointerenter', () => setPlay('paused'));
    timelineBand.addEventListener('pointerleave', () => setPlay('running'));
    timelineBand.addEventListener('focusin', () => setPlay('paused'));
    timelineBand.addEventListener('focusout', () => setPlay('running'));
  }

  /* ---------- Лента кадров: открыть кадр крупно ----------
     У этих роликов нет видеофайлов (есть только кадры), поэтому
     по клику показываем сам кадр во весь экран в том же окне. */
  $$('[data-shot]').forEach((button) => {
    button.addEventListener('click', () => {
      const image = document.createElement('img');
      image.src = button.dataset.shot;
      image.alt = 'Кадр із ролика, змонтованого через Claude';
      openDialog('Змонтовано через Claude', image);
    });
  });

  /* ---------- Карточки выезжают по очереди при прокрутке ----------
     Без поддержки IntersectionObserver и при reduce motion показываем сразу. */
  const revealItems = $$('[data-reveal]');
  if (revealItems.length) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-in'));
    } else {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const group = [...entry.target.parentElement.children];
          entry.target.style.transitionDelay = group.indexOf(entry.target) * 140 + 'ms';
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.2 });
      revealItems.forEach((item) => observer.observe(item));
    }
  }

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

  $$('[data-scroll]').forEach((button) => {
    button.addEventListener('click', () => {
      const rail = $('#cases-rail');
      rail.scrollBy({
        left: button.dataset.scroll * Math.min(rail.clientWidth * 0.8, 720),
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    });
  });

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

  /* ---------- Прокрутка ----------
     Кнопка внизу экрана видна на телефоне и планшете после первого экрана
     и прячется у блоков с data-sticky-hide, где есть своя кнопка. */
  const stickyButton = $('.btn-sticky');
  const stickyHideBlocks = $$('[data-sticky-hide]');
  let frame = 0;
  /* Направление прокрутки: вниз — плашка уезжает, вверх — возвращается.
     Порог в 6px гасит дрожание от инерционного скролла. */
  let lastY = scrollY;

  const onScroll = () => {
    frame = 0;
    const height = innerHeight;

    if (!stickyButton) return;
    const y = scrollY;
    const delta = y - lastY;
    if (Math.abs(delta) > 6) {
      stickyButton.classList.toggle('is-down', delta > 0);
      lastY = y;
    }

    const nearOwnButton = stickyHideBlocks.some((block) => {
      const rect = block.getBoundingClientRect();
      return rect.top < height * 0.85 && rect.bottom > height * 0.2;
    });
    /* На первом экране плашку не показываем — там своя кнопка. */
    const visible = y > height * 0.8 && !nearOwnButton;
    stickyButton.classList.toggle('is-visible', visible);
    stickyButton.inert = !visible;
  };

  addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(onScroll);
  }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
})();

/* Таймер обратного отсчёта цены: 10 минут от загрузки страницы.
   Все элементы [data-timer] получают MM:SS каждую секунду, на нуле замирают на 00:00. */
(() => {
  const MINUTES = 10;
  const nodes = document.querySelectorAll('[data-timer]');
  if (!nodes.length) return;
  const end = Date.now() + MINUTES * 60000;
  let id = null;
  const tick = () => {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    const text = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    nodes.forEach((n) => { n.textContent = text; });
    if (!left && id) { clearInterval(id); id = null; }
  };
  tick();
  id = setInterval(tick, 1000);
})();
