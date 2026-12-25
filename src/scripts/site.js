// Theme button and small-screen menu, on every page.
const root = document.documentElement, theme = document.querySelector('[data-theme-button]');
const show = () => theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('mt-theme', root.dataset.theme); } catch {}
  show();
});
show();

const menu = document.getElementById('menu');
document.querySelector('[data-menu]').addEventListener('click', () => menu.showModal());
menu.addEventListener('click', e => { if (e.target.closest('a,[data-menu-close]')) menu.close(); });
