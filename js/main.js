// Progreso de lectura, animaciones 3D al hacer scroll y efecto tilt en tarjetas.
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const pctEls = document.querySelectorAll('[data-pct]');
const track = document.querySelector('.track');
const curLabel = document.getElementById('cur');
const dots = [...document.querySelectorAll('.dots a')];
const secs = dots.map(a => document.querySelector(a.hash));
const hero = document.getElementById('inicio');
const timeline = document.getElementById('timeline');
const cube = document.getElementById('cube');
const skills = document.getElementById('habilidades');

// Coloca cada punto de la barra lateral en la posición real de su sección.
function layoutDots() {
  const max = root.scrollHeight - innerHeight;
  dots.forEach((a, i) => { a.style.top = clamp(secs[i].offsetTop / max) * 100 + '%'; });
}

function tick() {
  const max = root.scrollHeight - innerHeight;
  const p = max > 0 ? clamp(scrollY / max) : 0;
  const pct = Math.round(p * 100);
  root.style.setProperty('--p', p);
  pctEls.forEach(el => { el.textContent = pct; });
  track.setAttribute('aria-valuenow', pct);

  // Sección actual: la última cuyo inicio ya pasó el 40% de la pantalla.
  let cur = 0;
  secs.forEach((s, i) => { if (s.offsetTop <= scrollY + innerHeight * 0.4) cur = i; });
  if (p > 0.995) cur = secs.length - 1;
  dots.forEach((a, i) => { a.classList.toggle('on', i <= cur); a.classList.toggle('act', i === cur); });
  curLabel.textContent = dots[cur].getAttribute('aria-label');

  if (reduce) return;
  root.style.setProperty('--h', clamp(scrollY / hero.offsetHeight));
  const t = timeline.getBoundingClientRect();
  timeline.style.setProperty('--t', clamp((innerHeight * 0.6 - t.top) / t.height));
  const s = skills.getBoundingClientRect();
  cube.style.setProperty('--s', clamp((innerHeight - s.top) / (innerHeight + s.height)));
}

let queued = false;
const onScroll = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; tick(); });
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { layoutDots(); onScroll(); });
addEventListener('load', () => { layoutDots(); tick(); });
layoutDots();
tick();

// Aparición 3D de elementos al entrar en pantalla.
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    // Tras la animación de entrada, el tilt usa una transición corta.
    setTimeout(() => e.target.classList.add('done'), 1300);
    io.unobserve(e.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll('[data-r]').forEach(el => io.observe(el));

// Tilt 3D con el mouse (solo punteros finos y sin movimiento reducido).
if (!reduce && matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.tilt, .tilt3d').forEach(el => {
    const max = el.classList.contains('tilt3d') ? 18 : 8;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--rx', (0.5 - y) * max + 'deg');
      el.style.setProperty('--ry', (x - 0.5) * max + 'deg');
      el.style.setProperty('--mx', x * 100 + '%');
      el.style.setProperty('--my', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });
}
