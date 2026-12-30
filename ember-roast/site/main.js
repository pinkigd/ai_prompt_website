'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const header = $('.topbar');
const menu = $('.menu-toggle');
const stage = $('.stage');
const story = $('#story');
const video = $('.stage video');
const motion = $('.motion');
let lenis;
let paused = false;
let disposeStory;

// Keep the native anchor targets, history, and keyboard navigation intact.
function setMenu(open) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  if (open) $('#menu a').focus({ preventScroll: true });
}
menu.onclick = () => setMenu(!header.classList.contains('expanded'));
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('expanded')) {
    setMenu(false);
    menu.focus();
  }
});
function updateHeader() {
  header.classList.toggle('scrolled', scrollY > 80);
}
addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

// A single noise tile moves in small steps. No per-frame pixel work.
function grain() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 160;
  const context = tile.getContext('2d');
  const noise = context.createImageData(160, 160);
  for (let i = 0; i < noise.data.length; i += 4) {
    noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = Math.random() * 255;
    noise.data[i + 3] = 255;
  }
  context.putImageData(noise, 0, 0);
  const layer = document.createElement('div');
  layer.className = 'grain';
  layer.style.backgroundImage = 'url(' + tile.toDataURL() + ')';
  document.body.append(layer);
}
grain();

const shots = [
  ['bag', 'A sealed bag of Ember Roast on a wooden counter'],
  ['beans-spill', 'Roasted coffee beans spilling out of the bag'],
  ['scoop', 'A brass scoop filled with whole beans'],
  ['grinder', 'Beans pouring into a hand grinder'],
  ['grounds', 'A small brass cup filled with freshly ground coffee'],
  ['bloom', 'Coffee blooming in a paper filter'],
  ['drip', 'Drops of brewed coffee falling into a glass carafe'],
  ['pour', 'A carafe pouring coffee into a black cup'],
  ['final-cup', 'The finished cup of Ember Roast']
];
const figures = $$('.beats figure');
const clamp = n => Math.max(0, Math.min(1, n));
const enhanced = window.gsap && window.ScrollTrigger;
if (enhanced) gsap.registerPlugin(ScrollTrigger);

function stillStory() {
  figures.forEach((figure, i) => {
    const img = new Image(2400, 1350);
    img.loading = 'lazy';
    img.alt = shots[i][1];
    img.src = 'images/ember-roast-0' + (i + 1) + '-' + shots[i][0] + '-16x9.webp';
    figure.prepend(img);
  });
  return () => $$('.beats img').forEach(img => img.remove());
}

const INTRO_END = .08;
const hero = $('.hero');
const film = $('.film');
const shade = $('.shade');
const beats = $('.beats');
const pinDistance = () => story.offsetHeight - stage.offsetHeight;

