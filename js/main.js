/* ==========================================================================
   Trevi Pools & Spas — Homepage Interactive Logic
   ========================================================================== */

(() => {
  'use strict';

  /* 1. Sticky Header Scroll State */
  const header = document.getElementById('site-header');
  if (header) {
    const updateHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 36);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* 1b. Hero Pool Showcase Switcher */
  const heroSlides = Array.from(document.querySelectorAll('.hero__slide'));
  const heroSwitchBtns = Array.from(document.querySelectorAll('.hero-switch-btn'));
  if (heroSlides.length > 1 && heroSwitchBtns.length === heroSlides.length) {
    let activeSlide = 0;
    let heroTimer = null;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const showHeroSlide = (idx) => {
      activeSlide = idx % heroSlides.length;
      heroSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === activeSlide));
      heroSwitchBtns.forEach((btn, i) => {
        const active = i === activeSlide;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    };

    const startHeroCycle = () => {
      if (reduceMotion) return;
      stopHeroCycle();
      heroTimer = window.setInterval(() => showHeroSlide(activeSlide + 1), 6500);
    };

    const stopHeroCycle = () => {
      if (heroTimer) {
        window.clearInterval(heroTimer);
        heroTimer = null;
      }
    };

    heroSwitchBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        showHeroSlide(idx);
        startHeroCycle();
      });
    });

    const heroEl = document.getElementById('top');
    if (heroEl) {
      heroEl.addEventListener('mouseenter', stopHeroCycle);
      heroEl.addEventListener('mouseleave', startHeroCycle);
    }

    startHeroCycle();
  }

  /* 2. Mobile Navigation Drawer */
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('mobile-drawer-close');

  const setDrawerOpen = (open) => {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && drawerClose) {
      drawerClose.focus();
    } else if (!open) {
      menuToggle.focus();
    }
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => setDrawerOpen(true));
    if (drawerClose) {
      drawerClose.addEventListener('click', () => setDrawerOpen(false));
    }
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  /* 3. Pool & Spa Collection Filter */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const poolCards = document.querySelectorAll('.pool-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      poolCards.forEach((card) => {
        const match = target === 'all' || card.dataset.category === target;
        card.hidden = !match;
      });
    });
  });

  /* 4. Backyard Terrain Selector Tabs */
  const terrainTabs = document.querySelectorAll('.terrain-tab');
  const terrainPanels = document.querySelectorAll('.terrain-panel');

  terrainTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('aria-controls');
      terrainTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      terrainPanels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    });
  });

  /* 5. Photo Lightbox Modal */
  const lightbox = document.getElementById('photo-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastTrigger = null;

  const openLightbox = (src, alt, caption, trigger) => {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lastTrigger = trigger || null;
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  document.querySelectorAll('.pool-card__zoom').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.pool-card');
      const img = card ? card.querySelector('img') : null;
      const title = card ? card.querySelector('.pool-card__title')?.textContent : '';
      if (img) {
        openLightbox(img.src, img.alt, title || img.alt, btn);
      }
    });
  });

  if (lightbox) {
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    }
  });

  /* 6. Pre-fill Consultation Form from Showroom / Model CTAs */
  const locationSelect = document.getElementById('consult-location');
  const interestSelect = document.getElementById('consult-interest');

  document.querySelectorAll('[data-prefill-location]').forEach((el) => {
    el.addEventListener('click', () => {
      if (locationSelect) locationSelect.value = el.dataset.prefillLocation;
    });
  });

  document.querySelectorAll('[data-prefill-interest]').forEach((el) => {
    el.addEventListener('click', () => {
      if (interestSelect) interestSelect.value = el.dataset.prefillInterest;
    });
  });

  /* 7. Consultation Form Handling */
  const form = document.getElementById('consultation-form');
  const formStatus = document.getElementById('form-status');

  if (form && formStatus) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#consult-name')?.value.trim() || '';
      const email = form.querySelector('#consult-email')?.value.trim() || '';
      const location = locationSelect?.value || 'Kelowna, BC';
      const interest = interestSelect?.value || 'Inground Pool';

      if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formStatus.hidden = false;
        formStatus.className = 'form-status form-status--error';
        formStatus.textContent = 'Please enter your name and a valid email address so our local team can follow up.';
        return;
      }

      const phone = location.includes('Calgary') ? '(403) 698-8485' : '(778) 753-0141';
      formStatus.hidden = false;
      formStatus.className = 'form-status form-status--success';
      formStatus.textContent = `Thank you, ${name}. Your ${interest} consultation request for ${location} is ready. For immediate assistance, call our showroom directly at ${phone}.`;
      form.reset();
    });
  }
})();
