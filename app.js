/* ==========================================================================
   HOURAYE DIEYE — Interactions, animations et lecteur vidéo (v2)
   ========================================================================== */

(() => {
  'use strict';

  // Liens configurables (renseigner les URLs définitives avant mise en production)
  const PROGRAM_LINKS = {
    '01': '',
    '02': '',
    '03': '',
    '04': '',
    '05': '',
    '06': '',
    '07': '',
    '08': '',
    '09': '',
    '10': '',
  };

  const SOCIAL_LINKS = {
    YouTube: 'https://www.youtube.com/@lejeudelavente',
    Instagram: 'https://www.instagram.com/houraye.dieye/',
    TikTok: 'https://www.tiktok.com/@hourayed',
    LinkedIn: 'https://www.linkedin.com/in/houraye',
  };

  const SOCIAL_FOLLOWERS = {
    YouTube: "4,39k d'abonnés",
    Instagram: "4,800k d'abonnés",
    TikTok: "7k d'abonnés",
    LinkedIn: "17k d'abonnés",
  };

  const BOOKING_URL = 'https://calendly.com/rdv-houraye-dieye/partenariat-lejeudelavente?month=2026-06';

  const BOOK_ORDER_URL = '';

  const HERO_VIDEO_WISTIA_ID = '';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Toast ----------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-on');
    }, 3400);
  }

  // ---------- Icônes Lucide ----------
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // ---------- Lenis + GSAP ----------
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  let lenis = null;

  if (hasGSAP) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  if (!reducedMotion && typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    if (hasGSAP) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  function scrollToTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { offset: -90 });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  // ---------- Navigation flottante & menu mobile ----------
  const navWrap = document.getElementById('nav-wrap');
  const navBurger = document.getElementById('nav-burger');
  const navMobile = document.getElementById('nav-mobile');
  const navLinks = Array.from(document.querySelectorAll('#nav-links a'));

  function toggleMobileMenu(forceState) {
    if (!navBurger || !navMobile) return;
    const next = typeof forceState === 'boolean' ? forceState : !navMobile.classList.contains('is-open');
    navMobile.classList.toggle('is-open', next);
    navBurger.setAttribute('aria-expanded', String(next));
    navMobile.setAttribute('aria-hidden', String(!next));
  }

  if (navBurger) {
    navBurger.addEventListener('click', () => toggleMobileMenu());
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleMobileMenu(false);
  });

  function updateScrolledNav() {
    if (!navWrap) return;
    navWrap.classList.toggle('is-scrolled', window.scrollY > 36);
  }
  window.addEventListener('scroll', updateScrolledNav, { passive: true });
  updateScrolledNav();

  // Scrollspy léger sur les liens du menu
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  // Ancres internes fluides
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    toggleMobileMenu(false);
    scrollToTarget(href);
  });

  // ---------- Découpe de texte & animations au scroll ----------
  function splitTextIntoWords(el, className = 'word') {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue.trim().length > 0) textNodes.push(node);
    }

    textNodes.forEach((textNode) => {
      const frag = document.createDocumentFragment();
      const parts = textNode.nodeValue.split(/(\s+)/);
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(' '));
        } else {
          const span = document.createElement('span');
          span.className = className;
          span.textContent = part;
          frag.appendChild(span);
        }
      });
      textNode.parentNode.replaceChild(frag, textNode);
    });
  }

  // Génère le graphique en points (Section 06 - Pourquoi)
  const dotsContainer = document.getElementById('dots-chart');
  if (dotsContainer) {
    const heights = [2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 10, 10, 11];
    heights.forEach((count) => {
      const col = document.createElement('div');
      col.className = 'dots__col';
      for (let i = 0; i < count; i++) {
        col.appendChild(document.createElement('i'));
      }
      dotsContainer.appendChild(col);
    });
  }

  if (hasGSAP && !reducedMotion) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    // Titres découpés mot par mot
    document.querySelectorAll('[data-split]').forEach((heading) => {
      heading.classList.add('split');
      splitTextIntoWords(heading, 'word');
      const words = heading.querySelectorAll('.word');
      const isHero = Boolean(heading.closest('.hero'));

      if (isHero) {
        gsap.fromTo(
          words,
          { opacity: 0, y: 20, filter: 'blur(8px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.75, stagger: 0.035, ease: 'power3.out', clearProps: 'filter' }
        );
      } else {
        gsap.fromTo(
          words,
          { opacity: 0, y: 18, filter: 'blur(6px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.7,
            stagger: 0.03,
            ease: 'power3.out',
            clearProps: 'filter',
            scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
          }
        );
      }
    });

    // Apparitions génériques [data-reveal]
    const heroReveals = Array.from(document.querySelectorAll('.hero [data-reveal]'));
    if (heroReveals.length) {
      gsap.fromTo(
        heroReveals,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.08, delay: 0.15, ease: 'power3.out' }
      );
    }

    const otherReveals = Array.from(document.querySelectorAll('[data-reveal]')).filter(
      (el) => !el.closest('.hero')
    );
    if (otherReveals.length) {
      gsap.set(otherReveals, { opacity: 0, y: 24 });
      ScrollTrigger.batch(otherReveals, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.75, stagger: 0.08, ease: 'power3.out' });
        },
      });
    }

    // Mockup Hero en perspective scrub
    const mockup = document.getElementById('hero-mockup');
    if (mockup) {
      gsap.fromTo(
        mockup,
        { rotateX: 16, scale: 0.93, y: 24 },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.mockup-stage',
            start: 'top 94%',
            end: 'top 28%',
            scrub: 0.6,
          },
        }
      );
    }

    // Univers (Section 02) : cascade sur les 3 cartes
    const univCards = document.querySelectorAll('#univ-grid .univ-card');
    if (univCards.length) {
      gsap.set(univCards, { opacity: 0, y: 26 });
      ScrollTrigger.batch(univCards, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' });
        },
      });
    }

    // Bento : cascade sur les tuiles
    const bentoTiles = document.querySelectorAll('#bento-grid .tile');
    if (bentoTiles.length) {
      gsap.set(bentoTiles, { opacity: 0, y: 26 });
      ScrollTrigger.batch(bentoTiles, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' });
        },
      });
    }

    // Dot chart : apparition progressive des colonnes
    if (dotsContainer) {
      const cols = dotsContainer.querySelectorAll('.dots__col');
      gsap.fromTo(
        cols,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.035,
          ease: 'power2.out',
          scrollTrigger: { trigger: dotsContainer, start: 'top 88%', once: true },
        }
      );
    }
  }

  // ---------- Emplacement vidéo du Hero ----------
  const heroVideo = document.getElementById('hero-video');
  const heroVideoBtn = document.getElementById('hero-video-btn');

  if (heroVideo && heroVideoBtn) {
    heroVideoBtn.addEventListener('click', () => {
      const wistiaId = HERO_VIDEO_WISTIA_ID || heroVideo.dataset.videoId || '';
      const videoUrl = heroVideo.dataset.videoUrl || '';

      if (wistiaId) {
        const player = document.createElement('wistia-player');
        player.setAttribute('media-id', wistiaId);
        player.setAttribute('aspect', '1.7777777778');
        player.setAttribute('autoplay', '');
        heroVideo.innerHTML = '';
        heroVideo.appendChild(player);
        return;
      }

      if (videoUrl) {
        const iframe = document.createElement('iframe');
        iframe.src = videoUrl;
        iframe.title = 'Vidéo de présentation — Houraye Dieye';
        iframe.allow = 'autoplay; fullscreen; picture-in-picture';
        iframe.allowFullscreen = true;
        heroVideo.innerHTML = '';
        heroVideo.appendChild(iframe);
        return;
      }

      showToast('Emplacement prêt pour votre vidéo de présentation.');
    });
  }

  // ---------- Catalogue Showcase (Section 04) ----------
  const showcaseEl = document.getElementById('showcase');
  const plistEl = document.getElementById('plist');
  const programItems = Array.from(document.querySelectorAll('#plist .pitem'));
  const tabButtons = Array.from(document.querySelectorAll('#cat-tabs .tab'));
  const tabsPill = document.getElementById('tabs-pill');

  const previewEl = document.getElementById('preview');
  const previewImg = document.getElementById('preview-img');
  const previewNum = document.getElementById('preview-num');
  const previewBadge = document.getElementById('preview-badge');
  const previewTitle = document.getElementById('preview-title');
  const previewDesc = document.getElementById('preview-desc');
  const previewCta = document.getElementById('preview-cta');
  const previewCtaText = document.getElementById('preview-cta-text');
  const progPrevBtn = document.getElementById('prog-prev');
  const progNextBtn = document.getElementById('prog-next');

  let activeProgramId = '01';
  let activeTab = 'all';

  function getVisibleItems() {
    return programItems.filter((item) => !item.classList.contains('is-hidden'));
  }

  function updateTabsPill(tab) {
    if (!tabsPill || !tab) return;
    tabsPill.style.width = `${tab.offsetWidth}px`;
    tabsPill.style.transform = `translateX(${tab.offsetLeft}px)`;
  }

  function selectProgram(id, animate = true) {
    const item = programItems.find((el) => el.dataset.id === id);
    if (!item) return;

    activeProgramId = id;

    programItems.forEach((el) => {
      const isActive = el === item;
      el.classList.remove('is-active');
      el.setAttribute('aria-selected', String(isActive));
      if (isActive) {
        // Force le redémarrage de la barre de progression CSS
        void el.offsetWidth;
        el.classList.add('is-active');
      }
    });

    const data = item.querySelector('.pdata');
    if (!data) return;

    const applyContent = () => {
      if (previewImg) {
        previewImg.src = data.dataset.img || '';
        previewImg.alt = data.dataset.title || '';
      }
      if (previewNum) previewNum.textContent = `PROGRAMME ${id}`;
      if (previewBadge) previewBadge.textContent = data.dataset.badge || '';
      if (previewTitle) previewTitle.textContent = data.dataset.title || '';
      if (previewDesc) previewDesc.innerHTML = data.innerHTML;
      if (previewCtaText) previewCtaText.textContent = data.dataset.cta || 'DÉCOUVRIR';
      if (previewCta) {
        const url = PROGRAM_LINKS[id] || '';
        previewCta.setAttribute('href', url || '#');
        previewCta.dataset.programId = id;
        if (url) {
          previewCta.setAttribute('target', '_blank');
          previewCta.setAttribute('rel', 'noopener noreferrer');
        } else {
          previewCta.removeAttribute('target');
          previewCta.removeAttribute('rel');
        }
      }
    };

    if (animate && hasGSAP && !reducedMotion && previewEl) {
      window.gsap.to([previewTitle, previewDesc, previewImg], {
        opacity: 0,
        duration: 0.16,
        ease: 'power2.in',
        onComplete: () => {
          applyContent();
          window.gsap.to([previewTitle, previewDesc, previewImg], {
            opacity: 1,
            duration: 0.28,
            ease: 'power2.out',
          });
        },
      });
    } else {
      applyContent();
    }
  }

  function stepProgram(delta) {
    const visible = getVisibleItems();
    if (!visible.length) return;
    const currentIndex = visible.findIndex((el) => el.dataset.id === activeProgramId);
    const nextIndex = (currentIndex + delta + visible.length) % visible.length;
    selectProgram(visible[nextIndex].dataset.id, true);
  }

  function applyTabFilter(tabKey, shouldSelectFirst = true) {
    activeTab = tabKey;
    const targetTab = tabButtons.find((btn) => btn.dataset.tab === tabKey) || tabButtons[0];

    tabButtons.forEach((btn) => {
      const isCurrent = btn === targetTab;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-selected', String(isCurrent));
    });

    updateTabsPill(targetTab);

    programItems.forEach((item) => {
      const cats = (item.dataset.cat || '').split(/\s+/);
      const visible = tabKey === 'all' || cats.includes(tabKey);
      item.classList.toggle('is-hidden', !visible);
    });

    const visible = getVisibleItems();
    if (visible.length) {
      const stillVisible = visible.some((el) => el.dataset.id === activeProgramId);
      if (shouldSelectFirst && !stillVisible) {
        selectProgram(visible[0].dataset.id, true);
      }
    }
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTabFilter(btn.dataset.tab || 'all', true);
    });
  });

  programItems.forEach((item) => {
    item.addEventListener('click', () => {
      selectProgram(item.dataset.id, true);
    });
  });

  if (progPrevBtn) progPrevBtn.addEventListener('click', () => stepProgram(-1));
  if (progNextBtn) progNextBtn.addEventListener('click', () => stepProgram(1));

  // Auto-avance à la fin de la barre de progression de 8s
  if (plistEl) {
    plistEl.addEventListener('animationend', (e) => {
      if (!e.target.classList.contains('pitem__bar')) return;
      const parentItem = e.target.closest('.pitem');
      if (!parentItem || !parentItem.classList.contains('is-active')) return;
      stepProgram(1);
    });
  }

  // Pause au survol et hors écran
  if (showcaseEl) {
    let hovered = false;
    let inView = true;

    const syncPausedState = () => {
      showcaseEl.classList.toggle('is-paused', hovered || !inView);
    };

    showcaseEl.addEventListener('mouseenter', () => {
      hovered = true;
      syncPausedState();
    });

    showcaseEl.addEventListener('mouseleave', () => {
      hovered = false;
      syncPausedState();
    });

    if ('IntersectionObserver' in window) {
      const showcaseObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            inView = entry.isIntersecting;
            syncPausedState();
          });
        },
        { threshold: 0.15 }
      );
      showcaseObs.observe(showcaseEl);
    }
  }

  // Clic sur CTA d'aperçu si lien non renseigné
  if (previewCta) {
    previewCta.addEventListener('click', (e) => {
      const id = previewCta.dataset.programId;
      if (!PROGRAM_LINKS[id]) {
        e.preventDefault();
        showToast('Le lien vers la page dédiée de ce programme sera bientôt disponible.');
      }
    });
  }

  // Init : le sélecteur par défaut reste strictement sur « Tous »
  applyTabFilter('all', false);
  window.addEventListener('resize', () => {
    const cur = tabButtons.find((b) => b.classList.contains('is-active'));
    updateTabsPill(cur);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const cur = tabButtons.find((b) => b.classList.contains('is-active'));
      updateTabsPill(cur);
    });
  }

  // ---------- Lien Bento -> Catalogue ----------
  document.querySelectorAll('#bento-grid .tile[data-filter]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const filter = tile.dataset.filter || 'all';
      applyTabFilter(filter, true);
      const visible = getVisibleItems();
      if (visible.length) selectProgram(visible[0].dataset.id, false);
      scrollToTarget('#programmes');
    });
  });

  // ---------- Simulateur d'orientation (Section 05) ----------
  const ORIENT_MAP = {
    commercial: {
      title: 'Vente, closing et persuasion',
      ids: ['01', '03', '08', '09', '10'],
    },
    clientele: {
      title: 'Prospection et développement commercial',
      ids: ['07', '01', '03'],
    },
    masterclass: {
      title: 'Webinaires et masterclass',
      ids: ['04', '05', '06', '01'],
    },
    scene: {
      title: 'Présentation, communication et scène',
      ids: ['02', '09', '06'],
    },
  };

  const needButtons = Array.from(document.querySelectorAll('#needs-list .need'));
  const simCount = document.getElementById('sim-count');
  const simTitle = document.getElementById('sim-title');
  const simList = document.getElementById('sim-list');

  function renderRecommendations(needKey) {
    const config = ORIENT_MAP[needKey];
    if (!config || !simList) return;

    if (simTitle) simTitle.textContent = config.title;
    if (simCount) {
      const count = config.ids.length;
      simCount.textContent = `${count} programme${count > 1 ? 's' : ''}`;
    }

    simList.innerHTML = '';
    config.ids.forEach((id) => {
      const item = programItems.find((el) => el.dataset.id === id);
      const data = item ? item.querySelector('.pdata') : null;
      if (!data) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rec';
      btn.innerHTML = `
        <img src="${data.dataset.img}" alt="${data.dataset.title}">
        <span>
          <small>PROGRAMME ${id}</small>
          <strong>${data.dataset.title}</strong>
        </span>
        <span class="rec__go" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
        </span>
      `;
      btn.addEventListener('click', () => {
        applyTabFilter('all', false);
        selectProgram(id, false);
        scrollToTarget('#programmes');
      });
      simList.appendChild(btn);
    });
  }

  needButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      needButtons.forEach((b) => {
        const isOn = b === btn;
        b.classList.toggle('is-on', isOn);
        b.setAttribute('aria-checked', String(isOn));
      });
      renderRecommendations(btn.dataset.need);
    });
  });

  renderRecommendations('commercial');

  // ---------- Témoignages vidéo Wistia (Section 08) ----------
  const reel = document.getElementById('reel');
  const reelPrev = document.getElementById('reel-prev');
  const reelNext = document.getElementById('reel-next');
  const reelBar = document.getElementById('reel-bar');
  const rcards = Array.from(document.querySelectorAll('#reel .rcard'));

  function updateReelProgress() {
    if (!reel || !reelBar) return;
    const maxScroll = reel.scrollWidth - reel.clientWidth;
    if (maxScroll <= 0) {
      reelBar.style.width = '100%';
      return;
    }
    const pct = 20 + (reel.scrollLeft / maxScroll) * 80;
    reelBar.style.width = `${Math.min(100, Math.max(20, pct))}%`;
  }

  if (reel) {
    reel.addEventListener('scroll', updateReelProgress, { passive: true });
    updateReelProgress();

    // Navigation par flèches
    const scrollByCard = (dir) => {
      const card = rcards[0];
      const step = card ? card.getBoundingClientRect().width + 18 : 280;
      reel.scrollBy({ left: dir * step, behavior: reducedMotion ? 'auto' : 'smooth' });
    };

    if (reelPrev) reelPrev.addEventListener('click', () => scrollByCard(-1));
    if (reelNext) reelNext.addEventListener('click', () => scrollByCard(1));

    // Drag to scroll à la souris
    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    reel.addEventListener('mousedown', (e) => {
      isDown = true;
      moved = false;
      startX = e.pageX;
      startScroll = reel.scrollLeft;
      reel.classList.add('is-drag');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const dx = e.pageX - startX;
      if (Math.abs(dx) > 6) moved = true;
      reel.scrollLeft = startScroll - dx;
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      reel.classList.remove('is-drag');
    });

    // Chargement lazy Wistia au clic
    rcards.forEach((card) => {
      const playTrigger = card.querySelector('.rcard__play') || card;
      playTrigger.addEventListener('click', (e) => {
        if (moved) {
          e.preventDefault();
          return;
        }
        const mediaId = card.dataset.media;
        const aspect = card.dataset.aspect || '0.5625';
        const screen = card.querySelector('.rcard__screen');
        if (!mediaId || !screen) return;

        // Mettre en pause les autres lecteurs Wistia déjà montés
        document.querySelectorAll('wistia-player').forEach((other) => {
          if (other.closest('.rcard') !== card && typeof other.pause === 'function') {
            try {
              other.pause();
            } catch (_) {}
          }
        });

        if (!screen.querySelector('wistia-player')) {
          const player = document.createElement('wistia-player');
          player.setAttribute('media-id', mediaId);
          player.setAttribute('aspect', aspect);
          player.setAttribute('autoplay', '');
          screen.appendChild(player);
        }

        card.classList.add('is-playing');
      });
    });
  }

  // ---------- Accordéon FAQ (Section 09) ----------
  const faqItems = Array.from(document.querySelectorAll('#faq-list .qa__item'));
  faqItems.forEach((item) => {
    const btn = item.querySelector('.qa__btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.qa__btn');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ---------- Réseaux sociaux, abonnés & mentions légales ----------
  Object.entries(SOCIAL_FOLLOWERS).forEach(([network, value]) => {
    if (!value) return;
    document.querySelectorAll(`[data-followers-for="${network}"]`).forEach((el) => {
      el.textContent = value;
    });
  });

  document.querySelectorAll('.social-link').forEach((link) => {
    const name = link.dataset.social || '';
    const url = SOCIAL_LINKS[name] || '';
    if (url) {
      link.setAttribute('href', url);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    } else {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        showToast(`Le lien officiel ${name} de Houraye Dieye sera ajouté prochainement.`);
      });
    }
  });

  document.querySelectorAll('.booking-link').forEach((link) => {
    if (BOOKING_URL) {
      link.setAttribute('href', BOOKING_URL);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    } else {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        showToast('Le lien de réservation d’appel sera ajouté prochainement.');
      });
    }
  });

  document.querySelectorAll('.legal-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('Document légal à renseigner avant la mise en ligne.');
    });
  });

  // ---------- Lueur douce sur le curseur ----------
  const cursorGlow = document.getElementById('cursor-glow');
  if (
    cursorGlow &&
    !reducedMotion &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let curX = targetX;
    let curY = targetY;
    let isVisible = false;

    const tickGlow = () => {
      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;
      cursorGlow.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      requestAnimationFrame(tickGlow);
    };
    requestAnimationFrame(tickGlow);

    document.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        targetX = e.clientX;
        targetY = e.clientY;
        if (!isVisible) {
          isVisible = true;
          cursorGlow.classList.add('is-visible');
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      isVisible = false;
      cursorGlow.classList.remove('is-visible');
    });
  }

  // ---------- Boîte cadeau flottante & pop-up livre ----------
  const giftFab = document.getElementById('gift-fab');
  const bookModal = document.getElementById('book-modal');
  const bookClose = document.getElementById('book-modal-close');
  const bookBackdrop = document.getElementById('book-modal-backdrop');
  const bookOrderBtn = document.getElementById('book-order-btn');

  function setBookModalOpen(isOpen) {
    if (!bookModal) return;
    bookModal.classList.toggle('is-open', isOpen);
    bookModal.setAttribute('aria-hidden', String(!isOpen));
    document.documentElement.style.overflow = isOpen ? 'hidden' : '';
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (lenis) {
      if (isOpen) lenis.stop();
      else lenis.start();
    }
    if (isOpen) {
      bookModal.scrollTop = 0;
      const card = bookModal.querySelector('.book-modal__card');
      if (card) card.scrollTop = 0;
      if (bookClose) {
        setTimeout(() => {
          try {
            bookClose.focus({ preventScroll: true });
          } catch (_) {
            bookClose.focus();
          }
        }, 60);
      }
    } else if (giftFab) {
      giftFab.focus();
    }
  }

  if (giftFab && bookModal) {
    giftFab.addEventListener('click', () => setBookModalOpen(true));
    if (bookClose) bookClose.addEventListener('click', () => setBookModalOpen(false));
    if (bookBackdrop) bookBackdrop.addEventListener('click', () => setBookModalOpen(false));
    bookModal.addEventListener('click', (e) => {
      if (e.target === bookModal) setBookModalOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && bookModal.classList.contains('is-open')) {
        setBookModalOpen(false);
      }
    });
  }

  if (bookOrderBtn) {
    if (BOOK_ORDER_URL) {
      bookOrderBtn.setAttribute('href', BOOK_ORDER_URL);
      bookOrderBtn.setAttribute('target', '_blank');
      bookOrderBtn.setAttribute('rel', 'noopener noreferrer');
    } else {
      bookOrderBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showToast('Le lien de commande du livre sera ajouté prochainement.');
      });
    }
  }

  // ---------- Footer accordéon mobile ----------
  const footerCols = Array.from(document.querySelectorAll('.footer__col'));
  footerCols.forEach((col) => {
    const toggle = col.querySelector('.footer__toggle');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      if (window.innerWidth > 640) return;
      const willOpen = !col.classList.contains('is-open');
      footerCols.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.footer__toggle');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        col.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();
