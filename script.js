/**
 * OK DEVELOPERS – script.js
 * Interactive Behaviours: Sticky Nav, Smooth Scroll, Mobile Menu,
 * Stat Counter, Project Filter, Testimonial Slider, Form Validation,
 * Hero Particles, Back-to-Top, WhatsApp Button.
 */

'use strict';

/* ──────────────────────────────────────────────
   DOM READY
   ────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initStatCounters();
  initParticles();
  initProjectFilter();
  initTestimonialSlider();
  initContactForm();
  initScrollAnimations();
  initBackToTop();
  initFooterYear();
  initActiveNavLinks();
});


/* ──────────────────────────────────────────────
   STICKY NAVBAR
   ────────────────────────────────────────────── */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load
}


/* ──────────────────────────────────────────────
   MOBILE MENU
   ────────────────────────────────────────────── */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('nav-menu');
  if (!hamburger || !navMenu) return;

  const toggle = (open) => {
    const isOpen = open !== undefined ? open : !hamburger.classList.contains('open');
    hamburger.classList.toggle('open', isOpen);
    navMenu.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  hamburger.addEventListener('click', () => toggle());

  // Close menu on nav link click
  navMenu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => toggle(false));
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('open') &&
        !navMenu.contains(e.target) &&
        !hamburger.contains(e.target)) {
      toggle(false);
    }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      toggle(false);
      hamburger.focus();
    }
  });
}


/* ──────────────────────────────────────────────
   ANIMATED STAT COUNTERS
   ────────────────────────────────────────────── */
function initStatCounters() {
  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statNumbers.length) return;

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const animateCounter = (el) => {
    const target   = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1800;
    const start    = performance.now();

    const step = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.floor(easeOut(progress) * target);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(el => observer.observe(el));
}


/* ──────────────────────────────────────────────
   HERO PARTICLES
   ────────────────────────────────────────────── */