function scrubStory() {
  const poster = $('.poster');
  const loader = $('.loading');
  const fallback = $('.film-still');
  const previews = new Image();
  const chapters = $('.chapters');
  const jump = $$('.chapters button');
  const count = $('.chapters span');
  const net = navigator.connection;
  const light = net?.saveData || /2g|3g/.test(net?.effectiveType) || (net?.downlink > 0 && net.downlink < 4);
  const mobile = matchMedia('(max-width: 767px)').matches;
  let index = 0, waiting = 0, lastFrame = 0;
  const chapterTime = n => INTRO_END + (1 - INTRO_END) * (n + .42) / 8;
  function goToChapter(step) {
    const next = index + step;
    if (next > 7) return $('.chapters a').click();
    const top = next < 0 ? 0 : chapterTime(next) * pinDistance();
    if (lenis) lenis.scrollTo(top, { duration: .74 });
    else scrollTo({ top, behavior: paused ? 'instant' : 'smooth' });
  }
  jump[0].onclick = () => goToChapter(-1);
  jump[1].onclick = () => goToChapter(1);
  const captions = figures.slice(0, 8);
  const title = [$('#headline'), $('.intro p'), $('.actions')];
  const ornaments = [$('.flourish'), $('.cue'), motion];
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const clock = { intro: 0, film: 0 };
  let ready = false, raf = 0, progress = 0;

  story.classList.add('scrub');
  stage.append(beats);
  loader.hidden = false;

  // Keep the opening still until the first video frame can be painted.
  // The contact sheet is 124 KB for all eight chapters. While a seek
  // is slow, keep the image and the text on the same beat.
  function syncPreview() {
    const behind = !ready || Math.abs(progress - lastFrame) > .028;
    if (progress > .025 && behind && previews.naturalWidth) {
      if (!waiting) waiting = setTimeout(() => {
        fallback.classList.add('visible');
        poster.classList.add('decoded');
      }, ready ? 140 : 0);
    } else {
      clearTimeout(waiting);
      waiting = 0;
      fallback.classList.remove('visible');
      poster.classList.toggle('decoded', ready);
    }
  }
  previews.addEventListener('load', () => {
    fallback.style.backgroundImage = 'url("images/chapters.webp")';
    syncPreview();
  }, options);
  function seek() {
    if (!ready || video.seeking || !Number.isFinite(video.duration)) return;
    const time = Math.min(progress * video.duration, video.duration - .025);
    if (time === 0 || Math.abs(time - video.currentTime) > .018) {
      if (video.currentTime !== time) video.currentTime = time;
    }
  }

  function renderFilm() {
    raf = 0;
    progress += (clock.film - progress) * .22;
    if (!clock.film || Math.abs(progress - clock.film) < .0003) progress = clock.film;
    // Keep the tabletop visible through the title handoff. Ease into the
    // full-bleed framing as the bag tips, following the same playhead in reverse.
    stage.style.setProperty('--footage', clamp(progress * 150));
    const spill = clamp((progress - .025) / .045);
    stage.style.setProperty('--expand', spill * spill * (3 - 2 * spill));
    const nextIndex = Math.min(7, Math.floor(progress * 8));
    if (nextIndex !== index) {
      index = nextIndex;
      count.textContent = '0' + (index + 1) + ' / 08';
      jump[0].setAttribute('aria-label', index ? 'Previous chapter' : 'Return to the opening');
      jump[1].setAttribute('aria-label', index === 7 ? 'Explore the coffees' : 'Next chapter');
    }
    fallback.style.backgroundPosition = 'center ' + (index * 100 / 7) + '%';
    syncPreview();
    captions.forEach((figure, i) => {
      const t = progress * captions.length - i;
      const fadeIn = i === 0 ? 1 : clamp((t + .075) * 8);
      const fadeOut = i === captions.length - 1 ? 1 : clamp((.925 - t) * 8);
      figure.style.opacity = Math.min(fadeIn, fadeOut);
      figure.style.transform = 'translateY(' + (fadeOut - fadeIn) * 22 + 'px)';
    });
    seek();
    if (progress !== clock.film) raf = requestAnimationFrame(renderFilm);
  }

  // Both directions use the same playhead. The overlay stops accepting
  // focus at the handoff, before caption 01 becomes visible.
  function render() {
    const t = clock.intro;
    hero.inert = t >= 1;
    chapters.hidden = !hero.inert;
    if (t > 0 && !previews.src) previews.src = 'images/chapters.webp';
    shade.style.opacity = 1 - t;
    film.style.setProperty('--intro', t);
    title.forEach((el, i) => {
      const amount = clamp((t - i * .15) / .7);
      el.style.opacity = 1 - amount;
      el.style.transform = 'translateY(' + (-40 * amount) + 'px)';
    });
    ornaments.forEach(el => el.style.opacity = clamp(1 - 2 * t));
    stage.style.setProperty('--progress', t * INTRO_END + clock.film * (1 - INTRO_END));
    if (!raf) raf = requestAnimationFrame(renderFilm);
  }

  // CSS pins the stage at y=0. One timeline covers the entire sticky range.
  let timeline;
  if (enhanced) {
    timeline = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: render,
      scrollTrigger: { trigger: story, start: 'top top', end: () => '+=' + pinDistance(), scrub: true }
    });
    timeline.to(clock, { intro: 1, duration: INTRO_END })
            .to(clock, { film: 1, duration: 1 - INTRO_END });
    render();
  } else {
    const sync = () => {
      const p = clamp(-story.getBoundingClientRect().top / pinDistance());
      clock.intro = clamp(p / INTRO_END);
      clock.film = clamp((p - INTRO_END) / (1 - INTRO_END));
      render();
    };
    addEventListener('scroll', sync, { ...options, passive: true });
    addEventListener('resize', sync, options);
    sync();
  }

  video.addEventListener('progress', () => {
    if (!video.buffered.length || !video.duration) return;
    const loaded = video.buffered.end(video.buffered.length - 1) / video.duration;
    loader.style.transform = 'scaleX(' + Math.max(.08, loaded) + ')';
  }, options);
  // Force a real frame-zero seek. Otherwise Chromium can keep displaying
  // the uncropped native poster until the first nonzero seek.
  video.addEventListener('loadedmetadata', () => {
    video.currentTime = 0;
  }, { ...options, once: true });
  // Waiting for canplaythrough can hold the poster for the entire scroll.
  function frameReady() {
    if (video.seeking || video.readyState < 2) return;
    lastFrame = video.currentTime / video.duration;
    ready = true;
    loader.hidden = true;
    syncPreview();
    seek();
  }
  video.addEventListener('loadeddata', frameReady, options);
  video.addEventListener('seeked', frameReady, options);
  video.addEventListener('canplay', frameReady, options);
  video.addEventListener('error', () => {
    disposeStory();
    disposeStory = stillStory();
    window.ScrollTrigger?.refresh();
  }, options);
  video.src = light ? 'videos/story-light.mp4' :
    mobile ? 'videos/story-web-720.mp4' : 'videos/story-web.mp4';

  return () => {
    controller.abort();
    clearTimeout(waiting);
    fallback.classList.remove('visible');
    chapters.hidden = true;
    jump[0].onclick = jump[1].onclick = null;
    timeline?.scrollTrigger.kill();
    timeline?.kill();
    cancelAnimationFrame(raf);
    story.classList.remove('scrub');
    story.append(beats);
    hero.inert = false;
    loader.hidden = true;
    poster.classList.remove('decoded');
    [stage, film, shade, loader, ...title, ...ornaments, ...captions].forEach(el => el.removeAttribute('style'));
    video.removeAttribute('src');
    video.load();
  };
}

