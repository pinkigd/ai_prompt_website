'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const header = $('.header');
const menu = $('.menu-toggle');
const chapters = all('.chapter');
const progress = $('.progress');
const obstacles = all('.intro, .sun-ribbon, .story-copy, .formula-note, .chapter h2, .ingredient, .frames, .ritual li, .benefit-art, .benefits li, .shop-art, .purchase, .cta-copy, .footer-top, .fine, footer .wordmark');
const phone = matchMedia('(max-width: 700px)');
let lenis;

function toggleMenu(open) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', event => {
  const open = !header.classList.contains('expanded');
  toggleMenu(open);
  if (open && event.detail === 0) $('nav a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('expanded')) {
    toggleMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) toggleMenu(false);
});
phone.addEventListener('change', () => toggleMenu(false));

let current = -1;
function updatePage() {
  const quick = $('.quick-buy');
  const buyRect = $('.buy').getBoundingClientRect();
  quick.hidden = !phone.matches || $('.shop').getBoundingClientRect().top > 90 || buyRect.bottom < innerHeight - 2;
  header.classList.toggle('scrolled', scrollY > 80);
  const rects = chapters.map(section => section.getBoundingClientRect());
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const active = end ? 8 : rects.findLastIndex(rect => rect.top <= innerHeight * .5);
  if (active !== current && active >= 0) {
    current = active;
    $('span', progress).textContent = String(current + 1).padStart(2, '0');
    progress.style.setProperty('--fraction', (current + 1) / chapters.length);
  }
  const indicator = progress.getBoundingClientRect();
  progress.classList.toggle('covered', obstacles.some(element => {
    const rect = element.getBoundingClientRect();
    return rect.left < indicator.right + 6 && rect.top < indicator.bottom + 6 && rect.bottom > indicator.top - 6;
  }));
  progress.classList.toggle('light', [1,3].some(i => rects[i].top < indicator.top && rects[i].bottom > indicator.top));
}
window.addEventListener('scroll', updatePage, { passive: true });
window.addEventListener('resize', updatePage);
updatePage();

function loadNear(element, callback) {
  if (!('IntersectionObserver' in window)) return callback();
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      callback();
    }
  }, { rootMargin: '100% 0px' });
  observer.observe(element);
}
// Use native anchor behaviour in the static version.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || !lenis || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const target = $(link.hash);
  if (!target) return;
  event.preventDefault();
  const y = link.hash === '#one-drop'
    ? ScrollTrigger.getById('drop').start
    : target.getBoundingClientRect().top + scrollY - header.offsetHeight - parseFloat(getComputedStyle(target).scrollMarginTop);
  history.pushState(null, '', link.hash);
  lenis.scrollTo(y, {
    duration: Math.min(1.55, .7 + Math.abs(y - scrollY) / 6000),
    onComplete() {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
  });
});

function dripScene() {
  const video = $('.tide video');
  const playhead = {time:0};
  // Decode one seek at a time, dropping any superseded scroll positions.
  function seek() {
    if (!video.seeking && video.readyState && Math.abs(video.currentTime-playhead.time) > .026)
      video.currentTime = playhead.time;
  }
  video.addEventListener('seeked', seek);
  video.addEventListener('loadeddata',()=>video.removeAttribute('poster'),{once:true});
  video.addEventListener('loadedmetadata', seek);
  loadNear($('.drip'), () => {
    if (!reduced.matches && !video.src) {
      video.preload='auto';
      // Local previews may not implement byte range requests. Keep the short
      // scrub clip in a single seekable buffer for the lifetime of this page.
      fetch(video.dataset.film).then(r=>{
        if(!r.ok)throw new Error('Film unavailable');
        return r.blob();
      }).then(blob=>{
        video.src=URL.createObjectURL(blob);
        video.load();
        const player=$('.cinema video');
        if(!player.closest('dialog').open)player.src=video.src;
      }).catch(()=>{video.src=video.dataset.film});
    }
  });
  const scene = gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
    id:'drop',trigger:'.drip',start:'top top',pin:true,anticipatePin:1,
    end:()=>'+='+innerHeight*(phone.matches?1.18:1.5),scrub:.16
  }});
  scene.from('.pipette',{yPercent:10,duration:.18,ease:'power1.out'},0)
    .to('.ambient',{autoAlpha:0,duration:.03},.12)
    .to('.open',{yPercent:45,opacity:0,duration:.2,ease:'power1.in'},.12)
    .to('.pipette',{clipPath:'inset(0 0 59.8%)',duration:.035},.26)
    .to('.falling',{opacity:1,duration:.02},.26)
    .to('.falling',{yPercent:190,scale:2.4,scaleY:2.8,duration:.14,ease:'power2.in'},.27)
    .to('.artwork',{scale:1.18,opacity:0,duration:.12},.34)
    .fromTo('.tide',{scale:.15,opacity:0},{opacity:1,scale:1,duration:.19,ease:'power2.out'},.32)
    .to(playhead,{time:4.24,duration:.64,onUpdate:seek},.36)
    .from('.drip h2 span:last-child',{autoAlpha:0,y:30,duration:.13,ease:'power2.out'},.59)
    .to('.tide',{scale:1.17,duration:.26},.74);
  return ()=>{video.removeEventListener('seeked',seek);video.removeEventListener('loadedmetadata',seek)};
}

