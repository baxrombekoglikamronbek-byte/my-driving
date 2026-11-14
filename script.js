const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');
const themeButton = document.querySelector('.theme-toggle');

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation?.classList.toggle('open', open);
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

themeButton?.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const dark = document.body.classList.contains('dark');
  themeButton.textContent = dark ? '☀' : '☾';
  try { localStorage.setItem('my-driving-theme', dark ? 'dark' : 'light'); } catch { /* Optional preference. */ }
});

try {
  if (localStorage.getItem('my-driving-theme') === 'dark') {
    document.body.classList.add('dark');
    if (themeButton) themeButton.textContent = '☀';
  }
} catch { /* Page works when browser storage is unavailable. */ }

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();
