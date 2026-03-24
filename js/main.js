/* ============================================================
   CHÂTEAU DES FLEURS — main.js
   Interactions: header scroll, mobile nav, dropdown,
   FAQ accordion, counter animation, reveal on scroll,
   scroll-to-top button.
   ============================================================ */

(function () {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ── 1. STICKY HEADER ──────────────────────────────────── */
  const header = $('#header');

  function updateHeader() {
    if (window.scrollY > 20) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ── 2. MOBILE BURGER / NAV ────────────────────────────── */
  const burger = $('#burgerBtn');
  const nav    = $('#mainNav');
  let navOpen  = false;

  function openNav() {
    navOpen = true;
    burger.classList.add('is-open');
    nav.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeNav() {
    navOpen = false;
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  burger.addEventListener('click', () => {
    navOpen ? closeNav() : openNav();
  });

  // Close nav when a link is clicked
  $$('.nav__link, .nav__dropdown a', nav).forEach(link => {
    link.addEventListener('click', () => {
      if (navOpen) closeNav();
    });
  });

  // Close nav on backdrop click / Escape
  document.addEventListener('click', e => {
    if (navOpen && !nav.contains(e.target) && !burger.contains(e.target)) {
      closeNav();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navOpen) closeNav();
  });

  /* ── 3. DROPDOWN ON MOBILE ─────────────────────────────── */
  // On mobile the dropdown is controlled by click, not hover
  $$('.nav__item--has-dropdown').forEach(item => {
    const btn = item.querySelector('.nav__btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const isMobile = window.innerWidth <= 900;
      if (!isMobile) return; // desktop: CSS :hover handles it

      const isOpen = item.classList.contains('is-open');
      // Close all others
      $$('.nav__item--has-dropdown').forEach(i => i.classList.remove('is-open'));
      if (!isOpen) item.classList.add('is-open');
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  /* ── 4. SMOOTH SCROLL for anchor links ─────────────────── */
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ── 5. FAQ ACCORDION ──────────────────────────────────── */
  $$('.faq__item').forEach(item => {
    const btn    = item.querySelector('.faq__q');
    const answer = item.querySelector('.faq__a');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';

      // Close all others
      $$('.faq__q').forEach(b => {
        b.setAttribute('aria-expanded', 'false');
        const a = b.closest('.faq__item').querySelector('.faq__a');
        if (a) {
          a.setAttribute('hidden', '');
          a.classList.remove('is-open');
        }
      });

      // Toggle current
      if (!expanded) {
        btn.setAttribute('aria-expanded', 'true');
        answer.removeAttribute('hidden');
        answer.classList.add('is-open');
        // Animate height
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ── 6. REVEAL ON SCROLL ───────────────────────────────── */
  const reveals = $$('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    reveals.forEach(el => observer.observe(el));
  } else {
    // Fallback: show all
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  /* ── 7. COUNTER ANIMATION ──────────────────────────────── */
  const counters = $$('.stats__num');

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(target)) return;

    const duration = 1400;
    const start    = performance.now();

    function update(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(ease * target);
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => counterObserver.observe(el));
  } else {
    counters.forEach(el => {
      el.textContent = el.getAttribute('data-target');
    });
  }

  /* ── 8. SCROLL-TO-TOP BUTTON ───────────────────────────── */
  const scrollTopBtn = $('#scrollTop');

  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 600) {
        scrollTopBtn.removeAttribute('hidden');
      } else {
        scrollTopBtn.setAttribute('hidden', '');
      }
    }, { passive: true });

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── 9. ACTIVE NAV LINK ON SCROLL ─────────────────────── */
  const sections = $$('section[id]');
  const navLinks = $$('.nav__link[href^="#"]');

  function updateActiveNav() {
    const scrollY = window.scrollY + 120;

    sections.forEach(section => {
      const top    = section.offsetTop;
      const height = section.offsetHeight;
      const id     = section.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('is-active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('is-active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

})();