function travellingBottle() {
  const bottle = $('.hero-bottle');
  const pictures = all('.float img');
  const travel = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  const pose = (time, duration, x, y, width, rotation, opacity) => {
    travel.to(bottle, { x, y, scale: width / bottle.offsetWidth, rotation, opacity, duration }, time);
  };
  function measure() {
    const h = innerHeight;
    const [hero] = all('.bottle-slot:not(.lighting)').map(slot => {
      const rect = slot.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + scrollY + rect.height / 2, size: slot.offsetWidth };
    });
    const startDrip = $('.hero').offsetHeight;
    travel.pause(0).clear();
    gsap.set(pictures, { opacity: i => i === 0 ? 1 : 0, rotation: 0 });
    gsap.set(bottle, { xPercent: -50, yPercent: -50, x: hero.x, y: hero.y, rotation: 10, scale: hero.size / bottle.offsetWidth, opacity: 1 });
    const exit = Math.min(startDrip * .62, hero.y + hero.size / 2);
    if (phone.matches) {
      pose(0, exit, hero.x, hero.y - exit, hero.size * .88, 0, 0);
    } else {
      pose(0, exit * .64, hero.x - innerWidth * .04, hero.y - exit * .42, hero.size * .83, 4, 1);
      pose(exit * .64, exit * .36, innerWidth / 2, hero.y - exit * .72, hero.size * .62, 0, 0);
    }
    travel.time(scrollY);
  }
  document.body.classList.add('travelling');
  measure();
  ScrollTrigger.create({
    start: 0, end: 'max', onRefresh: measure,
    onUpdate: self => travel.time(self.scroll())
  });
}

function typography() {
  gsap.fromTo('.orange',{scale:1.15,yPercent:-4},{scale:1.08,yPercent:3,ease:'none',
    scrollTrigger:{trigger:'.marquee',start:'top bottom',end:'bottom top',scrub:true}});
  gsap.fromTo('.sun-ribbon',{xPercent:6},{xPercent:-5,ease:'none',
    scrollTrigger:{trigger:'.marquee',start:'top bottom',end:'bottom top',scrub:true}});
  for (const heading of all('.chapter:not(.drip) h2')) {
    gsap.fromTo(all(':scope > span', heading), {
      clipPath: 'inset(-25% -20% 125%)', y: 35, autoAlpha: 0
    }, {
      clipPath: 'inset(-25% -20% -25%)', y: 0, autoAlpha: 1, immediateRender: false, stagger: .095, duration: .85, ease: 'power3.out',
      scrollTrigger: { trigger: heading, start: 'top bottom', once: true }
    });
  }
  for (const group of ['.orbit', '.ritual ol', '.benefits ul', '.purchase', '.cta-copy', '.footer-top']) {
    gsap.from(all(':scope > :not(h1,h2,svg)', $(group)), {
      opacity: 0, y: 18, immediateRender: false, duration: .72, stagger: .095, ease: 'power3.out',
      scrollTrigger: { trigger: group, start: 'top bottom', once: true }
    });
  }
  gsap.from('.connections path', {
    strokeDashoffset: 1, immediateRender: false, duration: 1.25, stagger: .12,
    scrollTrigger: { trigger: '.orbit', start: 'top bottom', once: true }
  });
  return () => {};
}

