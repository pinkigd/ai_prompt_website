(() => {
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 860px)');

/* ---------- menu ---------- */
const menu = $('.menu'), nav = $('#nav'), bar = $('.bar');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => e.target.closest('a') && setMenu(false));
document.addEventListener('click', e => bar.contains(e.target) || setMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});
bar.addEventListener('focusout', e => e.relatedTarget && !bar.contains(e.relatedTarget) && setMenu(false));
narrow.addEventListener('change', () => setMenu(false));

/* ---------- product demo (predefined sample data) ---------- */
const sets = {
  launch: {
    q: 'What did we decide about the launch date?',
    a: [['The team moved the launch to ', 'Tuesday, 16 March', '.'], ['The extra week is for finishing the onboarding tests before anyone new signs up.']],
    s: [
      ['Meeting notes', 'Launch sync, 12 February', 'Present: Ira, Sam, Noor. ', 'We are moving the launch from 9 March to Tuesday, 16 March.', ' Sam will update the announcement draft.'],
      ['Voice memo transcript', 'Ira, 14 February', 'Quick one before I forget. ', 'The extra week is so we can finish the onboarding tests before anyone new signs up.', ' Noor has the list.']]
  },
  research: {
    q: 'Where do new users get stuck?',
    a: [['Several people stopped at ', 'the import step', ' because they did not know which files were accepted.'], ['The suggested fix is to show an example file on that screen.']],
    s: [
      ['Interview notes', 'Onboarding round two, 3 February', 'Sessions went well until setup. ', 'Several people paused at import and asked which file types would work.', ' Nobody struggled with sign-in.'],
      ['Design note', 'Noor, 5 February', 'Small change to try first. ', 'Show one example file on the import screen.', ' Test it again next round.']]
  },
  voice: {
    q: 'What do I need to send this week?',
    a: [['Send Sam the ', 'revised announcement', ' by Thursday.'], ['Noor is also waiting for the list of interview quotes.']],
    s: [
      ['Voice memo transcript', 'After stand-up, 15 February', 'Note to self. ', 'Sam needs the revised announcement by Thursday.', ' Keep it to one page.'],
      ['Voice memo transcript', 'Walking out, 16 February', 'Also, ', 'Noor is waiting for the list of interview quotes.', ' Pull them from round two.']]
  }
};
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const icon = name => {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
  s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + name); s.append(u); return s;
};
const reply = $('#reply'), preview = $('#preview'), drawer = $('.drawer'), body = $('#drawer-body');
let current = 'launch', opener = null;

function note(i) {
  const [type, title, before, hit, after] = sets[current].s[i], a = el('article', '', 'note');
  const p = el('p'); p.append(before, el('mark', hit), after);
  const label = el('p', '', 'label');
  label.append(icon(type.startsWith('Voice') ? 'mic' : 'doc'), `Source ${i + 1} · ${type}`);
  a.append(label, el('h4', title), p);
  return a;
}
function select(i) {
  $$('.cite', reply).forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  const n = note(i); n.classList.add('on'); preview.replaceChildren(n);
}
function render(key) {
  current = key;
  const data = sets[key];
  $('#question').textContent = data.q;
  reply.replaceChildren(...data.a.map((parts, i) => {
    const p = el('p');
    parts.forEach((t, n) => p.append(n === 1 ? el('strong', t) : t));
    const b = el('button', String(i + 1), 'cite');
    b.type = 'button'; b.dataset.src = i;
    b.setAttribute('aria-label', `Source ${i + 1}: ${data.s[i][1]}`);
    p.append(' ', b);
    return p;
  }));
  reply.classList.remove('go'); void reply.offsetWidth; reply.classList.add('go');
  select(0);
}
reply.addEventListener('click', e => {
  const b = e.target.closest('.cite'); if (!b) return;
  const i = +b.dataset.src;
  select(i);
  if (narrow.matches) { opener = b; body.replaceChildren(note(i)); drawer.showModal(); }
});
drawer.addEventListener('click', e => e.target === drawer && drawer.close());
drawer.addEventListener('close', () => opener && opener.focus());
narrow.addEventListener('change', () => drawer.open && drawer.close());
$$('.library button').forEach(b => b.addEventListener('click', () => {
  $$('.library button').forEach(o => o.setAttribute('aria-pressed', o === b));
  render(b.dataset.set);
}));
select(0);

/* ---------- audience selector ---------- */
const auds = $$('.aud'), list = $('.auds');
list.setAttribute('role', 'tablist');
const pick = (t, focus) => {
  auds.forEach(b => {
    const on = b === t, panel = document.getElementById(b.dataset.panel);
    b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    panel.hidden = !on;
  });
  if (focus) t.focus();
};
auds.forEach((b, i) => {
  const panel = document.getElementById(b.dataset.panel);
  b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', b.id); panel.tabIndex = 0;
  b.addEventListener('click', () => pick(b));
  b.addEventListener('keydown', e => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? auds.length - 1 : step ? (i + step + auds.length) % auds.length : -1;
    if (to >= 0) { e.preventDefault(); pick(auds[to], true); }
  });
});
pick(auds[0]);

