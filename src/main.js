const desktopNav = window.matchMedia('(min-width: 48rem)');

// Add subtle bottom hairline once scrolled past the top.
const nav = document.getElementById('site-nav');
if (nav) {
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Docked mobile navigation drawer and backdrop scrim.
const menuBtn = document.getElementById('menu-btn');
const menu = document.getElementById('mobile-menu');
const backdrop = document.getElementById('menu-backdrop');
if (menuBtn && menu) {
  const iconOpen = menuBtn.querySelector('.icon-open');
  const iconClose = menuBtn.querySelector('.icon-close');

  const setMenu = (open, { restoreFocus = false } = {}) => {
    const wasOpen = menu.classList.contains('open');
    menu.classList.toggle('open', open);
    backdrop?.classList.toggle('open', open);
    nav?.classList.toggle('menu-open', open);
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
  backdrop?.addEventListener('click', () => setMenu(false));
  menu.addEventListener('click', e => {
    if (e.target instanceof Element && e.target.closest('a')) setMenu(false);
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

// Keep footer copyright year current (static fallback stays in HTML for no-JS).
const yearEl = document.getElementById('current-year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
