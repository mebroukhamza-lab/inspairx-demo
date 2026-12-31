const root = document.documentElement;
// Theme
const themeBtn = document.querySelector('[data-theme-toggle]');
themeBtn.setAttribute('aria-pressed', root.dataset.theme === 'dark');
themeBtn.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  themeBtn.setAttribute('aria-pressed', next === 'dark');
  try { localStorage.setItem('icc-theme', next); } catch {}
});
// Mobile menu
const burger = document.querySelector('.burger');
const setMenu = open => { burger.setAttribute('aria-expanded', open); document.body.classList.toggle('menu-open', open); };
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
document.getElementById('menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
// Close when the visitor taps or tabs outside the header
const header = document.querySelector('.top');
document.addEventListener('pointerdown', e => { if (!header.contains(e.target)) setMenu(false); });
header.addEventListener('focusout', e => { if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false); });
matchMedia('(min-width: 1300px)').addEventListener('change', () => setMenu(false));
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

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get: () => { try { return JSON.parse(localStorage.getItem('icc-demo')) || {}; } catch { return {}; } }, set: v => { try { localStorage.setItem('icc-demo', JSON.stringify(v)); } catch {} } };
const toast = text => { const t = $('.toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3000); };
// Keep filters and position when switching language
$('[data-lang]').addEventListener('click', e => { e.currentTarget.href = e.currentTarget.getAttribute('href').split(/[?#]/)[0] + location.search + location.hash; });

// Countdown to the next activity
const tick = () => $$('[data-start]').forEach(el => {
  const min = Math.floor((Date.parse(el.dataset.start) - Date.now()) / 6e4);
  el.hidden = false;
  if (min <= 0) { el.textContent = el.dataset.live; return; }
  const unit = (n, u) => new Intl.NumberFormat(root.lang === 'ar' ? 'ar-u-nu-latn' : 'fr', { style: 'unit', unit: u, unitDisplay: 'long' }).format(n);
  const d = Math.floor(min / 1440), h = Math.floor(min / 60) % 24;
  $('b', el).textContent = (d ? [unit(d, 'day'), unit(h, 'hour')] : [unit(h, 'hour'), unit(min % 60, 'minute')]).join(root.lang === 'ar' ? ' و' : ' et ');
});
tick(); setInterval(tick, 3e4);

// Sections rise once as they come into view; anything already on screen stays put
if (!calm && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(list => list.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    seen.unobserve(target); target.classList.add('in');
    $$('[data-to]', target).forEach(b => { const end = +b.dataset.to, t0 = performance.now(); const run = t => { const k = Math.min((t - t0) / 900, 1); b.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); });
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('main > section:not(.hero):not(.intro)').forEach(s => { if (s.getBoundingClientRect().top > innerHeight) { s.classList.add('rise'); seen.observe(s); } });
}

// Photo viewer
const shots = $$('.shot'), lb = $('.lb'); let at = 0;
const showShot = i => { at = (i + shots.length) % shots.length; const im = $('img', lb), cap = $('figcaption', shots[at]).textContent; im.src = shots[at].href; im.alt = cap; $('figcaption', lb).textContent = `${cap} (${at + 1}/${shots.length})`; };
shots.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); showShot(i); lb.showModal(); }));
lb.addEventListener('click', e => { const b = e.target.closest('[data-lb]'); if (e.target === lb || b?.dataset.lb === 'close') lb.close(); else if (b) showShot(at + +b.dataset.lb); });
lb.addEventListener('keydown', e => { const s = root.dir === 'rtl' ? -1 : 1; if (e.key === 'ArrowRight') showShot(at + s); if (e.key === 'ArrowLeft') showShot(at - s); });
lb.addEventListener('close', () => shots[at]?.focus());

// Programme filters, kept in the address so a filtered view can be shared
if ($('[data-filters]')) {
  const q = $('#q'), radios = $$('[name=profile]'), cards = $$('.flags li'), found = $('.found'), params = new URLSearchParams(location.search);
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/[’']/g, '');
  const apply = () => {
    const p = radios.find(r => r.checked).value, text = plain(q.value.trim()); let n = 0;
    cards.forEach(c => { const ok = (!p || c.dataset.for.split(' ').includes(p)) && plain(c.textContent).includes(text); c.hidden = !ok; n += ok; });
    found.textContent = `${n} ${n === 1 || (root.lang === 'ar' && n > 10) ? found.dataset.one : found.dataset.many}`; $('.none').hidden = n > 0; found.hidden = !n;
    const next = new URLSearchParams(); if (p) next.set('profile', p); if (q.value.trim()) next.set('q', q.value.trim());
    history.replaceState(null, '', location.pathname + (next.size ? '?' + next : ''));
  };
  (radios.find(r => r.value === params.get('profile')) || radios[0]).checked = true; q.value = params.get('q') || '';
  radios.forEach(r => r.addEventListener('change', apply)); q.addEventListener('input', apply);
  $('[data-reset]').addEventListener('click', () => { radios[0].checked = true; q.value = ''; apply(); q.focus(); });
  apply();
}

// Demo forms: checked here, saved on this device only, never sent
$$('form[data-kind]').forEach(form => {
  const plan = new URLSearchParams(location.search).get('plan')?.toUpperCase(), pick = $$('[name=plan]', form).find(r => r.value === plan); if (pick) pick.checked = true;
  const check = el => {
    const v = el.value.trim(); let m = '';
    if (el.type === 'checkbox') m = el.required && !el.checked ? form.dataset.check : '';
    else if (el.required && !v) m = form.dataset.req;
    else if (v && el.type === 'email' && !/^\S+@\S+\.\S{2,}$/.test(v)) m = form.dataset.mail;
    else if (v && el.type === 'tel' && !/^\+?\d{9,14}$/.test(v.replace(/[\s().-]/g, ''))) m = form.dataset.tel;
    const p = document.getElementById(el.id + '-e'); p.textContent = m; p.hidden = !m; el.setAttribute('aria-invalid', !!m); return !m;
  };
  const fields = $$('.field input, .field textarea', form);
  fields.forEach(el => { el.addEventListener('blur', () => { if (el.type !== 'checkbox' && el.value.trim()) check(el); }); el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); const c = document.getElementById(el.id + '-c'); if (c) c.textContent = `${el.value.length} / 500`; }); });
  const done = $('.done', form.parentElement);
  form.addEventListener('submit', e => {
    e.preventDefault(); const bad = fields.filter(el => !check(el)); if (bad.length) { bad[0].focus(); return; }
    const all = store.get(); all[form.dataset.kind] = { ...Object.fromEntries(new FormData(form)), at: Date.now() }; store.set(all);
    form.hidden = true; done.hidden = false; done.focus();
  });
  $('[data-again]', done).addEventListener('click', () => { form.reset(); form.hidden = false; done.hidden = true; $('input', form).focus(); });
});

// Member space preview
const space = $('[data-member]');
if (space) {
  const steps = JSON.parse(space.dataset.steps), L = JSON.parse(space.dataset.labels), card = $('.now', space), clamp = n => Math.min(7, Math.max(0, n | 0));
  let cur = clamp(store.get().step);
  const draw = () => {
    $('[data-pos]', space).textContent = `${L.step} ${cur + 1} ${L.of} 8`; $('progress', space).value = cur + 1;
    $$('[data-step]', space).forEach((b, i) => { b.classList.toggle('past', i < cur); if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    $('.who', card).textContent = steps[cur][1]; $('h3', card).textContent = steps[cur][0]; $('.what', card).textContent = steps[cur][2];
    $('.after', card).textContent = cur < 7 ? `${L.upcoming}${root.lang === 'ar' ? '' : ' '}: ${steps[cur + 1][0]}` : L.last;
    $$('[data-move]', card).forEach(b => b.setAttribute('aria-disabled', b.dataset.move === '1' ? cur === 7 : cur === 0));
  };
  const go = n => { cur = clamp(n); store.set({ ...store.get(), step: cur }); draw(); };
  $$('[data-step]', space).forEach(b => b.addEventListener('click', () => go(+b.dataset.step)));
  $$('[data-move]', card).forEach(b => b.addEventListener('click', () => go(cur + +b.dataset.move)));
  const list = () => {
    const all = store.get(), kinds = Object.keys(L.kinds).filter(k => all[k]);
    $('[data-saved]', space).replaceChildren(...kinds.map(k => { const li = document.createElement('li'), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = L.kinds[k] + (all[k].plan ? ' ' + all[k].plan : ''); s.textContent = `${L.local} (${new Date(all[k].at).toLocaleDateString(root.lang === 'ar' ? 'ar-MA-u-nu-latn' : 'fr')})`; d.append(b, s); li.append(d); return li; }));
    $('[data-empty]', space).hidden = kinds.length > 0; $('[data-wipe]', space).hidden = !kinds.length;
  };
  $('[data-wipe]', space).addEventListener('click', () => { try { localStorage.removeItem('icc-demo'); } catch {} cur = 0; draw(); list(); toast(L.deleted); $('[data-empty] a', space).focus(); });
  draw(); list();
}

// Share
$('[data-share]')?.addEventListener('click', async e => {
  const link = location.href.split('#')[0], done = e.currentTarget.dataset.copied;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: document.title, url: link }); } catch {} return; }
  try { await navigator.clipboard.writeText(link); toast(done); } catch { prompt(document.title, link); }
});