// The travel layer owns the scroll pose. Its children own the entrance,
// breathing and pointer tilt, so one action cannot overwrite another.
let introPlayed = matchMedia('(prefers-reduced-motion: reduce)').matches;
function heroMotion() {
  const hero = $('.hero');
  const arrival = $('.arrival');
  const glow = $('.hero-art .glow');
  const word = $('.hero-art .wordmark');
  const letters = all('.letters span');
  const lines = all('h1 > span');
  const drops = all('.drop-bob');
  const sunshine = $('h1 em');
  const sweep = $('.sweep');
  // Keep text contrast on both sides of the moving fill boundary.
  const primary = $('.intro .primary');
  const fill = document.createElement('span');
  fill.className = 'fill-window';
  fill.setAttribute('aria-hidden','true');
  const contents = document.createElement('span');
  contents.className = 'fill-contents';
  contents.append($('span', primary).cloneNode(true), $('svg', primary).cloneNode(true));
  fill.append(contents);
  primary.append(fill);
  const abort = new AbortController();
  const { signal } = abort;
  const play = !introPlayed && scrollY < 2 && !location.hash;
  introPlayed = true;
  sunshine.dataset.word = sunshine.firstChild.textContent;
  $('span', sweep).dataset.word = sunshine.dataset.word;
  gsap.set([word, glow, $('.shadow')], {xPercent:-50, yPercent:-50, x:0, y:0});

  // Translate a window and counter-translate its text to sweep a fixed
  // gradient through the original glyphs without animating background-position.
  const shimmer = gsap.timeline({repeat:-1, repeatDelay:4.4})
    .fromTo(sweep, {xPercent:-100, opacity:1}, {xPercent:100, ease:'sine.inOut', duration:1.6}, 0)
    .fromTo($('.sweep span'), {xPercent:100}, {xPercent:-100, ease:'sine.inOut', duration:1.6}, 0);
  const spin = gsap.to('.seal text', {rotation:360, svgOrigin:'60 60', repeat:-1, duration:26, ease:'none'});
  const sun = gsap.to('.label svg', {rotation:360, duration:20, ease:'none', repeat:-1});
  const nudge = gsap.timeline({repeat:-1, repeatDelay:1.4})
    .to('.seal g', {y:4, yoyo:true, repeat:1, duration:.3, ease:'sine.inOut'});
  const breath = gsap.timeline({repeat:-1, yoyo:true, defaults:{duration:4, ease:'sine.inOut'}})
    .fromTo(glow, {scale:1.15, opacity:1}, {scale:.9, opacity:.55}, 0)
    .fromTo(arrival, {scale:1.015}, {scale:1}, 0);
  const rain = gsap.timeline({repeat:-1, repeatDelay:2.2})
    .fromTo('.rain img', {xPercent:0, yPercent:0, opacity:0, scale:0},
      {xPercent:55, yPercent:45, scale:1, opacity:1, duration:.55, ease:'power2.out'})
    .to('.rain img', {xPercent:95, yPercent:1470, scaleY:1.18, duration:1.25, ease:'power2.in'})
    .to('.rain img', {opacity:0, duration:.36}, 1.44);
  const loops = gsap.timeline({smoothChildTiming:true});
  loops.add(sun, 0).add(spin, 0).add(nudge, 0).add(shimmer, play ? 1.38 : 0)
    .add(breath, play ? 1.2 : 0).add(rain, play ? 2.05 : .6);
  const resetDrops = drops.map((drop, index) => {
    const bob = gsap.fromTo(drop, {y:-8, rotation:-6}, {
      y:8, rotation:6, duration:gsap.utils.random(3,5), yoyo:true, repeat:-1, ease:'sine.inOut'
    });
    loops.add(bob, gsap.utils.random(.05,.95));
    return interactiveDrop(drop, index, signal);
  });

  if (play) {
    hero.classList.add('revealing');
    const finish = () => hero.classList.remove('revealing');
    const intro = gsap.timeline({defaults:{ease:'power3.out'}, onComplete:finish});
    // The parent is already tilted 10 degrees and scaled to the measured slot.
    const ratio = $('.hero-art .bottle-slot').offsetWidth / $('.hero-bottle').offsetWidth;
    intro.fromTo(glow, {scale:.6, opacity:0}, {scale:1.15, opacity:1, duration:1.2}, 0)
      .from(letters, {yPercent:105, duration:.9, stagger:.08, ease:'power4.out'}, .05)
      .from(['.header .logo', 'nav a', '.nav-actions'], {y:-10, opacity:0, duration:.5, stagger:.055}, .1)
      .from(arrival, {x:-10.42/ratio, y:-59.09/ratio, rotation:-24, ease:'elastic.out(1,.6)', duration:1.4}, .24)
      .from(arrival, {opacity:0, duration:.28}, .24)
      .from('.shadow', {scale:.4, opacity:0, duration:.9}, .24)
      .from(drops, {scale:0, duration:.54, stagger:.12, ease:'back.out(2)'}, .54)
      .from('.label', {opacity:0, y:9, duration:.42}, .32)
      .from(all('h1 > span > span'), {yPercent:128, duration:.78, stagger:.1, ease:'power4.out'}, .45)
      .from('.subline', {opacity:0, y:16, duration:.55}, .87)
      .from('.actions a', {opacity:0, y:12, duration:.55, stagger:.08}, 1.02)
      .from('.seal', {opacity:0, duration:.5}, 1.05)
      .from('.progress i', {scaleX:0, duration:.68}, 1.12);
    // A navigation or immediate wheel gesture must not leave controls mid-entry.
    window.addEventListener('scroll', () => intro.progress(1), {once:true, signal});
  }
  document.documentElement.classList.remove('intro-pending');

  const setActive = active => {
    document.body.classList.toggle('in-hero', active);
    loops.paused(!active);
  };
  setActive(hero.getBoundingClientRect().bottom > 0);
  const easeSpeed = gsap.quickTo(spin, 'timeScale', {duration:.55, ease:'power2.out'});
  ScrollTrigger.create({
    trigger:hero, start:'top top', end:'bottom top',
    onUpdate(self) {
      const speed = Math.min(9, Math.abs(self.getVelocity()) / 230);
      if (speed > .1) {
        spin.timeScale(1 + speed);
        easeSpeed(1);
      }
      setActive(self.progress < 1);
    }
  });
  const exit = gsap.timeline({
    scrollTrigger:{trigger:hero, start:'top top', end:'55% top', scrub:true},
    defaults:{ease:'none'}
  });
  exit.to(lines, {yPercent:-55, opacity:0, stagger:.09, duration:.64}, 0)
    .to(letters, {xPercent:i => (i-1.5)*13, opacity:0, duration:1}, 0)
    .to('.drop-anchor', {y:i => -[95,140,180][i], opacity:0, duration:1}, 0)
    .to('.rain', {opacity:0, duration:.32}, 0)
    .fromTo('.shadow', {opacity:.6}, {opacity:0, duration:.68, immediateRender:false}, .02);

  const pointerMedia = gsap.matchMedia();
  pointerMedia.add('(min-width: 701px) and (pointer:fine) and (hover:hover)', heroPointer);
  return () => {
    abort.abort();
    fill.remove();
    pointerMedia.revert();
    resetDrops.forEach(reset => reset());
    hero.classList.remove('revealing');
    document.body.classList.remove('in-hero');
    delete $('.sweep span').dataset.word;
  };
}

