const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const wide = matchMedia('(min-width: 769px) and (min-height: 600px)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text ?? '' });

/* ---------- Text split into rolling letters ---------- */
function letters(el, keepText) {
  const text = el.textContent;
  el.textContent = '';
  if (keepText) el.append(make('span', 'sr', text));
  const box = make('span');
  box.setAttribute('aria-hidden', 'true');
  [...text].forEach((c, n) => {
    const ch = make('span', 'ch'), i = make('i', '', c);
    i.dataset.c = c;
    ch.style.setProperty('--n', n);
    ch.append(i);
    box.append(ch);
  });
  el.append(box);
}
if (!calm) {
  $$('.line').forEach(l => letters(l));
  $$('.roll, .rise').forEach(a => letters(a, true));
}

/* ---------- Loader ---------- */
function start() {
  root.classList.remove('loading');
  setTimeout(sweep, 900);
}
if (root.classList.contains('loading')) {
  const loader = $('.loader'), count = $('p', loader), seen = sessionStorage.getItem('seen');
  sessionStorage.setItem('seen', '1');
  const length = seen ? 350 : 1300, t0 = performance.now();
  const timer = setInterval(() => {
    const t = clamp((performance.now() - t0) / length);
    count.textContent = String(Math.round((1 - (1 - t) ** 3) * 100)).padStart(3, '0');
    if (t < 1) return;
    clearInterval(timer);
    loader.classList.add('leaving');
    setTimeout(() => { loader.classList.add('gone'); start(); }, 600);
    setTimeout(() => loader.remove(), 1400);
  }, 16);
}

/* ---------- Menus ---------- */
const burger = $('.burger'), menu = $('#menu'), float = $('.float'), floatBtn = $('.float button'), quick = $('#quick');
const toggle = (btn, panel, open) => { btn.setAttribute('aria-expanded', open); panel.classList.toggle('open', open); };
const setMenu = open => { toggle(burger, menu, open); document.body.style.overflow = open ? 'hidden' : ''; root.classList.toggle('menu-open', open); };
burger.onclick = () => setMenu(!menu.classList.contains('open'));
floatBtn.onclick = () => toggle(floatBtn, quick, !quick.classList.contains('open'));
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  if (quick.classList.contains('open')) { toggle(floatBtn, quick, false); floatBtn.focus(); }
});
addEventListener('click', e => {
  if (!e.target.closest('.float')) toggle(floatBtn, quick, false);
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  setMenu(false);
  toggle(floatBtn, quick, false);
  e.preventDefault();
  const goal = $(a.hash);
  /* The hero and contact panels are sticky, so scroll to the page ends instead */
  glide(a.hash === '#top' ? 0 : a.hash === '#contact' ? root.scrollHeight : goal.getBoundingClientRect().top + scrollY);
  history.replaceState(null, '', a.hash);
  goal.tabIndex = -1;
  goal.focus({ preventScroll: true });
});

/* ---------- Smooth scrolling: the wheel gets inertia, links glide ---------- */
let goalY = 0, posY = 0, moving = false, tween = null, tick = 0;
const maxY = () => root.scrollHeight - innerHeight;
function move(now) {
  if (!moving) return;
  const dt = Math.min(64, now - tick);
  tick = now;
  if (tween) {
    const t = clamp((now - tween.start) / tween.time);
    posY = tween.from + (goalY - tween.from) * (t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
    if (t === 1) tween = null;
  } else posY += (goalY - posY) * (1 - Math.exp(-dt / 135));
  if (!tween && Math.abs(goalY - posY) < .5) { posY = goalY; moving = false; }
  scrollTo({ top: posY, behavior: 'instant' });
  if (moving) requestAnimationFrame(move);
}
function go() { if (!moving) { moving = true; tick = performance.now(); requestAnimationFrame(move); } }
const halt = () => { moving = false; tween = null; };
function glide(top) {
  top = clamp(top, 0, maxY());
  if (calm) return scrollTo(0, top);
  goalY = top;
  tween = { from: scrollY, start: performance.now(), time: clamp(600 + Math.abs(top - scrollY) * .16, 700, 1800) };
  go();
}
if (mouse && !calm) addEventListener('wheel', e => {
  if (e.ctrlKey || e.shiftKey || e.defaultPrevented || e.target.closest('.chat-panel')) return;
  e.preventDefault();
  if (root.classList.contains('loading') || root.classList.contains('menu-open')) return;
  if (!moving || tween) { tween = null; goalY = posY = scrollY; }
  goalY = clamp(goalY + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), 0, maxY());
  go();
}, { passive: false });
/* Scrollbar, keyboard and touch always win over a glide in progress */
addEventListener('pointerdown', halt);
addEventListener('touchstart', halt, { passive: true });
addEventListener('keydown', e => /^(Arrow|Page|Home|End| )/.test(e.key) && halt());

