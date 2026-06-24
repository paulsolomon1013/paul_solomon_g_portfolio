/* ================================================================
   Paul Solomon — Portfolio JavaScript
   Author   : Paul Solomon
   Version  : 1.0
   ================================================================

   TABLE OF CONTENTS
   1.  DOM Utility
   2.  Preloader
   3.  Custom Cursor
   4.  Navbar — Scroll & Active Link
   5.  Mobile Menu Toggle
   6.  Smooth Scroll
   7.  Particle System (Canvas)
   8.  Scroll Reveal Animation
   9.  Skill Bar Animation
   10. Portfolio Filter
   11. Contact Form Validation
   12. Footer Year
   13. Init
================================================================ */

'use strict';

/* ----------------------------------------------------------------
   1. DOM UTILITY
---------------------------------------------------------------- */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

/* ----------------------------------------------------------------
   2. PRELOADER
---------------------------------------------------------------- */
function initPreloader() {
  const preloader = $('#preloader');
  if (!preloader) return;

  // Minimum display time so the animation is visible
  const minTime = 1500; // ms
  const startTime = Date.now();

  window.addEventListener('load', () => {
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, minTime - elapsed);

    setTimeout(() => {
      preloader.classList.add('hidden');
      // Remove from DOM after transition ends
      preloader.addEventListener('transitionend', () => preloader.remove(), { once: true });
    }, remaining);
  });
}

/* ----------------------------------------------------------------
   3. CUSTOM CURSOR
---------------------------------------------------------------- */
function initCustomCursor() {
  const dot     = $('#cursor-dot');
  const outline = $('#cursor-outline');
  if (!dot || !outline) return;

  // Smooth cursor with lerp
  let mouseX = 0, mouseY = 0;
  let outlineX = 0, outlineY = 0;
  let dotX = 0, dotY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    // Dot follows instantly
    dotX += (mouseX - dotX) * 0.85;
    dotY += (mouseY - dotY) * 0.85;
    dot.style.left = dotX + 'px';
    dot.style.top  = dotY + 'px';

    // Outline lags behind with lerp
    outlineX += (mouseX - outlineX) * 0.12;
    outlineY += (mouseY - outlineY) * 0.12;
    outline.style.left = outlineX + 'px';
    outline.style.top  = outlineY + 'px';

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover state for interactive elements
  const hoverTargets = 'a, button, .service-card, .project-card, .skill-card, .filter-btn, .social-icon, input, textarea';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.add('cursor-hovering');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.remove('cursor-hovering');
    }
  });

  // Hide when mouse leaves window
  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
    outline.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity = '1';
    outline.style.opacity = '1';
  });
}

/* ----------------------------------------------------------------
   4. NAVBAR — SCROLL & ACTIVE LINK
---------------------------------------------------------------- */
function initNavbar() {
  const navbar   = $('#navbar');
  const navLinks = $$('.nav-link');
  const sections = $$('section[id]');
  if (!navbar) return;

  // Scroll-based navbar style
  function onScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Highlight active nav link based on scroll position
    let currentId = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 80) - 20;
      if (window.scrollY >= sectionTop) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on init
}

/* ----------------------------------------------------------------
   5. MOBILE MENU TOGGLE
---------------------------------------------------------------- */
function initMobileMenu() {
  const btn        = $('#hamburger-btn');
  const mobileMenu = $('#mobile-menu');
  const mobileLinks = $$('.mobile-link');
  if (!btn || !mobileMenu) return;

  function toggleMenu(open) {
    btn.classList.toggle('open', open);
    mobileMenu.classList.toggle('open', open);
    document.body.classList.toggle('no-scroll', open);
    btn.setAttribute('aria-expanded', String(open));
  }

  btn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    toggleMenu(!isOpen);
  });

  // Close on link click
  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Close on overlay click
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) toggleMenu(false);
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      toggleMenu(false);
    }
  });
}

/* ----------------------------------------------------------------
   6. SMOOTH SCROLL (polyfill-style for older browsers)
---------------------------------------------------------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = anchor.getAttribute('href');
      if (target === '#' || target === '#!') return;
      const el = document.querySelector(target);
      if (!el) return;

      e.preventDefault();
      const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
      const top = el.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ----------------------------------------------------------------
   7. PARTICLE SYSTEM (Canvas)
---------------------------------------------------------------- */
function initParticles() {
  const canvas = $('#particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles;

  // Resize handler
  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  // Particle class
  class Particle {
    constructor() { this.reset(); }

    reset() {
      this.x    = Math.random() * W;
      this.y    = Math.random() * H;
      this.r    = Math.random() * 2.5 + 0.5;
      this.vx   = (Math.random() - 0.5) * 0.4;
      this.vy   = (Math.random() - 0.5) * 0.4;
      this.alpha = Math.random() * 0.5 + 0.15;
      // Random teal-ish colour
      const hue = 170 + Math.random() * 30;
      this.color = `hsla(${hue}, 70%, 65%, ${this.alpha})`;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      // Wrap around
      if (this.x < 0)  this.x = W;
      if (this.x > W)  this.x = 0;
      if (this.y < 0)  this.y = H;
      if (this.y > H)  this.y = 0;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  // Initialise particles
  function init() {
    resize();
    const count = Math.min(80, Math.floor((W * H) / 12000));
    particles = Array.from({ length: count }, () => new Particle());
  }

  // Draw connecting lines between nearby particles
  function drawLines() {
    const maxDist = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,196,180,${0.12 * (1 - dist / maxDist)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  // Animation loop
  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p) => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(animate);
  }

  init();
  animate();

  // Resize debounce
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { init(); }, 200);
  });
}

