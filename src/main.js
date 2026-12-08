const SPARK_COLORS = ['#db3c23', '#8b5cf6', '#f59e0b', '#3eb549', '#567cfd'];
// Exact 6 angles from the thinking.tools logo: horizontal + 45° diagonals on both sides.
const SPARK_ANGLES = [0, 45, 315, 180, 135, 225];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktopNav = window.matchMedia('(min-width: 48rem)');

// Nav turns into frosted glass once the page moves.
const nav = document.getElementById('site-nav');
if (nav) {
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Mobile menu drawer.
const menuBtn = document.getElementById('menu-btn');
const menu = document.getElementById('mobile-menu');
if (menuBtn && menu) {
  const iconOpen = menuBtn.querySelector('.icon-open');
  const iconClose = menuBtn.querySelector('.icon-close');

  const setMenu = (open, { restoreFocus = false } = {}) => {
    const wasOpen = menu.classList.contains('open');
    menu.classList.toggle('open', open);
    if ('inert' in menu) menu.inert = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    iconOpen?.classList.toggle('hidden', open);
    iconClose?.classList.toggle('hidden', !open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (wasOpen && !open && restoreFocus) menuBtn.focus();
  };

  setMenu(false);

  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => {
    if (e.target instanceof Element && e.target.closest('a')) setMenu(false);
  });
  window.addEventListener('pointerdown', e => {
    if (menu.classList.contains('open') && e.target instanceof Element && !e.target.closest('#site-nav')) {
      setMenu(false);
    }
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false, { restoreFocus: true });
    }
  });
  desktopNav.addEventListener('change', e => {
    if (e.matches && menu.classList.contains('open')) setMenu(false);
  });
}

// Scroll reveal: each [data-reveal] block rises in once; simultaneous blocks cascade.
const revealTargets = document.querySelectorAll('[data-reveal]');
if (revealTargets.length > 0) {
  if ('IntersectionObserver' in window) {
    const show = (el, i = 0) => {
      el.style.setProperty('--i', String(i));
      el.classList.add('in');
      io.unobserve(el);
    };
    const io = new IntersectionObserver(
      entries => {
        const shown = entries.filter(entry => entry.isIntersecting);
        shown.forEach((entry, i) => show(entry.target, (i * 10) / Math.max(shown.length, 10)));
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    for (const el of revealTargets) io.observe(el);

    // Reveal immediately if keyboard focus lands inside a not-yet-visible block.
    window.addEventListener('focusin', e => {
      if (!(e.target instanceof Element)) return;
      const el = e.target.closest('[data-reveal]:not(.in)');
      if (el) show(el);
    });
  } else {
    for (const el of revealTargets) el.classList.add('in');
  }
}

// Keep footer copyright year current (static fallback stays in HTML for no-JS).
const yearEl = document.getElementById('current-year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Logo-ray click sparks on non-interactive surfaces (skipped for reduced motion / touch).
document.addEventListener('click', e => {
  if (reducedMotion.matches || window.matchMedia('(pointer: coarse)').matches) return;
  if (!(e.target instanceof Element)) return;
  if (!getComputedStyle(e.target).cursor.startsWith('url(')) return;

  const container = document.createElement('div');
  container.className = 'sparkle-container';
  container.style.left = `${e.clientX}px`;
  container.style.top = `${e.clientY}px`;

  for (const angle of SPARK_ANGLES) {
    const spark = document.createElement('div');
    spark.className = 'spark';

    const distance = 40 + Math.random() * 30;
    const size = 0.6 + Math.random() * 0.6;
    const delay = Math.random() * 0.08;
    const color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];

    spark.style.cssText = `
      --rotation: rotate(${angle}deg);
      --distance: ${distance}px;
      background: ${color};
      transform: rotate(${angle}deg);
      animation-delay: ${delay}s;
      animation-duration: ${0.4 + Math.random() * 0.2}s;
      width: ${32 * size}px;
      height: ${6 * size}px;
    `;

    container.appendChild(spark);
  }

  document.body.appendChild(container);
  window.setTimeout(() => container.remove(), 800);
});