/* ---------- 3D mark: stacked slices give it depth ---------- */
const mark = $('.mark3d');
if (!calm) {
  const shape = $('.logo svg').innerHTML, depth = 22;
  mark.innerHTML = Array.from({ length: depth }, (_, i) =>
    `<svg viewBox="0 0 100 80" style="transform:translateZ(${i - depth / 2}px)">${i ? '' : '<defs><linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4f2ee"/><stop offset="1" stop-color="#7f8cff"/></linearGradient></defs>'}${shape}</svg>`).join('');
}

/* ---------- Statement words, number reels ---------- */
const statement = $('.statement');
if (!calm) {
  const walker = document.createTreeWalker(statement, NodeFilter.SHOW_TEXT), texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  texts.forEach(t => t.replaceWith(...t.data.split(/(\s+)/).map(p => p.trim() ? make('span', 'w', p) : p)));

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('spun'); io.unobserve(e.target); }
  }), { threshold: .6 });
  $$('.reel').forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    el.append(make('span', 'sr', text));
    [...text].forEach((c, n) => {
      const strip = make('span', 'strip'), i = make('i');
      strip.setAttribute('aria-hidden', 'true');
      const digit = /\d/.test(c);
      i.textContent = digit ? Array.from({ length: 11 + +c }, (_, k) => k % 10).join('\n') : c;
      i.style.setProperty('--to', digit ? 10 + +c : 0);
      i.style.setProperty('--n', n);
      strip.append(i);
      el.append(strip);
    });
    io.observe(el);
  });
}
const words = $$('.w', statement);

/* ---------- Pinned scenes ---------- */
const work = $('.work'), skills = $('.skills'), plan = $('.plan');
const rows = $$('.row'), rowStep = .6;
let projects = $$('.project');
function layout() {
  const pin = wide.matches && !calm;
  root.classList.toggle('has-float', pin);
  work.classList.toggle('pinned', pin);
  skills.classList.toggle('pinned', pin);
  work.style.height = pin ? `${projects.length * 100}vh` : '';
  skills.style.height = pin ? `${100 + rows.length * rowStep * 100}vh` : '';
  $$('.count span')[1].textContent = projects.length;
  if (!pin) projects.forEach(p => $('.art', p).style.removeProperty('--t'));
  queue();
}
let openRow = 0;
function setRow(n) {
  if (n === openRow) return;
  openRow = n;
  rows.forEach((r, i) => { r.classList.toggle('open', i === n); $('button', r).setAttribute('aria-expanded', i === n); });
}
rows.forEach((r, i) => $('button', r).onclick = () => {
  if (skills.classList.contains('pinned')) glide(skills.getBoundingClientRect().top + scrollY + (i + .5) * rowStep * innerHeight);
  else setRow(openRow === i ? -1 : i);
});

/* ---------- One frame loop, asleep when nothing moves ---------- */
let y = scrollY, last = 0, running = false;
const marquee = $('.marquee'), strip = $('.marquee p'), tools = $('.tools'), toolRows = $$('.tools ul'), logo = $('.logo');
const hero = $('.hero'), sheet = $('.sheet'), contact = $('.contact');
const soft = t => t * t * (3 - 2 * t);
/* Elements whose arrival follows the scroll, with a stagger for neighbours */
const arriving = [...$$('.rise, .aside, .school').map(el => [el, 0]), ...$$('.job > div').map(el => [el, .05]),
  ...$$('.numbers dl > div').map((el, i) => [el, i * .07]), ...$$('.project .art').map(el => [el, 0])];