// Keep decorative scroll effects independent of the pinned film.
const allowMotion = () => !reduced.matches && !paused;
let effects;
function configureMotion() {
  const animate = allowMotion();
  document.body.classList.toggle('paused', !animate);
  effects?.revert();
  lenis?.destroy();
  lenis = null;
  if (animate && window.Lenis) {
    lenis = new Lenis({ autoRaf: true, lerp: .1 });
    if (enhanced) lenis.on('scroll', ScrollTrigger.update);
  }
  document.dispatchEvent(new Event('roastmotion'));
  if (!animate || !enhanced) return;
  effects = gsap.context(() => {
    // The engraved branches grow in from the paper edges toward the type.
    gsap.fromTo('.botanicals svg', {
      '--draw':530,clipPath:'inset(0 90% 0 0)'
    }, {
      '--draw':0,clipPath:'inset(0 0% 0 0)',ease:'power1.out',
      scrollTrigger:{ trigger:'#origins', start:'top 92%', end:'top 28%', scrub:.35 }
    });
    gsap.utils.toArray('.portrait').forEach((portrait,i) => {
      gsap.from(portrait, {
        clipPath:'inset(0 0 32% 0)', duration:.95, delay:innerWidth < 768 ? 0 : i * .095,
        ease:'power3.out', clearProps:'clipPath',
        scrollTrigger:{ trigger:portrait, start:'top 94%', once:true }
      });
    });
    // Daybreak follows the window light through the roaster's first batch.
    const dawn = gsap.timeline({
      defaults:{ ease:'none' },
      scrollTrigger:{trigger:'#roastery',start:'top bottom',end:'bottom top',scrub:true}
    });
    dawn.fromTo('#roastery > .scene', {scale:1.1}, {scale:1,duration:1},0)
        .fromTo('#roastery > .scene', {opacity:.55}, {opacity:1,duration:.38},0)
        .fromTo('.seal-type',{rotation:-42},{rotation:54,duration:1},0)
        .from('.roast-clock span:nth-child(2)',{scaleX:0,transformOrigin:'left',duration:.26},.14);
    gsap.fromTo('#subscribe > .scene', {scale:1.08}, {
      scale:1,ease:'none',scrollTrigger:{trigger:'#subscribe',start:'top bottom',end:'bottom top',scrub:true}
    });

  });
}
function initialize() {
  disposeStory?.();
  disposeStory = reduced.matches ? stillStory() : scrubStory();
  configureMotion();
  window.ScrollTrigger?.refresh();
}
motion.onclick = () => {
  paused = !paused;
  const label = paused ? 'Resume motion' : 'Pause motion';
  motion.setAttribute('aria-label', label);
  motion.title = label;
  $('.motion svg').innerHTML = paused
    ? '<path fill="currentColor" d="M7 4v16l13-8Z"/>'
    : '<path d="M9 5v14M15 5v14" stroke-width="2.5" stroke="currentColor"/>';
  configureMotion();
};
reduced.addEventListener('change', initialize);
initialize();