function interactiveDrop(drop, index, signal) {
  const control = $('.drop-control', drop);
  const image = $('.bead', drop);
  const jelly = gsap.timeline({paused:true})
    .to(image, {scaleX:1.15, scaleY:.88, duration:.14, ease:'power2.out'})
    .to(image, {scaleX:1, scaleY:1, duration:.69, ease:'elastic.out(1,.4)'});
  let burst;
  const particles = [];
  control.disabled = false;
  control.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !burst?.isActive()) jelly.restart();
  }, {signal});
  control.addEventListener('click', () => {
    if (burst?.isActive()) return;
    jelly.pause(0);
    burst?.kill();
    burst = gsap.timeline({onComplete:clearParticles});
    burst.to(image, {scale:.1, opacity:0, duration:.12, ease:'power2.in'});
    const count = 6 + index;
    for (let i = 0; i < count; i++) {
      const angle = 2 * Math.PI * i / count;
      const radius = gsap.utils.random(32, phone.matches ? 51 : 76);
      const speck = image.cloneNode();
      speck.removeAttribute('style');
      speck.className = 'spray';
      drop.append(speck);
      particles.push(speck);
      burst.fromTo(speck, {xPercent:-50, yPercent:-50, scale:.45, rotation:i*56}, {
        x:Math.cos(angle)*radius, y:Math.sin(angle)*radius,
        scale:gsap.utils.random(.7,1.4), duration:.58, ease:'power3.out'
      }, .04).to(speck, {opacity:0, duration:.34}, .24);
    }
    burst.to(image, {scale:1, opacity:1, duration:.48, ease:'back.out(2)'}, 1.5);
  }, {signal});
  function clearParticles() {
    particles.splice(0).forEach(node => node.remove());
  }
  return () => {
    burst?.kill();
    clearParticles();
    image.style.removeProperty('opacity');
    image.style.removeProperty('transform');
    control.disabled = true;
  };
}