function initParticles() {
  const container = document.getElementById('hero-particles');
  if (!container || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const COUNT = 22;
  for (let i = 0; i < COUNT; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size    = Math.random() * 5 + 2;
    const left    = Math.random() * 100;
    const delay   = Math.random() * 12;
    const dur     = Math.random() * 8 + 10;
    const opacity = Math.random() * 0.4 + 0.1;

    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${left}%; bottom:-20px;
      opacity:${opacity};
      animation-delay:${delay}s;
      animation-duration:${dur}s;
    `;
    container.appendChild(p);
  }
}


/* ──────────────────────────────────────────────
   PROJECT FILTER
   ────────────────────────────────────────────── */
function initProjectFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      // Update active button
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      // Filter cards with animation
      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        const show = filter === 'all' || category === filter;

        if (show) {
          card.classList.remove('hidden');
          card.style.animation = 'none';
          // Trigger reflow
          void card.offsetWidth;
          card.style.animation = 'fadeUp 0.5s ease forwards';
        } else {
          card.style.animation = 'none';
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            card.classList.add('hidden');
            card.style.opacity = '';
            card.style.transform = '';
          }, 300);
        }
      });
    });
  });
}


/* ──────────────────────────────────────────────
   TESTIMONIAL SLIDER
   ────────────────────────────────────────────── */
function initTestimonialSlider() {
  const track    = document.getElementById('testimonials-track');
  const prevBtn  = document.getElementById('prev-btn');
  const nextBtn  = document.getElementById('next-btn');
  const dotsWrap = document.getElementById('testimonial-dots');
  if (!track || !prevBtn || !nextBtn) return;

  const cards = track.querySelectorAll('.testimonial-card');
  const total = cards.length;
  let current = 0;
  let autoplayTimer;

  // Create dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-selected', String(i === 0));
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const getDots = () => dotsWrap.querySelectorAll('.dot');

  const goTo = (index) => {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    getDots().forEach((d, i) => {
      d.classList.toggle('active', i === current);
      d.setAttribute('aria-selected', String(i === current));
    });
    resetAutoplay();
  };

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Keyboard navigation
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  // Swipe / touch support
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
  });

  // Autoplay
  const resetAutoplay = () => {
    clearInterval(autoplayTimer);
    autoplayTimer = setInterval(() => goTo(current + 1), 5500);
  };
  resetAutoplay();

  // Pause on hover
  const slider = document.getElementById('testimonials-slider');
  if (slider) {
    slider.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
    slider.addEventListener('mouseleave', resetAutoplay);
  }
}


/* ──────────────────────────────────────────────
   CONTACT FORM VALIDATION
   ────────────────────────────────────────────── */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const successMsg = document.getElementById('form-success');
  const submitBtn  = document.getElementById('submit-btn');
  const btnText    = document.getElementById('btn-text');

  const validators = {
    name:    (v) => v.trim().length >= 2 ? '' : 'Please enter your full name (min. 2 characters).',
    email:   (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.',
    service: (v) => v ? '' : 'Please select a service.',
    message: (v) => v.trim().length >= 15 ? '' : 'Please enter a message (min. 15 characters).',
  };

  const showError = (fieldId, msg) => {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(`${fieldId}-error`);
    if (input) input.classList.toggle('error', !!msg);
    if (error) error.textContent = msg;
  };

  const validateField = (fieldId) => {
    const input = document.getElementById(fieldId);
    if (!input || !validators[fieldId]) return true;
    const msg = validators[fieldId](input.value);
    showError(fieldId, msg);
    return !msg;
  };

  // Live validation on blur
  ['name', 'email', 'service', 'message'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('blur', () => validateField(id));
      el.addEventListener('input', () => {
        if (el.classList.contains('error')) validateField(id);
      });
    }
  });

  // Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = ['name', 'email', 'service', 'message'];
    const allValid = fields.map(validateField).every(Boolean);
    if (!allValid) {
      // Focus first invalid field
      const firstError = form.querySelector('.error');
      firstError?.focus();
      return;
    }

    // Simulate submission (loading state)
    submitBtn.disabled = true;
    if (btnText) btnText.textContent = 'Sending...';
    submitBtn.style.opacity = '0.7';

    await new Promise(resolve => setTimeout(resolve, 1600));

    // Show success
    form.querySelectorAll('input, select, textarea').forEach(el => el.value = '');
    form.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));

    if (successMsg) {
      successMsg.removeAttribute('aria-hidden');
      successMsg.style.display = 'flex';
    }

    submitBtn.disabled = false;
    submitBtn.style.opacity = '';
    if (btnText) btnText.textContent = 'Send Message';

    // Auto-hide success after 6s
    setTimeout(() => {
      if (successMsg) {
        successMsg.setAttribute('aria-hidden', 'true');
        successMsg.style.display = '';
      }
    }, 6000);
  });
}


/* ──────────────────────────────────────────────
   SCROLL ANIMATIONS (Intersection Observer)
   ────────────────────────────────────────────── */
function initScrollAnimations() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const animatedEls = document.querySelectorAll(
    '.service-card, .project-card, .testimonial-card, .about-accent-box, .contact-info-item, .feature-item, .about-img-wrap'
  );

  animatedEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = `opacity 0.6s ease ${(i % 4) * 0.08}s, transform 0.6s ease ${(i % 4) * 0.08}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  animatedEls.forEach(el => observer.observe(el));
}


/* ──────────────────────────────────────────────
   BACK TO TOP
   ────────────────────────────────────────────── */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


/* ──────────────────────────────────────────────
   FOOTER YEAR
   ────────────────────────────────────────────── */
function initFooterYear() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}


/* ──────────────────────────────────────────────
   ACTIVE NAV LINK (Scroll Spy)
   ────────────────────────────────────────────── */
function initActiveNavLinks() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height'), 10) || 80;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          const href = link.getAttribute('href');
          link.classList.toggle('active', href === `#${id}`);
        });
      }
    });
  }, { rootMargin: `-${navHeight}px 0px -55% 0px`, threshold: 0 });

  sections.forEach(sec => observer.observe(sec));
}