// Keep long jumps brief and allow for the fixed masthead on section links.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const section = $(link.hash);
  if (!section) return;
  const startStory = section === story;
  if (!lenis && !startStory) return;
  event.preventDefault();
  const pinned = startStory && story.classList.contains('scrub');
  const target = pinned ? Math.ceil(INTRO_END * pinDistance()) : startStory ? beats : section;
  const offset = pinned ? 0 : -header.offsetHeight;
  const focusTarget = startStory ? beats : section;
  const focus = () => {
    focusTarget.tabIndex = -1;
    focusTarget.focus({ preventScroll: true });
  };
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.15, onComplete: focus });
  } else {
    if (pinned) window.scrollTo({ top: target, behavior: paused ? 'instant' : 'smooth' });
    else beats.scrollIntoView();
    focus();
  }
});


// A recipe scaled by cups and strength. Amounts are total water, bloom included.
const steps = $$('.steps li > button');
const art = $('.brew-art img');
const brewAlts = [
  'Coffee grounds falling from a hand grinder into a brass bowl',
  'A fine stream of water soaking the coffee in the filter',
  'A gooseneck kettle pouring over the wet grounds',
  'A cup of black coffee cooling on a wooden table'
];
const recipeForm = $('.settings');
const weight = n => n + ' g';
const timerToggle = $('.start');
const clockOutput = $('.dial output');
const seconds = n => '0:' + String(n).padStart(2, '0');
let remaining = 30000, until = 0, ticker = null;

function recipe() {
  const cups = Number($('[name="cups"]:checked').value);
  const grams = cups * Number($('[name="strength"]:checked').value);
  const water = 300 * cups;
  const bloom = grams * 2 + cups * 4;
  $('#brew').style.setProperty('--strength',({'16':'#cb8249','18':'#8e461d','20':'#311705'})[grams / cups]);
  $('#dose').textContent = grams;
  $('#water').textContent = water;
  $('#ratio').textContent = '1:' + Number((water / grams).toFixed(1));
  $('#bloom-amount').textContent = weight(bloom) + ' · 30 s';
  $('#pour-amount').textContent = 'To ' + weight(water);
  $('#pour-tip').textContent = 'Add the remaining ' + weight(water - bloom) +
    ' in slow circles. Keep the stream away from the paper.';
  $('#water-total').textContent = weight(water) + ' total';
  $('.water-line span').style.width = bloom * 100 / water + '%';
}
recipeForm.onchange = () => {
  const numbers = $$('.recipe b');
  const before = numbers.map(el => el.textContent);
  recipe();
  drawTime();
  if (allowMotion()) numbers.forEach((el,i) => {
    if (el.textContent !== before[i]) rollValue(el,before[i]);
  });
};
recipe();

// Fixed particle pattern goes from fine to coarse, with an indicator at medium-fine.
const guide = $('.grind-guide svg');
let grains = '';
for (let i = 0; i < 25; i++) {
  for (let row = 0; row < 3; row++) {
    const x = 6 + i * 10 + Math.sin(i * row) * 1.4;
    const y = 6 + row * 10 + Math.cos(i) * 1.3;
    grains += '<circle cx="' + x + '" cy="' + y + '" r="' + (1 + i * .112) + '"/>';
  }
}
guide.innerHTML = grains + '<rect x="64" y="1" width="35" height="30" rx="4" fill="none" stroke="#713815" stroke-width="1.6"/>';