// Only queue the latest pointer sample. The frame loop goes idle once both
// cursor layers, the magnet and the art have caught up.
function heroPointer() {
  const hero = $('.hero');
  const body = document.body;
  const cursor = $('.pointer');
  const dot = $('.dot');
  const ring = $('.ring');
  const tilt = $('.tilt');
  const shine = $('.glass div');
  const cta = $('.intro .primary');
  const caption = $('span', cta);
  const tintedCaption = $('.fill-contents span', cta);
  const word = $('.hero-art .wordmark');
  const depths = all('.drop-depth');
  const glowX = gsap.quickSetter('.hero-art .glow', 'x', 'px');
  const glowY = gsap.quickSetter('.hero-art .glow', 'y', 'px');
  const controller = new AbortController();
  const options = {passive:true, signal:controller.signal};
  let frame = 0, dirty = false, visible = false, inside = false;
  let mouseX = 0, mouseY = 0, x = 0, y = 0, u = 0, v = 0;
  let dotX = 0, dotY = 0, ringX = 0, ringY = 0;
  let magnetX = 0, magnetY = 0, aimX = 0, aimY = 0;
  let ratio = 1, exitTime = 0, fromX = 0, fromY = 0;
  const move = (node, dx, dy) => {
    node.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
  };
  const clamp = gsap.utils.clamp(-1,1);
  function request() {
    dirty = true;
    if (!frame) frame = requestAnimationFrame(render);
  }
  function sample(event) {
    if (event.pointerType !== 'mouse') return leave();
    mouseX = event.clientX;
    mouseY = event.clientY;
    inside = true;
    request();
  }
  function leave() {
    inside = false;
    request();
  }
  function measure(time) {
    if (!inside && !visible) return;
    const hit = inside && document.elementFromPoint(mouseX, mouseY);
    const active = !!hit && (hero.contains(hit) || header.contains(hit) || hit.matches('.bottle-hit'))
      && hero.getBoundingClientRect().bottom > mouseY && !document.hidden;
    if (active !== visible) {
      visible = active;
      if (active) {
        dotX = ringX = mouseX;
        dotY = ringY = mouseY;
      } else {
        fromX = x;
        fromY = y;
        exitTime = time;
      }
      cursor.classList.toggle('visible', active);
      body.classList.toggle('custom-pointer', active);
    }
    aimX = aimY = 0;
    if (!active) return;
    const rect = cta.getBoundingClientRect();
    const dx = mouseX - (rect.left - magnetX + rect.width / 2);
    const dy = mouseY - (rect.top - magnetY + rect.height / 2);
    const distance = Math.hypot(Math.max(0, Math.abs(dx)-rect.width/2), Math.max(0, Math.abs(dy)-rect.height/2));
    if (distance < 80) {
      const pull = 10 * (1-distance/80) / Math.max(42, Math.hypot(dx,dy));
      aimX = dx * pull;
      aimY = dy * pull;
    }
    u = clamp(2 * mouseX / innerWidth - 1);
    v = clamp(2 * mouseY / innerHeight - 1);
    cursor.classList.toggle('over-control', !!hit.closest('a,button'));
    cursor.classList.toggle('over-glass', hit.matches('.bottle-hit'));
  }
  function resize() {
    ratio = $('.hero-bottle').offsetWidth / $('.hero-art .bottle-slot').offsetWidth;
    request();
  }
  function render(time) {
    frame = 0;
    if (dirty) measure(time);
    dirty = false;
    if (!visible && !x && !y && !magnetX && !magnetY) return;
    if (visible) {
      x += (u-x)*.08;
      y += (v-y)*.08;
      dotX += (mouseX-dotX)*.44;
      dotY += (mouseY-dotY)*.44;
      ringX += (mouseX-ringX)*.19;
      ringY += (mouseY-ringY)*.19;
      move(dot, dotX, dotY);
      move(ring, ringX, ringY);
    } else {
      const rest = Math.max(0,1-(time-exitTime)/800) ** 3;
      x = fromX * rest;
      y = fromY * rest;
    }
    magnetX += (aimX-magnetX)*.18;
    magnetY += (aimY-magnetY)*.18;
    // Compensate for the ten-degree resting tilt and the fixed frame scale.
    const travel = 14 * ratio / Math.max(1, Math.hypot(x,y));
    const dx = (.985*x + .174*y)*travel;
    const dy = (.985*y - .174*x)*travel;
    tilt.style.transform = 'translate3d('+dx+'px,'+dy+'px,0) perspective('+(1000*ratio)+'px) rotateY('+(10*x)+'deg) rotateX('+(-6*y)+'deg)';
    shine.style.transform = 'translate('+(-27*x)+'%,'+(-19*y)+'%)';
    word.style.transform = 'translate(-50%,-50%) translate3d('+(-10*x)+'px,'+(-10*y)+'px,0)';
    glowX(6*x);
    glowY(6*y);
    depths.forEach((layer,i) => move(layer, x*(24+3*i), y*(24+3*i)));
    if (!visible && Math.abs(magnetX) + Math.abs(magnetY) < .01) magnetX = magnetY = 0;
    move(cta, magnetX, magnetY);
    move(caption, magnetX*.32, magnetY*.32);
    move(tintedCaption, magnetX*.32, magnetY*.32);
    const settling = visible ? Math.abs(x-u)+Math.abs(y-v) > .0006 ||
      Math.abs(mouseX-ringX)+Math.abs(mouseY-ringY) > .1 : (x || y);
    if (settling || Math.abs(aimX-magnetX)+Math.abs(aimY-magnetY) > .01) frame = requestAnimationFrame(render);
  }
  cursor.hidden = false;
  window.addEventListener('pointermove', sample, options);
  window.addEventListener('pointerdown', sample, options);
  document.documentElement.addEventListener('pointerleave', leave, options);
  window.addEventListener('blur', leave, options);
  window.addEventListener('resize', resize, options);
  window.addEventListener('scroll', request, options);
  document.addEventListener('visibilitychange', leave, options);
  resize();
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    cursor.hidden = true;
    cursor.className = 'pointer';
    body.classList.remove('custom-pointer');
    for (const node of [word, tilt, shine, cta, caption, tintedCaption, ...depths]) node.style.removeProperty('transform');
    glowX(0);
    glowY(0);
  };
}



