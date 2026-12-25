/* ==========================================================================
   Trevi Pools & Spas: Interactive Logic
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

  /* 3. Pool, Spa & Liner Collection Filter */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const filterItems = document.querySelectorAll('.pool-card[data-category], .swatch-card[data-category]');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      filterItems.forEach((item) => {
        const cats = (item.dataset.category || '').split(/\s+/);
        const match = target === 'all' || cats.includes(target);
        item.hidden = !match;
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
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const card = btn.closest('.pool-card');
      const img = card ? card.querySelector('img') : null;
      const title = card ? card.querySelector('.pool-card__title')?.textContent : '';
      if (img) {
        openLightbox(img.src, img.alt, title || img.alt, btn);
      }
    });
  });

  document.querySelectorAll('.swatch-card').forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const title = card.querySelector('.swatch-card__title')?.textContent || '';
      const meta = card.querySelector('.swatch-card__meta')?.textContent || '';
      if (img) {
        openLightbox(img.src, img.alt, meta ? `${title} (${meta})` : title || img.alt, card);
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

  /* 6. Dual-Branch Consultation Switcher (Separate Kelowna & Calgary CRMs) */
  const branchTabs = document.querySelectorAll('.branch-tab');
  const branchPanels = document.querySelectorAll('.consult-grid[data-branch-panel]');
  const calgaryReasonSelect = document.getElementById('calgary-reason');

  const activateBranch = (branch) => {
    branchTabs.forEach((tab) => {
      const active = tab.dataset.branch === branch;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    branchPanels.forEach((panel) => {
      panel.hidden = panel.dataset.branchPanel !== branch;
    });
  };

  branchTabs.forEach((tab) => {
    tab.addEventListener('click', () => activateBranch(tab.dataset.branch));
  });

  document.querySelectorAll('[data-prefill-location]').forEach((el) => {
    el.addEventListener('click', () => {
      const loc = (el.dataset.prefillLocation || '').toLowerCase();
      activateBranch(loc.includes('calgary') ? 'calgary' : 'kelowna');
    });
  });

  document.querySelectorAll('[data-prefill-interest]').forEach((el) => {
    el.addEventListener('click', () => {
      if (calgaryReasonSelect && el.dataset.prefillInterest) {
        calgaryReasonSelect.value = el.dataset.prefillInterest;
      }
    });
  });

  /* 7. Calgary Dedicated Quote Form Handler
     Configure CALGARY_CRM_WEBHOOK_URL (or swap in Calgary's CRM iframe) to post directly to Calgary's CRM. */
  const CALGARY_CRM_WEBHOOK_URL = '';
  const calgaryForm = document.getElementById('calgary-consultation-form');
  const calgaryStatus = document.getElementById('calgary-form-status');

  if (calgaryForm && calgaryStatus) {
    calgaryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const firstName = calgaryForm.querySelector('#calgary-first-name')?.value.trim() || '';
      const lastName = calgaryForm.querySelector('#calgary-last-name')?.value.trim() || '';
      const email = calgaryForm.querySelector('#calgary-email')?.value.trim() || '';
      const phone = calgaryForm.querySelector('#calgary-phone')?.value.trim() || '';
      const address = calgaryForm.querySelector('#calgary-address')?.value.trim() || '';
      const city = calgaryForm.querySelector('#calgary-city')?.value.trim() || 'Calgary, AB';
      const reason = calgaryReasonSelect?.value || 'Inground Pool';
      const access = calgaryForm.querySelector('#calgary-access')?.value || '';
      const promoCode = calgaryForm.querySelector('#calgary-promo')?.value.trim() || '';
      const message = calgaryForm.querySelector('#calgary-notes')?.value.trim() || '';
      const consentCheckbox = calgaryForm.querySelector('#calgary-consent');

      if (!firstName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        calgaryStatus.hidden = false;
        calgaryStatus.className = 'form-status form-status--error';
        calgaryStatus.textContent = 'Please enter your first name and a valid email address for our Calgary team.';
        return;
      }

      if (consentCheckbox && !consentCheckbox.checked) {
        calgaryStatus.hidden = false;
        calgaryStatus.className = 'form-status form-status--error';
        calgaryStatus.textContent = 'Please check the consent box so our Calgary team can contact you regarding your quote.';
        return;
      }

      if (CALGARY_CRM_WEBHOOK_URL) {
        try {
          const resp = await fetch(CALGARY_CRM_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              branch: 'Calgary, AB',
              firstName,
              lastName,
              email,
              phone,
              address,
              city,
              province: 'AB',
              reason,
              yardAccess: access,
              promoCode,
              message,
              consent: consentCheckbox ? consentCheckbox.checked : true,
            }),
          });
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        } catch (err) {
          calgaryStatus.hidden = false;
          calgaryStatus.className = 'form-status form-status--error';
          calgaryStatus.textContent = 'Unable to send online right now. Please call our Calgary showroom directly at (403) 698-8485.';
          return;
        }
      }

      calgaryStatus.hidden = false;
      calgaryStatus.className = 'form-status form-status--success';
      calgaryStatus.textContent = `Thank you, ${firstName}. Your ${reason} inquiry for ${city} has been prepared for our Calgary team. For immediate assistance, call Calgary directly at (403) 698-8485.`;
      calgaryForm.reset();
    });
  }
})();