function drawTime() {
  $('#bloom-info').classList.toggle('complete',!remaining);
  const value = seconds(Math.ceil(remaining / 1000));
  if (clockOutput.textContent !== value) clockOutput.textContent = value;
  $('#arc').style.strokeDashoffset = (30000 - remaining) / 1000;
  if (remaining < 30000) $('#bloom-amount').textContent = remaining ? value : 'Ready to pour';
}
function stopClock() {
  clearInterval(ticker);
  ticker = null;
}
function tick() {
  remaining = Math.max(0, until - Date.now());
  drawTime();
  if (remaining === 0) {
    stopClock();
    timerToggle.textContent = 'Start again';
    $('.timer-status').textContent = 'Bloom complete. Time to pour.';
    markBrew(1);
  }
}
timerToggle.onclick = () => {
  if (ticker !== null) {
    tick();
    stopClock();
    if (remaining) timerToggle.textContent = 'Resume';
  } else {
    if (remaining === 0) { remaining = 30000; markBrew(1,false); }
    $('.timer-status').textContent = '';
    until = Date.now() + remaining;
    timerToggle.textContent = 'Pause';
    ticker = setInterval(tick, 150);
    tick();
  }
};
$('.reset').onclick = () => {
  markBrew(1,false);
  stopClock();
  remaining = 30000;
  drawTime();
  timerToggle.textContent = 'Start timer';
  $('.timer-status').textContent = '';
  recipe();
};
// One short shot per step. Only fetch the active shot, and only when visible.
// Slow links and motion preferences keep the still until Play is requested.
const plate = $('.brew-art');
const clip = $('.brew-art video');
const clipButton = $('.clip-toggle');
const clipRing = $('.clip-toggle circle');
const smallBrew = matchMedia('(max-width:767px)');
const shotNames = ['grind','bloom','pour','rest'];
const stepLabels = ['Grind','Bloom','Pour','Rest & enjoy'];
const network = navigator.connection;
const lightMode = network?.saveData || /2g|3g/.test(network?.effectiveType) ||
  (network?.downlink > 0 && network.downlink < 4);