// Pair each control with its photograph. Keep the descriptions visible even
// without scroll motion, keyboard focus, or a device that supports hover.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function imageSet(buttons, images, onPick) {
  function pick(index) {
    buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', i === index);
      images[i].classList.toggle('active', i === index);
      images[i].setAttribute('aria-hidden', i !== index);
    });
    onPick?.(index);
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => pick(i)));
  pick(0);
  return pick;
}
const ingredients = all('.ingredient');
const paths = all('.connections path');
const focusIngredient = imageSet(ingredients, all('.lens img'), index => {
  $('.formula-note p').textContent = [
    'Vitamin C is at the heart of lumi. At 15%, it targets dullness and uneven tone.',
    'Hyaluronic acid helps hold water in the skin for lasting hydration.',
    'Ferulic acid works alongside vitamin C to help brighten dull skin.',
    'Niacinamide helps smooth the look of pores and uneven texture.'
  ][index];
  paths.forEach((line,i) => line.classList.toggle('active', i === index));
});
ingredients.forEach((button, i) => {
  button.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') focusIngredient(i);
  });
  button.addEventListener('focus', () => focusIngredient(i));
});
const step = imageSet(all('.routine button'), all('.frames img'));
const zoom = $('.zoom');
const galleryButtons = all('.gallery button');
const galleryImages = all('.zoom img');
const gallery = imageSet(galleryButtons, galleryImages, () => zoom.setAttribute('aria-pressed', false));
const standard = galleryImages[0].getAttribute('src');
const large = 'images/lumi-fifty.webp';
let sizeShown;
function showSize(size) {
  if (size === sizeShown) return;
  sizeShown = size;
  const src = size === '30' ? standard : large;
  galleryImages[0].src = src;
  galleryImages[0].alt = 'lumi Vitamin C Serum, ' + size + ' ml';
  $('img', galleryButtons[0]).src = src;
  // The in-hand campaign shot shows the 30 ml label.
  galleryButtons[1].hidden = galleryButtons[4].hidden = size !== '30';
  gallery(0);
}
zoom.addEventListener('click', event => {
  const open = zoom.getAttribute('aria-pressed') !== 'true';
  const image = $('img.active', zoom);
  const r = image.getBoundingClientRect();
  if (open) image.style.transformOrigin = event.detail && !event.target.closest('svg')
    ? ((event.clientX-r.left)/r.width*100) + '% ' + ((event.clientY-r.top)/r.height*100) + '%'
    : 'center';
  zoom.setAttribute('aria-pressed', open);
});
zoom.addEventListener('keydown', e => {
  if (e.key === 'Escape') zoom.setAttribute('aria-pressed', false);
});
let swipe;
zoom.addEventListener('touchstart', e => { swipe = e.touches[0]; }, {passive:true});
zoom.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - swipe.clientX;
  if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(e.changedTouches[0].clientY - swipe.clientY)) return;
  const options = galleryButtons.filter(b => !b.hidden);
  const i = options.findIndex(b => b.getAttribute('aria-pressed') === 'true');
  options[(i + (dx < 0 ? 1 : -1) + options.length) % options.length].click();
}, {passive:true});

