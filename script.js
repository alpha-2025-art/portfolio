'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

// Theme
const root = document.documentElement;
try { root.dataset.theme = localStorage.getItem('theme') || 'light'; } catch {}
$('#theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

// Menu
const menu = $('#menu'), drawer = $('#drawer');
const setMenu = open => { drawer.hidden = !open; menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(drawer.hidden));
drawer.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Clock: one timer at a time, aligned to the next minute
const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true });
let timer;
(function tick() {
  clearTimeout(timer);
  $('#clock').textContent = fmt.format(new Date());
  timer = setTimeout(tick, 60000 - Date.now() % 60000);
})();

// Scroll stepper (journey counts as part of Work)
const sections = ['home', 'about', 'skills', 'work', 'contact'].map(id => document.getElementById(id));
const dots = $$('.rail a');
function mark() {
  let active = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) active = i; });
  if (innerHeight + scrollY >= root.scrollHeight - 4) active = 4;
  dots.forEach((d, i) => d.classList.toggle('on', i === active));
}
addEventListener('scroll', mark, { passive: true });
mark();

// Skills
const skills = {
  'Programming Languages': ['C', 'C++', 'Java', 'Python', 'JavaScript', 'TypeScript', 'SQL'],
  'Full-Stack & Web': ['HTML5', 'CSS3', 'React', 'Tailwind CSS', 'Node.js', 'FastAPI', 'Flask', 'jQuery', 'Axios', 'Chart.js'],
  'AI / ML & Data': ['OpenCV', 'MediaPipe', 'Pandas', 'NumPy', 'Scikit-Learn', 'XGBoost', 'Matplotlib', 'Streamlit', 'joblib'],
  'Tools': ['Git', 'GitHub', 'VS Code', 'Jupyter', 'n8n']
};
const svg = (tag, attrs) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
function icon(name) {
  const s = svg('svg', { viewBox: '0 0 40 40', 'aria-hidden': 'true' });
  s.append(svg('path', { d: 'M20 2L36 11V29L20 38L4 29V11Z', fill: 'none', stroke: 'currentColor' }));
  const t = svg('text', { x: 20, y: 25, 'text-anchor': 'middle' });
  t.textContent = name.replace(/[^A-Za-z0-9+]/g, '').slice(0, name.startsWith('C+') ? 3 : 2);
  s.append(t);
  return s;
}
const groups = Object.entries(skills).map(([title, list], i) => {
  const box = el('div'), head = el('h3', 'head'), grid = el('div', 'grid');
  head.append(el('span', '', `0${i + 1} ${title}`), el('span', '', String(list.length)));
  list.forEach(name => { const card = el('div', 'skill'); card.append(icon(name), el('span', '', name)); grid.append(card); });
  box.append(head, grid);
  $('#groups').append(box);
  return { title, box };
});
['All', ...Object.keys(skills)].forEach(name => {
  const b = el('button', '', name);
  b.type = 'button';
  b.setAttribute('aria-pressed', name === 'All');
  b.addEventListener('click', () => {
    $$('#pills button').forEach(p => p.setAttribute('aria-pressed', p === b));
    groups.forEach(g => { g.box.hidden = name !== 'All' && g.title !== name; });
    mark();
  });
  $('#pills').append(b);
});

// Form
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, status = $('#status');
  if (f.elements._gotcha.value) return;
  const name = f.elements.name.value.trim(), email = f.elements.email.value.trim(), message = f.elements.message.value.trim();
  if (!name || !message || !f.elements.email.validity.valid || !email) {
    status.textContent = 'Enter your name, a valid email address and a message.';
    return;
  }
  status.textContent = 'Opening your email app. Press send there to deliver it.';
  location.href = `mailto:mohammedmujtabashareef72@gmail.com?subject=${encodeURIComponent('Portfolio message from ' + name)}&body=${encodeURIComponent(message + '\n\n' + email)}`;
});