const across = el => { const b = el.getBoundingClientRect(); return clamp((innerHeight - b.top) / (innerHeight + b.height)); };

function frame(now) {
  const dt = Math.min(100, now - last); // same feel at any refresh rate
  last = now;
  const vh = innerHeight, vw = root.clientWidth;
  y += (scrollY - y) * (calm ? 1 : 1 - Math.exp(-dt / (mouse ? 70 : 110)));
  if (Math.abs(scrollY - y) < .3) y = scrollY;
  const lag = scrollY - y; // eases every scroll-driven move below

  const s = statement.getBoundingClientRect();
  const lit = (vh * .85 - s.top - lag) / (s.height + vh * .3) * words.length;
  words.forEach((w, i) => w.style.setProperty('--o', clamp(lit - i, .18)));

  if (!calm) {
    const h = clamp(y / vh), c = clamp(1 - (root.scrollHeight - vh - y) / vh);
    hero.style.setProperty('--h', h);
    hero.style.visibility = y > vh * 1.1 ? 'hidden' : '';
    sheet.style.setProperty('--h', h);
    sheet.style.setProperty('--c', c);
    contact.style.setProperty('--c', c);
    arriving.forEach(([el, delay]) => {
      const top = el.getBoundingClientRect().top + lag;
      if (top < vh * 1.5 && top > -vh * 1.5) el.style.setProperty('--p', soft(clamp((vh * (1 - delay) - top) / (vh * .38))));
    });
    strip.style.setProperty('--x', `${-across(marquee) * 30}%`);
    strip.style.setProperty('--skew', `${clamp(lag * -.05, -14, 14)}deg`);
    const t = across(tools);
    toolRows[0].style.setProperty('--x', `${-t * 22}%`);
    toolRows[1].style.setProperty('--x', `${-26 + t * 22}%`);
    const p = plan.getBoundingClientRect(), draw = clamp((vh * .9 - p.top - lag) / (vh * .6));
    plan.style.setProperty('--draw', draw);
    plan.classList.toggle('pending', draw < .95);
  }

  if (work.classList.contains('pinned')) {
    const pos = clamp((-work.getBoundingClientRect().top - lag) / vh, 0, projects.length - 1);
    const current = Math.round(pos);
    projects.forEach((p, i) => {
      p.classList.toggle('active', i === current);
      $('.art', p).style.setProperty('--t', i ? clamp((pos - i + .8) / .7) : 1);
      $('.art', p).style.setProperty('--out', clamp((pos - i - .2) / .7));
      $('.art', p).style.pointerEvents = i === current ? '' : 'none';
    });
    $('.art', projects[0]).style.setProperty('--e', soft(clamp(1 - (work.getBoundingClientRect().top + lag) / (vh * .8))));
    $('.count span').textContent = current + 1;
    setRow(clamp(Math.floor(-skills.getBoundingClientRect().top / (vh * rowStep)), 0, rows.length - 1));

    /* Mark flies from the header to the foot of the screen, turning with the scroll */
    const f = clamp(y / (vh * .75)), e = f * f * (3 - 2 * f), l = logo.getBoundingClientRect();
    const x0 = l.left + l.width / 2, y0 = l.top + scrollY + l.height / 2;
    float.style.transform = `translate(${x0 + (vw / 2 - x0) * e}px, ${y0 + (vh - 48 - y0) * e}px)`;
    mark.style.transform = `scale(${.62 + e * .06}) rotateX(${Math.sin(y / 420) * 16}deg) rotateY(${y * .22}deg)`;
    const left = root.scrollHeight - vh - scrollY;
    float.classList.toggle('away', left < vh * .45);
    if (left < vh * .45) toggle(floatBtn, quick, false);
  }

  running = y !== scrollY;
  if (running) requestAnimationFrame(frame);
}
function queue() { if (!running) { running = true; last = performance.now() - 16; requestAnimationFrame(frame); } }
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', () => { setMenu(false); layout(); });
layout();