/* ---------- sample question in "Ask" ---------- */
const send = $('.send'), out = $('.ask-out'), outHTML = [...out.childNodes];
let asking = 0;
send.addEventListener('click', () => {
  clearTimeout(asking);
  const dots = el('div', '', 'dots'); dots.append(el('i'), el('i'), el('i')); dots.setAttribute('aria-hidden', 'true');
  out.classList.add('on'); out.replaceChildren(dots);
  asking = setTimeout(() => out.replaceChildren(...outHTML), reduce.matches ? 0 : 700);
});

/* ---------- sample voice memo ---------- */
const player = $('.player'), audio = $('.memo-c audio'), pl = $('.pl'), bars = $$('rect', player), time = $('em', player);
const clockText = s => `0:${String(Math.round(s)).padStart(2, '0')}`;
let meter = 0;
const showMemo = () => {
  const on = !audio.paused, share = audio.duration ? audio.currentTime / audio.duration : 0;
  bars.forEach((b, i) => b.classList.toggle('on', share > 0 && i / bars.length <= share));
  time.textContent = share > 0 ? clockText(audio.currentTime) : '0:08';
  pl.setAttribute('aria-label', on ? 'Pause sample voice memo' : 'Play sample voice memo');
  $('use', pl).setAttribute('href', on ? '#pause' : '#play');
  meter = on ? requestAnimationFrame(showMemo) : 0;
};
const syncMemo = () => { cancelAnimationFrame(meter); showMemo(); };
pl.addEventListener('click', () => audio.paused ? audio.play().catch(() => { time.textContent = 'No audio'; }) : audio.pause());
['play', 'pause'].forEach(n => audio.addEventListener(n, syncMemo));
audio.addEventListener('ended', () => { audio.currentTime = 0; syncMemo(); });

/* ---------- reveal product visuals once ---------- */
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
}), { threshold: .25 });
$$('.rv').forEach(n => seen.observe(n));

/* ---------- hero: cable car, letters, fog ---------- */
const track = $('.track'), stage = $('.stage'), hero = $('.hero'), copy = $('.copy'), cue = $('.cue'),
  pause = $('.pause'), car = $('.car'), path = $('.rope path'), line = $('.line'),
  fog = $('.fog'), fx = fog.getContext('2d'), glyph = $('.glyphs'), gx = glyph.getContext('2d'),
  product = $('.product');
const clamp = v => Math.max(0, Math.min(1, v));
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
let W = 0, H = 0, ropeAt = 0, carW = 112, phone = false, letters = [], puffs = [], sprite, raf = 0, clock = 0, last = 0, lastGlyph = 0,
  paused = false, visible = true, seed = 11;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const chars = 'অআকখগমনরলসতপ';

function makeSprite() {
  const S = 160, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), im = x.createImageData(S, S), grid = Array.from({ length: 4096 }, rnd);
  const at = (i, j) => grid[(j & 63) * 64 + (i & 63)];
  const n = (u, v) => { const i = u | 0, j = v | 0, a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b);
    return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t; };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, v = j / S, f = .55 * n(u * 5, v * 5) + .3 * n(9 + u * 11, v * 11) + .15 * n(u * 23, 17 + v * 23);
    const r = Math.hypot(u - .5, v - .5) * 2, k = (j * S + i) * 4;
    im.data[k] = 241; im.data[k + 1] = 240; im.data[k + 2] = 236;
    im.data[k + 3] = 255 * ease(0, .75, 1 - r - (f - .5) * 1.1) * clamp(.35 + f * 1.1) * (1 - ease(.8, 1, r));
  }
  x.putImageData(im, 0, 0); return c;
}

function size() {
  W = hero.clientWidth; H = hero.clientHeight; phone = W <= 600;
  const row = $('.copy .row');
  carW = phone ? (W <= 360 ? 64 : 80) : 112;
  /* the cable always keeps clear of the buttons */
  ropeAt = Math.max(H * (phone ? .74 : .67), copy.offsetTop + row.offsetTop + row.offsetHeight + 28);
  const d = Math.min(devicePixelRatio || 1, 2);
  glyph.width = W * d; glyph.height = H * d; gx.setTransform(d, 0, 0, d, 0, 0);
  fog.width = Math.ceil(W / 3); fog.height = Math.ceil(H / 3);
  seed = 11;
  letters = Array.from({ length: phone ? 14 : 28 }, () => ({ x: rnd(), y: .74 + rnd() * .2, p: rnd() * 6.3, c: chars[rnd() * chars.length | 0] }));
  puffs = Array.from({ length: phone ? 26 : 48 }, (_, i) => ({ x: (i % 8 + rnd()) / 8, y: rnd(), s: .7 + rnd() * .7, p: rnd() * 6.3 }));
}

const ropeY = u => ropeAt + Math.sin(Math.PI * u) * H * .03;