let currentStep = 0;
let runWhenVisible = false, requestId = 0;
function drawClipButton() {
  const playing = !clip.paused;
  const action = playing ? 'Pause' : clip.ended ? 'Replay' : 'Play';
  clipButton.setAttribute('aria-label',action + ' ' + shotNames[currentStep] + ' clip');
  clipButton.querySelector('path').setAttribute('d',playing ?
    'M18 16h4v16h-4zm8 0h4v16h-4z' :
    clip.ended ? 'M30 17a10 10 0 1 0 4 9h-3a7 7 0 1 1-3-7l-4 4h10V13Z' : 'M20 16v16l12-8Z');
}
function tryClip() {
  if (!clip.hasAttribute('src')) clip.src = 'videos/brew-' + shotNames[currentStep] + '.mp4';
  runWhenVisible = false;
  clip.play().catch(drawClipButton);
}
clipButton.onclick = () => {
  runWhenVisible = false;
  if (clip.paused) tryClip();
  else clip.pause();
};
clip.onplaying = () => {
  clip.classList.add('exposed');
  drawClipButton();
};
clip.onpause = clip.onended = drawClipButton;
clip.ontimeupdate = () => {
  clipRing.style.strokeDashoffset = clip.duration ? 1 - clip.currentTime / clip.duration : 1;
};
clip.onerror = () => {
  clip.classList.remove('exposed');
  clipButton.hidden = true;
};
document.addEventListener('roastmotion', () => {
  if (!allowMotion()) { runWhenVisible = false; clip.pause(); }
});
const brewView = new IntersectionObserver(([entry]) => {
  const inFrame = entry.isIntersecting && entry.intersectionRatio >= .2;
  if (inFrame && runWhenVisible && allowMotion()) tryClip();
  if (!inFrame && !clip.paused) {
    runWhenVisible = allowMotion() && !lightMode && !clip.ended;
    clip.pause();
  }
}, {threshold:[0,.2]});
function placeArt() {
  if (smallBrew.matches) steps[currentStep].nextElementSibling.prepend(plate);
  else $('.brew-screen').append(plate);
}
smallBrew.addEventListener('change',placeArt);
function showStep(n, animate = true) {
  const previous = currentStep;
  const oldBox = steps[previous].nextElementSibling;
  const nextBox = steps[n].nextElementSibling;
  const collapse = animate && !nextBox.hidden;
  const oldHeight = oldBox.offsetHeight;
  const motionOK = animate && allowMotion();
  const serial = ++requestId;
  steps.forEach((button, i) => {
    const panel = button.nextElementSibling;
    panel.getAnimations().forEach(animation => animation.cancel());
    const open = n === i && !collapse;
    button.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    panel.inert = !open;
  });
  clip.pause();
  runWhenVisible = false;
  if (!collapse) {
    currentStep = n;
    if (animate && n===0) illustrateGrind();
    placeArt();
    $('.clip-label').textContent = stepLabels[n];
    $('.brew-count').textContent = '0' + (n + 1) + ' / 04';
    clip.classList.remove('exposed');
    clip.removeAttribute('src');
    clip.load();
    clipButton.hidden = false;
    clipRing.style.strokeDashoffset = 1;
    drawClipButton();
    art.src = 'images/brew-' + shotNames[n] + '.webp';
    art.alt = brewAlts[n];
    runWhenVisible = allowMotion() && !lightMode;
    brewView.disconnect();
    brewView.observe(plate);

  }
  // On a phone, closing the panel above can take the new heading offscreen.
  if (!collapse && animate && smallBrew.matches) {
    const top = steps[n].getBoundingClientRect().top - header.offsetHeight;
    if (top < 0 || top + nextBox.offsetHeight + 70 > innerHeight - header.offsetHeight) {
      const y = scrollY + top - 12;
      if (lenis) lenis.scrollTo(y,{duration:.42});
      else scrollTo({top:y,behavior:motionOK ? 'smooth' : 'instant'});
    }
  }
  if (!motionOK) return;
  const timing = {duration:320,easing:'cubic-bezier(.23,1,.32,1)'};
  if (oldHeight && (oldBox !== nextBox || collapse)) {
    oldBox.hidden = false;
    const out = oldBox.animate([{height:oldHeight+'px',opacity:1},{height:'0px',opacity:0}],timing);
    out.onfinish = () => { if (requestId === serial) oldBox.hidden = true; };
  }
  if (!collapse) {
    nextBox.animate([{height:'0px',opacity:.15},{height:nextBox.offsetHeight+'px',opacity:1}],timing);
  }
}
steps.forEach((button,n) => button.onclick = () => showStep(n));
showStep(0,false);
// Coffee details share their photography, labels and price with the collection.
const cards = $$('.origin');
const tasting = [
  { story:'Jasmine comes first. As the cup cools, the bright edge of bergamot softens into honey. Try it black in a paper-filter pour-over.', levels:[4,2,4] },
  { story:'A crisp bite of red apple cuts through caramel sweetness. The finish is soft and cocoa-rich, with enough body for a splash of milk.', levels:[3,3,5] },
  { story:'A round, weighty cup with dark chocolate up front, followed by dry cedar and a little spice. A French press brings out the oils.', levels:[1,5,3] }
];
const product = $('#product');
const drawer = $('#cart');
const grind = $('.grind select');
const cartLink = $('.cart-link');
const items = $('.items');
const checkout = $('#checkout');
const coffeeName = i => cards[i].querySelector('h3').textContent;
const money = n => '₹' + (749 * n).toLocaleString('en-IN');
const formats = Array.from(grind.options, opt => opt.value);
const cartKey = 'ember-roast.cart.v1';
let selected = 0, bags = 1, cart = [], returnFocus, lastViewed;

try {
  const saved = JSON.parse(localStorage.getItem(cartKey));
  if (Array.isArray(saved)) cart = saved.filter(item => item && Number.isInteger(item.id) &&
    cards[item.id] && formats.includes(item.grind) && Number.isInteger(item.qty) && item.qty > 0 && item.qty <= 99);
} catch { /* Private storage can be unavailable. The cart still works in memory. */ }

