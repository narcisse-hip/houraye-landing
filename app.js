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
    try {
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
    } catch (err) {
      lenis = null;
    }
  }

  function scrollToTarget(selector) {
    let target = null;
    try {
      target = typeof selector === 'string' ? document.querySelector(selector) : selector;
    } catch (_) {
      return;
    }
    if (!target) return;
    if (lenis) {
      try {
        lenis.scrollTo(target, { offset: -90 });
        return;
      } catch (_) {}
    }
    const top = target.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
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

  // Scrollspy léger sur les liens du menu (uniquement ancres #id valides)
  const observedSections = navLinks
    .map((a) => {
      const href = a.getAttribute('href') || '';
      if (!href.startsWith('#') || href.length < 2) return null;
      try {
        return document.querySelector(href);
      } catch (_) {
        return null;
      }
    })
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
    let target = null;
    try {
      target = document.querySelector(href);
    } catch (_) {
      return;
    }
    if (!target) return;
    e.preventDefault();
    toggleMobileMenu(false);
    scrollToTarget(target);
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
    try {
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
              scrollTrigger: { trigger: heading, start: 'top 92%', once: true },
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
          { opacity: 1, y: 0, duration: 0.75, stagger: 0.08, delay: 0.15, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }

      const otherReveals = Array.from(document.querySelectorAll('[data-reveal]')).filter(
        (el) => !el.closest('.hero')
      );
      if (otherReveals.length) {
        gsap.set(otherReveals, { opacity: 0, y: 24 });
        ScrollTrigger.batch(otherReveals, {
          start: 'top 94%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.75, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' });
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
          start: 'top 94%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' });
          },
        });
      }

      // Bento : cascade sur les tuiles
      const bentoTiles = document.querySelectorAll('#bento-grid .tile');
      if (bentoTiles.length) {
        gsap.set(bentoTiles, { opacity: 0, y: 26 });
        ScrollTrigger.batch(bentoTiles, {
          start: 'top 94%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' });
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
            scrollTrigger: { trigger: dotsContainer, start: 'top 92%', once: true },
          }
        );
      }

      // Filet de sécurité : garantit qu'aucun élément déjà passé ou visible ne reste bloqué à opacity: 0
      const ensureVisibleOnScroll = () => {
        const vh = window.innerHeight || 900;
        document.querySelectorAll('[data-reveal], #univ-grid .univ-card, #bento-grid .tile, #pgrid .pcard').forEach((el) => {
          if (el.classList.contains('is-hidden')) return;
          const rect = el.getBoundingClientRect();
          if (rect.top < vh * 1.05 && parseFloat(getComputedStyle(el).opacity) < 0.1) {
            gsap.to(el, { opacity: 1, y: 0, duration: 0.45, overwrite: 'auto', clearProps: 'transform,opacity' });
          }
        });
      };
      window.addEventListener('scroll', ensureVisibleOnScroll, { passive: true });
      window.addEventListener('load', () => {
        ScrollTrigger.refresh();
        ensureVisibleOnScroll();
      });
    } catch (_) {}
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

  // ---------- Catalogue en grille responsive (Section 04) ----------
  const pgridEl = document.getElementById('pgrid');
  const programCards = Array.from(document.querySelectorAll('#pgrid .pcard'));
  const tabButtons = Array.from(document.querySelectorAll('#cat-tabs .tab'));
  const tabsPill = document.getElementById('tabs-pill');

  let activeTab = 'all';

  function updateTabsPill(tab) {
    if (!tabsPill || !tab) return;
    tabsPill.style.width = `${tab.offsetWidth}px`;
    tabsPill.style.transform = `translateX(${tab.offsetLeft}px)`;
  }

  function applyTabFilter(tabKey, animate = true) {
    activeTab = tabKey;
    const targetTab = tabButtons.find((btn) => btn.dataset.tab === tabKey) || tabButtons[0];

    tabButtons.forEach((btn) => {
      const isCurrent = btn === targetTab;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-selected', String(isCurrent));
    });

    updateTabsPill(targetTab);

    if (hasGSAP) {
      window.gsap.killTweensOf(programCards);
    }

    const shown = [];
    programCards.forEach((card) => {
      const cats = (card.dataset.cat || '').split(/\s+/);
      const visible = tabKey === 'all' || cats.includes(tabKey);
      card.classList.toggle('is-hidden', !visible);
      if (visible) {
        shown.push(card);
      } else {
        card.style.opacity = '';
        card.style.transform = '';
      }
    });

    if (animate && hasGSAP && !reducedMotion && shown.length) {
      window.gsap.fromTo(
        shown,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.38, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    } else {
      shown.forEach((card) => {
        card.style.opacity = '';
        card.style.transform = '';
      });
    }

    if (hasGSAP && window.ScrollTrigger) {
      try {
        window.ScrollTrigger.refresh();
      } catch (_) {}
    }
  }

  function focusProgramCard(id) {
    const card = programCards.find((el) => el.dataset.id === id);
    if (!card) return;
    programCards.forEach((el) => el.classList.remove('is-highlighted'));
    card.classList.add('is-highlighted');
    scrollToTarget(`#pgrid .pcard[data-id="${id}"]`);
    setTimeout(() => card.classList.remove('is-highlighted'), 2400);
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTabFilter(btn.dataset.tab || 'all', true);
    });
  });

  // Configuration des liens CTA de chaque carte
  document.querySelectorAll('#pgrid .pcard__cta').forEach((cta) => {
    const id = cta.dataset.programId;
    const url = PROGRAM_LINKS[id] || '';
    if (url) {
      cta.setAttribute('href', url);
      cta.setAttribute('target', '_blank');
      cta.setAttribute('rel', 'noopener noreferrer');
    } else {
      cta.setAttribute('href', '#');
      cta.addEventListener('click', (e) => {
        e.preventDefault();
        showToast('Le lien vers la page dédiée de ce programme sera bientôt disponible.');
      });
    }
  });

  // Init : le sélecteur par défaut reste strictement sur « Tous » (sauf ?cat= dans l'URL)
  const urlParams = new URLSearchParams(window.location.search);
  const initialCat = urlParams.get('cat');
  const validCat = initialCat && tabButtons.some((b) => b.dataset.tab === initialCat) ? initialCat : 'all';
  applyTabFilter(validCat, false);

  const initialProg = urlParams.get('prog');
  if (initialProg) {
    setTimeout(() => focusProgramCard(initialProg), 180);
  }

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
      scrollToTarget('#programmes');
    });
  });

  // ---------- Simulateur d'orientation (Section 05) ----------
  const CATALOG_PROGRAMS = {
    '01': { title: 'MASTERCLASS PRIVÉE LE JEU DE LA VENTE AFRICA', img: './assets/programmes/prog-01.jpg' },
    '02': { title: "L'Art de se Présenter avec Impact", img: './assets/programmes/prog-02.jpg' },
    '03': { title: 'CLOSING+™', img: './assets/programmes/prog-03.jpg' },
    '04': { title: 'WÉBI+™', img: './assets/programmes/prog-04.jpg' },
    '05': { title: 'Fix Webi™', img: './assets/programmes/prog-05.jpg' },
    '06': { title: 'Masterclass Exclusive 2026', img: './assets/programmes/prog-06.jpg' },
    '07': { title: '(Afrique) 7 jours pour trouver tes 5 prochains clients', img: './assets/programmes/prog-07.jpg' },
    '08': { title: 'FORMATION Le Jeu de la Vente™ : Elite Pro', img: './assets/programmes/prog-08.jpg' },
    '09': { title: "L'Art de la Persuasion dans la Vente", img: './assets/programmes/prog-09.jpg' },
    '10': { title: '3 jours pour Transformer ta Façon de Vendre — avec Plaisir, Clarté et Impact.', img: './assets/programmes/prog-10.jpg' },
  };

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
      const card = programCards.find((el) => el.dataset.id === id);
      const meta = CATALOG_PROGRAMS[id];
      const title = card ? (card.dataset.title || '') : (meta ? meta.title : '');
      const img = card ? (card.dataset.img || '') : (meta ? meta.img : '');
      if (!title) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rec';
      btn.innerHTML = `
        <img src="${img}" alt="${title}">
        <span>
          <small>PROGRAMME ${id}</small>
          <strong>${title}</strong>
        </span>
        <span class="rec__go" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
        </span>
      `;
      btn.addEventListener('click', () => {
        if (card) {
          applyTabFilter('all', false);
          focusProgramCard(id);
        } else {
          window.location.href = `catalogue.html?prog=${id}`;
        }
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
  const loadedWistiaEmbeds = new Set();

  function ensureWistiaMediaScript(mediaId) {
    if (!mediaId || loadedWistiaEmbeds.has(mediaId)) return;
    loadedWistiaEmbeds.add(mediaId);
    const script = document.createElement('script');
    script.src = `https://fast.wistia.com/embed/${mediaId}.js`;
    script.async = true;
    script.type = 'module';
    document.head.appendChild(script);
  }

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
      if (Math.abs(dx) > 10) moved = true;
      reel.scrollLeft = startScroll - dx;
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      reel.classList.remove('is-drag');
      setTimeout(() => {
        moved = false;
      }, 60);
    });

    // Chargement Wistia au clic n'importe où sur la carte vidéo
    rcards.forEach((card) => {
      const screen = card.querySelector('.rcard__screen');
      if (!screen) return;

      screen.addEventListener('click', (e) => {
        if (moved) {
          e.preventDefault();
          return;
        }
        const mediaId = card.dataset.media;
        const aspect = card.dataset.aspect || '0.5625';
        if (!mediaId) return;

        ensureWistiaMediaScript(mediaId);

        // Mettre en pause les autres lecteurs Wistia déjà montés
        document.querySelectorAll('wistia-player').forEach((other) => {
          if (other.closest('.rcard') !== card && typeof other.pause === 'function') {
            try {
              other.pause();
            } catch (_) {}
          }
        });

        let player = screen.querySelector('wistia-player');
        if (!player) {
          player = document.createElement('wistia-player');
          player.setAttribute('media-id', mediaId);
          player.setAttribute('aspect', aspect);
          player.setAttribute('autoplay', '');
          player.setAttribute('playsinline', '');
          screen.appendChild(player);
        }

        card.classList.add('is-playing');

        if (window.customElements && typeof window.customElements.whenDefined === 'function') {
          window.customElements.whenDefined('wistia-player').then(() => {
            if (typeof player.play === 'function') {
              try {
                player.play();
              } catch (_) {}
            }
          });
        } else if (typeof player.play === 'function') {
          try {
            player.play();
          } catch (_) {}
        }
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