function editorialMotion() {
  const guided = gsap.matchMedia();
  guided.add('(min-width: 701px) and (min-height: 680px)', () => {
    const ritual = $('.ritual');
    ritual.classList.add('guided');
    let last = 0;
    ScrollTrigger.create({
      trigger: ritual, start: () => 'top ' + header.offsetHeight,
      end: () => '+=' + (ritual.offsetHeight - $('.ritual-scene').offsetHeight),
      onUpdate(self) {
        const index = Math.min(2, Math.floor(self.progress * 3));
        if (index !== last) step(index);
        $('.routine').style.setProperty('--part',Math.max(.12,self.progress*3-index));
        last = index;
      }
    });
    return () => {ritual.classList.remove('guided');$('.routine').style.removeProperty('--part')};
  });
  for (const target of ['.benefit-art img','.lifestyle']) {
    gsap.fromTo(target, {scale:1.13, yPercent:-4}, {
      scale:1.09, yPercent:4, ease:'none',
      scrollTrigger:{trigger:$(target).parentElement,start:'top bottom',end:'bottom top',scrub:true}
    });
  }
  gsap.from('footer .wordmark span', {
    yPercent:22, opacity:0, duration:.95, ease:'power3.out', stagger:.075,
    scrollTrigger:{trigger:'footer',start:'top 88%',once:true}
  });
  gsap.from('.shop-art', {opacity:0,y:35,duration:.85,ease:'power3.out',
    scrollTrigger:{trigger:'.shop',start:'top 90%',once:true}});
  return () => guided.revert();
}

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    if (window.Lenis) {
      lenis = new Lenis({ autoRaf: true, lerp: .105 });
      lenis.on('scroll', ScrollTrigger.update);
    }
    const clearDrip = dripScene();
    const resetEditorial = editorialMotion();
    travellingBottle();
    const resetHero = heroMotion();
    const resetText = typography();
    ScrollTrigger.refresh();
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => {
      document.body.classList.remove('travelling');
      clearDrip();
      resetEditorial();
      resetHero();
      resetText();
      lenis?.destroy();
      lenis = null;
    };
  });
}