function openDialog(dialog) {
  if (!document.querySelector('dialog[open]')) returnFocus = document.activeElement;
  if (product.open && dialog === drawer) product.close();
  lenis?.stop();
  dialog.showModal();
  dialog.scrollTop = 0;
}
$$('dialog').forEach(dialog => {
  const dismiss = () => dialog === product ? closeProfile() : dialog.close();
  dialog.querySelector('.close').onclick = dismiss;
  if (dialog === product) dialog.oncancel = event => { event.preventDefault(); dismiss(); };
  dialog.addEventListener('click', e => {
    const box = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) dismiss();
  });
  dialog.onclose = () => {
    if (document.querySelector('dialog[open]')) return;
    lenis?.start();
    const target = returnFocus?.getClientRects().length ? returnFocus : $('.shop-link');
    target.focus({ preventScroll:true });
  };
});
const adjust = $$('.product-actions .quantity button');
function setBags(n) {
  bags = Math.min(99, Math.max(1, n));
  $('.product-actions .quantity span').textContent = bags;
  $('#product-add').textContent = 'Add to cart · ' + money(bags);
  adjust[0].disabled = bags === 1;
  adjust[1].disabled = bags === 99;
}
adjust[0].onclick = () => setBags(bags - 1);
adjust[1].onclick = () => setBags(bags + 1);
function profile(i) {
  selected = lastViewed = i;
  product.className = cards[i].classList[1];
  $('#product-title').innerHTML = cards[i].querySelector('h3').innerHTML;
  $('.product-notes').textContent = cards[i].querySelector('.profile p').textContent + ' · 250g';
  $('.product-story').textContent = tasting[i].story;
  $('.product-art img').alt = cards[i].querySelector('img').alt;
  $('.flavour').innerHTML = ['Brightness','Body','Sweetness'].map((name,j) => {
    const level = tasting[i].levels[j];
    return '<dt>' + name + '</dt><dd role="img" aria-label="' + level + ' out of 5"><span style="width:' + level*20 + '%"></span></dd>';
  }).join('');
  grind.selectedIndex = 0;
  setBags(1);
  const opening = !product.open;
  const image = $('.product-art');
  const detail = $('.product-copy');
  const source = sourcePack(i).getBoundingClientRect();
  if (opening) openDialog(product);
  else { product.scrollTop = 0; product.querySelector('.close').focus(); }
  $('#next-origin span').textContent = 'Next · ' + coffeeName((i+1)%cards.length);
  if (allowMotion()) {
    image.getAnimations().forEach(a => a.cancel());
    detail.getAnimations().forEach(a => a.cancel());
    const dest = image.getBoundingClientRect();
    const from = opening && source.bottom > 0 && source.top < innerHeight ?
      { transform:'translate('+(source.left-dest.left)+'px,'+(source.top-dest.top)+'px) scale('+(source.width/dest.width)+')' } :
      { clipPath:'inset(0 100% 0 0)' };
    const timing = {duration:opening ? 490 : 360,easing:'cubic-bezier(.16,1,.3,1)'};
    const move = image.animate([from, {transform:'none',clipPath:'inset(0 0% 0 0)'}], timing);
    if (opening && product.scrollHeight <= product.clientHeight) {
      product.style.overflow = 'visible';
      move.oncancel = move.onfinish = () => product.style.removeProperty('overflow');
    }
    detail.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],timing);
  }
}
cards.forEach((card,i) => {
  const shot = card.querySelector('.portrait');
  shot.onclick = () => profile(i);
  shot.onpointermove = event => {
    if (paused || reduced.matches || event.pointerType === 'touch') return;
    const box = shot.getBoundingClientRect();
    shot.style.setProperty('--glint', (event.clientX - box.left) / box.width * 100 + '%');
    shot.style.setProperty('--ry', ((event.clientX - box.left) / box.width - .5) * 10 + 'deg');
    shot.style.setProperty('--rx', (.5 - (event.clientY - box.top) / box.height) * 8 + 'deg');
  };
  shot.onpointerleave = () => {
    shot.style.removeProperty('--rx');
    shot.style.removeProperty('--ry');
  };
  card.querySelector('.buy button').onclick = () => add(i, formats[0], 1);
});
$('#next-origin').onclick = () => profile((selected + 1) % cards.length);
$('#product-add').onclick = () => add(selected, grind.value, bags);

function add(id, format, qty) {
  const from = product.open ? $('.product-art') : cards[id].querySelector('.portrait');
  const source = from.getBoundingClientRect();
  const match = cart.find(item => item.id === id && item.grind === format);
  if (match) {
    const accepted = Math.min(99 - match.qty, qty);
    match.qty += accepted;
    qty -= accepted;
  }
  if (qty) cart.push({ id, grind:format, qty });
  renderCart();
  openDialog(drawer);
  flyToBag(id,format,source);
}

