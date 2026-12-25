/* ==========================================================================
   Trevi Pools & Spas: Interactive Flip Brochure Viewer
   ========================================================================== */

(() => {
  'use strict';

  const BOOKS = {
    inground: {
      title: 'Trevi In-Ground Pools Brochure',
      pages: 60,
      basePath: 'assets/brochures/inground/page-',
      chapters: [
        { label: 'Cover', page: 1 },
        { label: 'Contents', page: 2 },
        { label: 'Pool Models', page: 4 },
        { label: 'Prestige', page: 6 },
        { label: 'Infinity Overflow', page: 28 },
        { label: 'Customization & Stairs', page: 40 },
        { label: 'Back Cover', page: 60 },
      ],
    },
    semi: {
      title: 'Trevi Semi-Inground Pools Brochure',
      pages: 8,
      basePath: 'assets/brochures/semi-inground/page-',
      chapters: [
        { label: 'Cover', page: 1 },
        { label: 'Inside Spread', page: 2 },
        { label: 'Models & Specs', page: 4 },
        { label: 'Finishes', page: 6 },
        { label: 'Back Cover', page: 8 },
      ],
    },
  };

  const shell = document.getElementById('flipbook-shell');
  const bookEl = document.getElementById('flipbook-book');
  const prevBtn = document.getElementById('flipbook-prev');
  const nextBtn = document.getElementById('flipbook-next');
  const counterEl = document.getElementById('flipbook-counter');
  const sliderEl = document.getElementById('flipbook-slider');
  const chaptersEl = document.getElementById('flipbook-chapters');
  const viewModeBtn = document.getElementById('flipbook-view-toggle');
  const zoomBtn = document.getElementById('flipbook-zoom');
  const fullscreenBtn = document.getElementById('flipbook-fullscreen');
  const tabBtns = document.querySelectorAll('.flipbook-tab');

  const lightbox = document.getElementById('photo-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  if (!shell || !bookEl) return;

  const assetPrefix = shell.dataset.assetPrefix || '';
  let activeKey = 'inground';
  let currentPage = 1;
  let forceSingle = window.innerWidth < 860;
  let touchStartX = null;

  const pad = (n) => String(n).padStart(2, '0');
  const pageSrc = (book, n) => `${assetPrefix}${book.basePath}${pad(n)}.webp`;

  const isSpreadMode = () => !forceSingle && window.innerWidth >= 860;

  const getVisiblePages = (book, p) => {
    const total = book.pages;
    const clamped = Math.max(1, Math.min(total, p));
    if (!isSpreadMode() || clamped === 1 || (clamped === total && total % 2 === 0)) {
      return [clamped];
    }
    const left = clamped % 2 === 0 ? clamped : clamped - 1;
    const right = left + 1;
    return right <= total ? [left, right] : [left];
  };

  const preloadPages = (book, visible) => {
    const last = visible[visible.length - 1];
    const first = visible[0];
    [last + 1, last + 2, first - 1].forEach((n) => {
      if (n >= 1 && n <= book.pages) {
        const img = new Image();
        img.src = pageSrc(book, n);
      }
    });
  };

  const openZoom = (pageNum) => {
    const book = BOOKS[activeKey];
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lightboxImg.src = pageSrc(book, pageNum);
    lightboxImg.alt = `${book.title}, Page ${pageNum}`;
    lightboxCaption.textContent = `${book.title} (Page ${pageNum} of ${book.pages})`;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  };

  const renderChapters = (book) => {
    if (!chaptersEl) return;
    chaptersEl.innerHTML = '';
    book.chapters.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'flipbook-chapter-btn';
      btn.textContent = ch.label;
      btn.addEventListener('click', () => goToPage(ch.page));
      chaptersEl.appendChild(btn);
    });
  };

  const render = (direction = '') => {
    const book = BOOKS[activeKey];
    const visible = getVisiblePages(book, currentPage);
    currentPage = visible[0];

    bookEl.innerHTML = '';
    visible.forEach((pNum, idx) => {
      const wrap = document.createElement('div');
      let mod = 'flipbook-page--single';
      if (visible.length === 2) {
        mod = idx === 0 ? 'flipbook-page--left' : 'flipbook-page--right';
      }
      wrap.className = `flipbook-page ${mod}`;
      if (direction === 'next') wrap.classList.add('is-flip-in-next');
      if (direction === 'prev') wrap.classList.add('is-flip-in-prev');

      if (visible.length === 2) {
        wrap.title = idx === 0 ? 'Click to flip back' : 'Click to flip forward';
      } else if (pNum === 1) {
        wrap.title = 'Click to open brochure';
      } else if (pNum === book.pages) {
        wrap.title = 'Click to flip back';
      } else {
        wrap.title = 'Click right side for next page, left side for previous page';
      }

      const img = document.createElement('img');
      img.src = pageSrc(book, pNum);
      img.alt = `${book.title}, Page ${pNum} of ${book.pages}`;
      img.width = 1000;
      img.height = 1000;
      img.decoding = 'async';

      const badge = document.createElement('span');
      badge.className = 'flipbook-page__num';
      badge.textContent = pNum === 1 ? 'Click Cover to Flip →' : `Page ${pNum}`;

      wrap.appendChild(img);
      wrap.appendChild(badge);

      wrap.addEventListener('click', (e) => {
        if (visible.length === 2) {
          if (idx === 0) stepPrev();
          else stepNext();
          return;
        }
        // Single-page view (Cover, Back Cover, or mobile/single-page toggle)
        if (pNum === 1) {
          stepNext();
        } else if (pNum === book.pages) {
          stepPrev();
        } else {
          const rect = wrap.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          if (clickX < rect.width * 0.38) stepPrev();
          else stepNext();
        }
      });

      bookEl.appendChild(wrap);
    });

    if (counterEl) {
      counterEl.textContent = visible.length === 2
        ? `Pages ${visible[0]}-${visible[1]} of ${book.pages}`
        : `Page ${visible[0]} of ${book.pages}`;
    }

    if (sliderEl) {
      sliderEl.max = String(book.pages);
      sliderEl.value = String(visible[0]);
    }

    if (prevBtn) prevBtn.disabled = visible[0] <= 1;
    if (nextBtn) nextBtn.disabled = visible[visible.length - 1] >= book.pages;
    if (viewModeBtn) {
      viewModeBtn.textContent = isSpreadMode() ? 'Single Page' : '2-Page Spread';
    }

    preloadPages(book, visible);
  };

  const goToPage = (n, dir = '') => {
    const book = BOOKS[activeKey];
    currentPage = Math.max(1, Math.min(book.pages, n));
    render(dir);
  };

  const stepNext = () => {
    const book = BOOKS[activeKey];
    const visible = getVisiblePages(book, currentPage);
    const next = visible[visible.length - 1] + 1;
    if (next <= book.pages) goToPage(next, 'next');
  };

  const stepPrev = () => {
    const book = BOOKS[activeKey];
    const visible = getVisiblePages(book, currentPage);
    const prev = visible[0] - 1;
    if (prev >= 1) goToPage(prev, 'prev');
  };

  if (prevBtn) prevBtn.addEventListener('click', stepPrev);
  if (nextBtn) nextBtn.addEventListener('click', stepNext);

  if (sliderEl) {
    sliderEl.addEventListener('input', () => {
      goToPage(parseInt(sliderEl.value, 10) || 1);
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.book;
      if (!BOOKS[key]) return;
      activeKey = key;
      currentPage = 1;
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderChapters(BOOKS[activeKey]);
      render();
    });
  });

  if (viewModeBtn) {
    viewModeBtn.addEventListener('click', () => {
      forceSingle = !forceSingle;
      render();
    });
  }

  if (zoomBtn) {
    zoomBtn.addEventListener('click', () => {
      openZoom(currentPage);
    });
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        shell.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });
  }

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (lightbox && !lightbox.hidden) return;
    if (e.key === 'ArrowRight') stepNext();
    if (e.key === 'ArrowLeft') stepPrev();
  });

  // Touch swipe support on mobile
  bookEl.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
  }, { passive: true });

  bookEl.addEventListener('touchend', (e) => {
    if (touchStartX === null || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 45) {
      if (dx < 0) stepNext();
      else stepPrev();
    }
  }, { passive: true });

  // Support deep link ?brochure=semi
  const params = new URLSearchParams(window.location.search);
  if (params.get('brochure') === 'semi') {
    activeKey = 'semi';
    tabBtns.forEach((b) => {
      const active = b.dataset.book === 'semi';
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  }

  renderChapters(BOOKS[activeKey]);
  render();
})();