/* ----------------------------------------------------------------
   8. SCROLL REVEAL ANIMATION
---------------------------------------------------------------- */
function initScrollReveal() {
  const revealEls = $$('.reveal-left, .reveal-right, .reveal-up');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Respect animation delay from CSS variable
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target); // fire once
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* ----------------------------------------------------------------
   9. SKILL BAR ANIMATION
---------------------------------------------------------------- */
function initSkillBars() {
  const skillFills = $$('.skill-fill');
  if (!skillFills.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const fill = entry.target;
          const width = fill.getAttribute('data-width') || '0';
          // Small delay so the section reveal completes first
          setTimeout(() => {
            fill.style.width = width + '%';
          }, 200);
          observer.unobserve(fill);
        }
      });
    },
    { threshold: 0.5 }
  );

  skillFills.forEach((el) => observer.observe(el));
}

/* ----------------------------------------------------------------
   10. PORTFOLIO FILTER
---------------------------------------------------------------- */
function initPortfolioFilter() {
  const filterBtns = $$('.filter-btn');
  const cards      = $$('.project-card');
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      // Update active button
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      // Show/hide cards with animation
      cards.forEach((card) => {
        const categories = card.getAttribute('data-category') || '';
        const isVisible  = filter === 'all' || categories.includes(filter);

        if (isVisible) {
          card.style.animation = 'none';
          card.classList.remove('hidden');
          requestAnimationFrame(() => {
            card.style.animation = '';
            card.style.animationName = 'fadeInUp';
            card.style.animationDuration = '0.5s';
            card.style.animationFillMode = 'both';
          });
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* ----------------------------------------------------------------
   11. CONTACT FORM VALIDATION
---------------------------------------------------------------- */
function initContactForm() {
  const form       = $('#contact-form');
  const submitBtn  = $('#form-submit-btn');
  const successDiv = $('#form-success');
  if (!form) return;

  const fields = {
    'contact-name':    { errorId: 'name-error',    label: 'Full name',      pattern: /^.{2,}$/ },
    'contact-email':   { errorId: 'email-error',   label: 'Email address',  pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    'contact-subject': { errorId: 'subject-error', label: 'Subject',        pattern: /^.{3,}$/ },
    'contact-message': { errorId: 'message-error', label: 'Message',        pattern: /^.{10,}$/ },
  };

  function validateField(id) {
    const input = document.getElementById(id);
    const { errorId, label, pattern } = fields[id];
    const errorEl = document.getElementById(errorId);
    if (!input || !errorEl) return true;

    const val   = input.value.trim();
    let valid   = true;
    let message = '';

    if (!val) {
      valid   = false;
      message = `${label} is required.`;
    } else if (!pattern.test(val)) {
      valid   = false;
      message = id === 'contact-email'
        ? 'Please enter a valid email address.'
        : id === 'contact-message'
          ? 'Message must be at least 10 characters.'
          : `${label} must be at least 3 characters.`;
    }

    input.classList.toggle('error', !valid);
    errorEl.textContent = message;
    return valid;
  }

  // Live validation on blur
  Object.keys(fields).forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(id));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(id);
    });
  });

  // Submit handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Validate all fields
    const allValid = Object.keys(fields).map((id) => validateField(id)).every(Boolean);
    if (!allValid) return;

    // Simulate sending (replace with fetch/API in production)
    submitBtn.disabled = true;
    $('#form-submit-btn .btn-text').style.display = 'none';
    $('#form-submit-btn .btn-loading').style.display = 'inline-flex';

    setTimeout(() => {
      // Reset UI
      submitBtn.disabled = false;
      $('#form-submit-btn .btn-text').style.display = 'inline-flex';
      $('#form-submit-btn .btn-loading').style.display = 'none';

      // Show success message
      form.reset();
      if (successDiv) {
        successDiv.textContent = '🎉 Message sent! I\'ll get back to you within 24 hours.';
        successDiv.classList.add('show');
        setTimeout(() => successDiv.classList.remove('show'), 5000);
      }
    }, 2000);
  });
}

/* ----------------------------------------------------------------
   12. FOOTER YEAR
---------------------------------------------------------------- */
function initFooterYear() {
  const yearEl = $('#footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ----------------------------------------------------------------
   13. INIT — run everything on DOMContentLoaded
---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initCustomCursor();
  initNavbar();
  initMobileMenu();
  initSmoothScroll();
  initScrollReveal();
  initSkillBars();
  initPortfolioFilter();
  initContactForm();
  initFooterYear();

  // Particles — short defer so layout is stable
  requestAnimationFrame(initParticles);
});
