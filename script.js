const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');
const themeButton = document.querySelector('.theme-toggle');
const loginDialog = document.querySelector('.login-dialog');

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
  navigation?.classList.toggle('open', open);
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Menyuni ochish');
  });
});

const setTheme = (dark) => {
  document.body.classList.toggle('dark', dark);
  if (themeButton) {
    themeButton.textContent = dark ? '☀' : '☾';
    themeButton.setAttribute('aria-label', dark ? 'Yorug‘ mavzuni yoqish' : 'Qorong‘i mavzuni yoqish');
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#121a15' : '#f6f8f6');
};

try { setTheme(localStorage.getItem('my-driving-theme') === 'dark'); }
catch { setTheme(false); }

themeButton?.addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark');
  setTheme(dark);
  try { localStorage.setItem('my-driving-theme', dark ? 'dark' : 'light'); } catch { /* Preference storage is optional. */ }
});

document.querySelectorAll('[data-open-login]').forEach((button) => {
  button.addEventListener('click', () => loginDialog?.showModal());
});

document.querySelector('.dialog-close')?.addEventListener('click', () => loginDialog?.close());
loginDialog?.addEventListener('click', (event) => {
  if (event.target === loginDialog) loginDialog.close();
});

document.querySelector('.login-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const status = document.querySelector('.login-status');
  if (status) status.textContent = 'Kirish hali backendga ulanmagan. Siz kiritgan ma’lumotlar yuborilmadi va saqlanmadi.';
});

const faqItems = document.querySelectorAll('.faq-item');
faqItems.forEach((item) => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    faqItems.forEach((other) => { if (other !== item) other.open = false; });
  });
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('visible'));
}