function drawScene() {
  let d = '';
  for (let i = 0; i <= 32; i++) d += `${i ? 'L' : 'M'}${W * i / 32} ${ropeY(i / 32)}`;
  path.setAttribute('d', d);
  const cw = carW, u = 1 - (clock / 26000 + .25) % 1, px = u * (W + cw * 2) - cw;
  car.style.transform = `translate(${px - cw / 2}px,${ropeY(clamp(px / W)) - cw * 1.083 * .06}px) rotate(${reduce.matches ? 0 : Math.sin(clock / 900) * 1.5}deg)`;
  gx.clearRect(0, 0, W, H);
  gx.font = `${phone ? 13 : 15}px monospace`; gx.fillStyle = '#fff';
  letters.forEach(l => {
    gx.globalAlpha = .36 + .16 * Math.sin(clock / 1100 + l.p);
    gx.fillText(l.c, l.x * W + Math.sin(clock / 2600 + l.p) * 8, l.y * H + Math.cos(clock / 2100 + l.p) * 6);
  });
}

/* fog front rises from the valley; p is 0..1 over the pinned distance */
function drawFog(p) {
  const w = fog.width, h = fog.height, big = Math.max(w, h);
  fx.clearRect(0, 0, w, h);
  if (p <= .01) return;
  const rise = ease(.02, .66, p), front = h * (1.15 - rise * 1.3);
  puffs.forEach(q => {
    const s = big * (.1 + rise * .14) * q.s;
    const x = q.x * w + Math.sin(clock / 3400 + q.p) * w * .03;
    const y = front + q.y * Math.max(h - front, h * .25) + Math.cos(clock / 4100 + q.p) * h * .01;
    fx.globalAlpha = ease(.01, .2, p) * .8;
    fx.drawImage(sprite, x - s, y - s * .65, s * 2, s * 1.3);
  });
  const veil = ease(.42, .66, p);
  if (veil) { fx.globalAlpha = veil * .96; fx.fillStyle = '#F1F0EC'; fx.fillRect(0, 0, w, h); }
  fx.globalAlpha = 1;
}

const progress = () => clamp(scrollY / Math.max(1, track.offsetHeight - stage.offsetHeight));

function paint() {
  bar.classList.toggle('solid', reduce.matches ? scrollY > 8 : progress() > .72);
  if (reduce.matches) {
    stage.classList.remove('away');
    [stage, copy, cue, line].forEach(n => n.removeAttribute('style'));
    drawScene(); return;
  }
  const p = progress(), out = ease(.78, .98, p), fade = ease(.36, .52, p);
  stage.classList.toggle('away', out >= 1);
  stage.style.opacity = 1 - out;
  stage.style.pointerEvents = p > .7 ? 'none' : '';
  if (out >= 1) return;
  copy.style.opacity = 1 - fade;
  copy.style.visibility = fade >= 1 ? 'hidden' : '';
  cue.style.opacity = 1 - ease(.02, .14, p);
  cue.style.visibility = p > .14 ? 'hidden' : '';
  line.style.opacity = ease(.54, .64, p) * (1 - ease(.76, .86, p));
  drawScene(); drawFog(p);
}

/* one loop, only while the hero is on screen and motion is wanted */
const running = () => visible && !paused && !reduce.matches && !document.hidden;
function tick(t) {
  raf = 0;
  if (!running()) { paint(); return; }
  clock += Math.min(50, last ? t - last : 16); last = t;
  if (clock - lastGlyph > 500) { lastGlyph = clock; for (let i = 0; i < 3; i++) letters[Math.random() * letters.length | 0].c = chars[Math.random() * chars.length | 0]; }
  paint();
  raf = requestAnimationFrame(tick);
}
const wake = () => { last = 0; if (running()) { if (!raf) raf = requestAnimationFrame(tick); } else paint(); };

sprite = makeSprite();
size(); wake();
new IntersectionObserver(([e]) => { visible = e.isIntersecting && !stage.classList.contains('away'); wake(); }).observe(stage);
addEventListener('scroll', () => {
  const p = progress();
  visible = reduce.matches ? track.getBoundingClientRect().bottom > 0 : p < .98;
  if (!raf) wake();
}, { passive: true });
addEventListener('resize', () => { size(); paint(); });
document.addEventListener('visibilitychange', wake);
reduce.addEventListener('change', () => { size(); wake(); });
car.addEventListener('load', paint);
pause.addEventListener('click', () => {
  paused = !paused;
  pause.setAttribute('aria-pressed', paused);
  $('span', pause).textContent = paused ? 'Play motion' : 'Pause motion';
  $('use', pause).setAttribute('href', paused ? '#play' : '#pause');
  wake();
});
/* keyboard focus only: scrolling on a tap would move the button before the click lands.
   keyboard users tabbing into the demo must not be left behind the hero */
product.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && !reduce.matches && progress() < .98) scrollTo({ top: product.offsetTop, behavior: 'instant' }); });
/* and tabbing back into the hero brings it back */
hero.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && !reduce.matches && progress() > .3) scrollTo({ top: 0, behavior: 'instant' }); });
})();
