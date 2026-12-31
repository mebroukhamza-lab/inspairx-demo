const root = document.documentElement;
// Theme
document.querySelector('[data-theme-toggle]').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('icc-theme', next); } catch {}
});
// Mobile menu
const burger = document.querySelector('.burger');
const setMenu = open => { burger.setAttribute('aria-expanded', open); document.body.classList.toggle('menu-open', open); };
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
matchMedia('(min-width: 1240px)').addEventListener('change', () => setMenu(false));
// Profile tabs. Arrow keys follow the reading direction.
const tabs = [...document.querySelectorAll('[role=tab]')];
const select = i => tabs.forEach((t, j) => {
  t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1;
  document.getElementById(t.getAttribute('aria-controls')).toggleAttribute('data-off', i !== j);
});
tabs.forEach((t, i) => {
  t.addEventListener('click', () => select(i));
  t.addEventListener('keydown', e => {
    const step = root.dir === 'rtl' ? -1 : 1;
    const to = { ArrowRight: i + step, ArrowLeft: i - step, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); const n = (to + tabs.length) % tabs.length; select(n); tabs[n].focus();
  });
});
// Finished activities remove themselves
document.querySelectorAll('[data-until]').forEach(el => { if (Date.now() > Date.parse(el.dataset.until)) el.remove(); });