function renderCart(review = false) {
  try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch { /* Session only */ }
  const count = cart.reduce((sum,c) => sum + c.qty,0);
  drawer.classList.toggle('review', review);
  cartLink.hidden = !count;
  $('.shop-link').hidden = !!count;
  $('.cart-link span').textContent = 'Cart (' + count + ')';
  cartLink.setAttribute('aria-label', 'View cart, ' + count + ' bags');
  $('#cart-title').textContent = review ? 'Your order' : 'Your cart';
  items.innerHTML = cart.map(({id,qty,grind:format},i) => `
    <div class="row ${cards[id].classList[1]}" data-row="${i}">
      <span class="pack"><img src="images/origins.webp" alt=""></span>
      <div><strong>${coffeeName(id)}</strong>
        ${review ? '<small>' + format + ' · 250g each</small>' :
          '<div><select aria-label="Grind for ' + coffeeName(id) + '">' + formats.map(f=>'<option'+(f===format?' selected':'')+'>'+f+'</option>').join('')+'</select></div>'}
        <div class="quantity">
          <button data-delta="-1" aria-label="Remove one ${coffeeName(id)}">−</button>
          <span>${qty}</span>
          <button data-delta="1" aria-label="Add one ${coffeeName(id)}" ${qty===99?'disabled':''}>+</button>
          <b>${money(qty)}</b>
        </div>
      </div>
    </div>`).join('') || '<div class="empty"><svg aria-hidden="true" class="icon"><use href="#bag"/></svg><p>Your cart is empty.</p></div>';
  $('.total').innerHTML = count ? '<span>Subtotal</span><span>' + money(count) + '</span>' : '';
  $('.note').textContent = review ? 'Order preview only. No payment or delivery details are collected.' :
    'Whole beans or ground to order · 250g per bag. This is a concept store.';
  checkout.hidden = !count;
  checkout.textContent = review ? 'Save order summary' : 'Review order';
  $('.continue').textContent = review ? 'Edit cart' : 'Continue shopping';
}
items.onchange = event => {
  const row = Number(event.target.closest('.row').dataset.row);
  const item = cart[row];
  item.grind = event.target.value;
  const same = cart.find(c => c !== item && c.id === item.id && c.grind === item.grind);
  if (same && same.qty + item.qty <= 99) {
    same.qty += item.qty;
    cart.splice(row,1);
  }
  renderCart();
  items.querySelectorAll('select')[cart.indexOf(cart.includes(item) ? item : same)]?.focus();
};
items.onclick = event => {
  const button = event.target.closest('[data-delta]');
  if (!button) return;
  const row = Number(button.closest('.row').dataset.row);
  const item = cart[row];
  const was = item.qty;
  item.qty += Number(button.dataset.delta);
  if (!item.qty) cart.splice(row,1);
  renderCart();
  if (allowMotion()) {
    const changed = items.children[row];
    if (changed && item.qty) {
      rollValue(changed.querySelector('.quantity span'),was);
    }
    $('.total span:last-child')?.animate([{color:'#f5b661'},{color:'inherit'}],{duration:450});
  }
  (items.querySelector('[data-row="' + row + '"] [data-delta="' + button.dataset.delta + '"]:not(:disabled)') || $('.continue')).focus();
};
checkout.onclick = () => {
  if (!drawer.classList.contains('review')) {
    renderCart(true);
    drawer.scrollTop = 0;
    if (allowMotion()) items.animate([
      {clipPath:'inset(0 0 50% 0)',opacity:.45}, {clipPath:'inset(0 0 0% 0)',opacity:1}
    ],{duration:320,easing:'ease-out'});
    return;
  }
  const summary = ['Ember Roast · Order preview', ...cart.map(c =>
    c.qty + ' × ' + coffeeName(c.id) + ' / ' + c.grind + ' / 250g · ' + money(c.qty)),
    $('.total').innerText,'Concept store. No order was placed.'].join('\n');
  const url = URL.createObjectURL(new Blob([summary],{type:'text/plain;charset=utf-8'}));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ember-roast-summary.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
};
cartLink.onclick = () => { renderCart(); openDialog(drawer); };
$('.continue').onclick = () => drawer.classList.contains('review') ? renderCart() : drawer.close();
renderCart();

$('#subscribe form').onsubmit = event => {
  event.preventDefault();
  event.target.reset();
  event.target.hidden = true;
  $('.thanks').textContent = 'Thank you for trying the Ember Roast subscription.';
};
const kolkata = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function updateClock() { $('#local-time').textContent = kolkata.format(new Date()) + ' IST'; }
updateClock();
setInterval(updateClock,15000);