// Demo storefront. All amounts are integer paise, including subscription savings.
const form = $('.purchase');
const prices = { 30: 129900, 50: 189900 };
const cart = $('.cart');
const cartButton = $('.cart-open');
const amount = value => '₹' + (value / 100).toLocaleString('en-IN', { minimumFractionDigits: value % 100 ? 2 : 0 });
let quantity = 1;
let items = [];
try {
  const stored = JSON.parse(localStorage.getItem('lumi-cart') || '[]');
  if (Array.isArray(stored)) items = stored.filter(item => item && ['30','50'].includes(item.size) &&
    typeof item.subscribe === 'boolean' && Number.isSafeInteger(item.quantity) && item.quantity > 0);
} catch { /* A private browsing session can still use the cart in memory. */ }
const cost = item => prices[item.size] * item.quantity * (item.subscribe ? 9 : 10) / 10;
function selection() {
  return { size: form.elements.size.value, subscribe: form.elements.subscribe.checked, quantity };
}
function updateForm() {
  const choice = selection();
  $('.detail span').textContent = choice.size + ' ml';
  showSize(choice.size);
  const price = $('.price');
  if (!reduced.matches && price.textContent !== amount(cost(choice))) {
    price.animate([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}], {duration:320});
  }
  price.textContent = amount(cost(choice));
  $('.unit').textContent = '₹' + (cost(choice) / (100 * quantity * Number(choice.size))).toFixed(2) + ' per ml';
  $('.quick-buy small').textContent = '× '+quantity;
  $('.quick-buy select').value=choice.size;
  $('.quick-buy strong').textContent = price.textContent;
  $('.stepper output').value = quantity;
  $('[data-change="-1"]').disabled = quantity === 1;
  $('[data-change="1"]').disabled = quantity === 99;
}
form.addEventListener('change', updateForm);
all('.stepper button').forEach(button => button.addEventListener('click', () => {
  quantity += Number(button.dataset.change);
  updateForm();
}));
function renderCart() {
  const list = $('.items');
  list.replaceChildren();
  if (!items.length) list.textContent = 'Your cart is empty.';
  items.forEach((item, index) => {
    const row = $('#cart-item').content.firstElementChild.cloneNode(true);
    if (item.size === '50') $('img', row).src = large;
    $('p', row).textContent = item.size + ' ml × ' + item.quantity + (item.subscribe ? ' · Subscription (−10%)' : '');
    $('span', row).textContent = amount(cost(item));
    $('button', row).addEventListener('click', () => {
      items.splice(index, 1);
      saveCart();
      ($('.items button') || $('.continue')).focus();
    });
    list.append(row);
  });
  $('.subtotal span').textContent = amount(items.reduce((sum, item) => sum + cost(item), 0));
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  cartButton.hidden = !count;
  $('span', cartButton).textContent = count;
  cartButton.setAttribute('aria-label', 'Open cart, ' + count + ' items');
}
function saveCart() {
  try { localStorage.setItem('lumi-cart', JSON.stringify(items)); } catch { /* Storage unavailable. */ }
  renderCart();
}
function showCart() {
  lenis?.stop();
  cart.showModal();
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const choice = selection();
  const existing = items.find(item => item.size === choice.size && item.subscribe === choice.subscribe);
  if (existing) existing.quantity += quantity;
  else items.push(choice);
  saveCart();
  if (reduced.matches || !window.gsap) return showCart();
  const submit = $('.buy .primary');
  submit.disabled = true;
  const icon = $('svg', submit).cloneNode(true);
  const a = $('svg', submit).getBoundingClientRect();
  const b = cartButton.getBoundingClientRect();
  Object.assign(icon.style, {position:'fixed',top:a.top+'px',left:a.left+'px',
    zIndex:25,pointerEvents:'none',color:'var(--accent)'});
  document.body.append(icon);
  gsap.to(icon, {x:b.left-a.left,y:b.top-a.top+10,rotation:12,duration:.46,ease:'power2.inOut',
    onComplete() {
      icon.remove();
      submit.disabled = false;
      if (!cart.open) { submit.focus({preventScroll:true}); showCart(); }
    }});

});
cart.addEventListener('click', event => {
  if (event.target === cart && event.clientX < cart.getBoundingClientRect().left) cart.close();
});
cart.addEventListener('close', () => lenis?.start());
all('.cart-open,.view-cart').forEach(button => button.addEventListener('click', showCart));
all('.close,.continue').forEach(button => button.addEventListener('click', () => cart.close()));
$('.newsletter').addEventListener('submit', event => {
  event.preventDefault();
  $('.newsletter p').textContent = 'Signup preview complete. No email was saved or sent.';
  event.target.reset();
});
updateForm();
renderCart();
startStudio();
