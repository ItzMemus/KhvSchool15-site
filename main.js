/* ============================================================
   main.js — МБОУ СОШ №15 · Motion Design Site
   ============================================================ */

'use strict';

/* ---- Scroll Progress Bar ---- */
const progressBar = document.getElementById('scroll-progress');
function updateProgress() {
  const scrolled = window.scrollY;
  const total = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = total > 0 ? `${(scrolled / total) * 100}%` : '0%';
}
window.addEventListener('scroll', updateProgress, { passive: true });

/* ---- Header Shrink Fallback (browsers without scroll-driven animations) ---- */
if (!CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')) {
  const header = document.getElementById('site-header');
  const INITIAL_H = 80, FINAL_H = 56, SCROLL_DIST = 150;
  function updateHeader() {
    const pct = Math.min(1, window.scrollY / SCROLL_DIST);
    header.style.height = `${INITIAL_H - (INITIAL_H - FINAL_H) * pct}px`;
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
}

/* ---- Mobile Burger Menu ---- */
const burger    = document.getElementById('burger');
const mobileNav = document.getElementById('mobile-nav');

burger.addEventListener('click', () => {
  const open = burger.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
  mobileNav.classList.toggle('open', open);
  mobileNav.setAttribute('aria-hidden', !open);
  // toggle tabindex on nav links
  mobileNav.querySelectorAll('.nav-link').forEach(a => {
    a.setAttribute('tabindex', open ? '0' : '-1');
  });
});

// Close mobile nav on link click
mobileNav.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('open');
    mobileNav.setAttribute('aria-hidden', 'true');
    mobileNav.querySelectorAll('.nav-link').forEach(a => a.setAttribute('tabindex', '-1'));
  });
});

/* ---- Reveal on Scroll (IntersectionObserver) ---- */
const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

// stagger siblings with data-delay attribute
function getDelay(el) {
  const d = parseInt(el.dataset.delay ?? '0', 10);
  return d * 120; // ms per step
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const delay = getDelay(entry.target);
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay);
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

// Respect reduced-motion: show immediately without animation
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  revealEls.forEach(el => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
} else {
  revealEls.forEach(el => revealObserver.observe(el));
}

/* ---- Animated Counter ---- */
function animateCounter(el, target, duration = 1800) {
  const start = performance.now();
  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  }
  requestAnimationFrame(step);
}

function getSchoolAge() {
  const founded = new Date(1962, 6, 6); // 6 июля 1962 (месяц 0-based)
  const now = new Date();
  let age = now.getFullYear() - founded.getFullYear();
  const m = now.getMonth() - founded.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < founded.getDate())) age--;
  return age;
}

const statNums = document.querySelectorAll('.stat-num[data-target], .stat-num[data-dynamic-age]');
let countersStarted = false;

const counterObserver = new IntersectionObserver(
  (entries) => {
    if (countersStarted) return;
    const anyVisible = entries.some(e => e.isIntersecting);
    if (!anyVisible) return;
    countersStarted = true;
    statNums.forEach(el => {
      const target = el.hasAttribute('data-dynamic-age')
        ? getSchoolAge()
        : parseInt(el.dataset.target, 10);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.textContent = target;
      } else {
        animateCounter(el, target);
      }
    });
  },
  { threshold: 0.3 }
);

statNums.forEach(el => counterObserver.observe(el));

/* ---- Contact Form ---- */
const form    = document.getElementById('contact-form');
const success = document.getElementById('form-success');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  // Simple client-side validation
  let valid = true;
  form.querySelectorAll('[required]').forEach(input => {
    input.style.borderColor = '';
    if (!input.value.trim()) {
      input.style.borderColor = '#f5576c';
      valid = false;
    }
  });

  const emailInput = form.querySelector('[type="email"]');
  if (emailInput && emailInput.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value)) {
    emailInput.style.borderColor = '#f5576c';
    valid = false;
  }

  if (!valid) return;

  // Simulate send
  const btn = form.querySelector('[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Отправка…';

  setTimeout(() => {
    success.textContent = 'Сообщение отправлено. Мы свяжемся с вами в ближайшее время.';
    form.reset();
    btn.disabled = false;
    btn.textContent = 'Отправить сообщение';
    setTimeout(() => { success.textContent = ''; }, 6000);
  }, 1200);
});

/* ---- Parallax fallback for hero blobs ---- */
/* (убрано: фоновые пятна удалены из верстки) */

/* ---- Smooth active nav highlight ---- */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav .nav-link, .mobile-nav .nav-link');

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        const isActive = link.getAttribute('href') === `#${id}`;
        link.style.color = isActive ? 'var(--clr-text)' : '';
      });
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);

sections.forEach(s => navObserver.observe(s));

/* ---- Admission Tabs Switcher ---- */
const admissionTabs = document.querySelectorAll('.admission-tab');
const admissionPanels = document.querySelectorAll('.admission-panel');

admissionTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const targetId = tab.getAttribute('aria-controls');
    if (!targetId) return;

    admissionTabs.forEach(t => {
      const isCurrent = t === tab;
      t.classList.toggle('active', isCurrent);
      t.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      t.setAttribute('tabindex', isCurrent ? '0' : '-1');
    });

    admissionPanels.forEach(panel => {
      const match = panel.id === targetId;
      panel.classList.toggle('active', match);
      panel.setAttribute('aria-hidden', match ? 'false' : 'true');
    });
  });
});

/* ---- High-Contrast (Версия для слабовидящих) ---- */
const accessToggle = document.getElementById('access-toggle');
accessToggle.addEventListener('click', () => {
  const on = document.body.classList.toggle('high-contrast');
  accessToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
});

/* ---- Theme (светлая / тёмная) ---- */
const themeToggle = document.getElementById('theme-toggle');
const THEME_KEY = 'school15-theme';

function applyTheme(theme, persist) {
  const dark = theme === 'dark';
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  themeToggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
  themeToggle.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
  if (persist) {
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* приватный режим */ }
  }
}

// Стартовое состояние: значение из localStorage уже применено в <head>.
applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  applyTheme(isDark ? 'light' : 'dark', true);
});