/* ---------- Lens over the shadow: what a vision model sees ---------- */
const figure = $('.figure'), lens = $('#lens circle'), ring = $('.ring');
const L = { x: 230, y: 260, r: 0, tx: 230, ty: 260, tr: 0, on: false };
function drawLens() {
  L.x += (L.tx - L.x) * .22; L.y += (L.ty - L.y) * .22; L.r += (L.tr - L.r) * .13;
  if (L.tr === 0 && L.r < .5) L.r = 0;
  for (const c of [lens, ring]) { c.setAttribute('cx', L.x); c.setAttribute('cy', L.y); c.setAttribute('r', L.r); }
  L.on = L.r > 0 || L.tr > 0;
  if (L.on) requestAnimationFrame(drawLens);
}
function aim(x, y, r) { L.tx = x; L.ty = y; L.tr = r; if (!L.on) { L.on = true; requestAnimationFrame(drawLens); } }
let touched = false;
/* One pass on arrival shows that the lens is there */
function sweep() {
  if (touched || scrollY > innerHeight / 2) return;
  aim(215, 230, 125);
  setTimeout(() => touched || aim(300, 190, 125), 1100);
  setTimeout(() => touched || aim(215, 330, 125), 2100);
  setTimeout(() => touched || aim(215, 330, 0), 3300);
}
const shade = $('.shade');
$('.hero').addEventListener('pointermove', e => {
  const b = figure.getBoundingClientRect(), k = 600 / b.width;
  const px = (e.clientX - b.left) * k, py = (e.clientY - b.top) * k;
  const over = $('#head').isPointInFill(new DOMPoint(px, py));
  if (over) { if (!L.on) { L.x = px; L.y = py; } touched = true; }
  if (touched) aim(px, py, over ? 135 : 0);
});
$('.hero').addEventListener('pointerleave', () => touched && aim(L.tx, L.ty, 0));

/* ---------- Cursor ---------- */
if (mouse && !calm) {
  const cursor = $('.cursor'), label = $('.cursor b');
  addEventListener('pointermove', e => {
    root.classList.add('has-cursor');
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    const tip = e.target.closest?.('[data-cursor]');
    cursor.classList.toggle('link', !!e.target.closest?.('a, button'));
    cursor.classList.toggle('label', !!tip);
    if (tip) label.textContent = tip.dataset.cursor;
  }, { passive: true });
  root.addEventListener('pointerleave', () => root.classList.remove('has-cursor'));
}

/* ---------- Repos published later join the gallery by themselves ---------- */
fetch('https://api.github.com/users/amarjithamar/repos?per_page=100&sort=pushed')
  .then(r => r.ok ? r.json() : [])
  .then(repos => {
    const known = new Set(projects.map(p => p.dataset.repo.toLowerCase()));
    const fresh = repos.filter(r => !r.fork && r.name !== 'portfolio' && !known.has(r.name.toLowerCase()));
    if (!fresh.length) return;
    fresh.forEach((r, n) => {
      const p = projects[n % projects.length].cloneNode(true), text = $$('.info p', p);
      const name = r.name.replace(/[-_]+/g, ' ');
      p.dataset.repo = r.name;
      p.classList.remove('active');
      $('h3', p).textContent = name;
      text[0].textContent = 'New on GitHub';
      text[1].textContent = r.description || 'Read the code on GitHub.';
      text[2].textContent = r.language ? `Built with ${r.language}` : '';
      $$('a', p).forEach(a => a.href = r.html_url);
      $('.code .sr', p).textContent = ` for ${name}`;
      $('.art svg', p).innerHTML = `<rect width="800" height="800" fill="#1f30ff"/><g fill="#f4f2ee" transform="translate(150 200) scale(5)">${logo.firstElementChild.innerHTML}</g>`;
      $('.count').before(p);
    });
    projects = $$('.project');
    layout();
  })
  .catch(() => {}); // offline or rate limited: the built-in list still shows
