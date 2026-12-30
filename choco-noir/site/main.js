'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const animate = !reduced.matches && !!(window.gsap && window.ScrollTrigger);
const mediaBase = 'https://cdn.jsdelivr.net/gh/pinkigd/ai_prompt_website@main/choco-noir/choco-noir-';

// jsDelivr can reject an individual file when the source repository exceeds its size limit.
const mirror = 'https://pinkigd.github.io/ai_prompt_website/choco-noir/choco-noir-';
function retryImage(img) {
  if (img.src.startsWith(mediaBase)) img.src = img.src.replace(mediaBase, mirror);
}
document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement) retryImage(event.target);
}, true);
all('img').forEach(img => {
  if (img.complete && !img.naturalWidth) retryImage(img);
});

const stills = ['01-closed', '02-slide-out', '03-foil-open', '04-origin', '05-snap', '06-melt', '07-wave'];
const descriptions = [
  'The black sleeve with its embossed gold band', 'A foil-wrapped bar sliding out of the sleeve',
  'Gold foil peeled back from the chocolate', 'Cacao pods and beans', 'Dark chocolate breaking in two',
  'Chocolate melting into a glossy ribbon', 'A rolling wave of melted chocolate'
];
const chapters = all('.chapters article');
const starts = chapters.map(el => Number(el.dataset.at));
const stillURL = index => mediaBase + stills[index] + '-16x9.webp';
const mobile = matchMedia('(max-width: 768px)');
const hero = $('#hero-loop');
const wave = $('.wave video');
const gift = $('.gift-art video');
const loops = [hero, wave, gift];
const clamp = n => Math.min(1, Math.max(0, n));
let lenis;
let paused = !animate;
let chapter = -1;
let velocity = 0;
let velocityTime = 0;
const speed = () => performance.now() - velocityTime < 100 ? velocity : 0;

// Reload on a live system preference change to release the old canvases and scroll listeners.
reduced.addEventListener('change', () => location.reload());

function whenNear(target, callback, margin = '400px') {
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    callback();
  }, { rootMargin: margin });
  observer.observe(target);
}

function protectPoster(video) {
  const check = new Image();
  const original = video.poster;
  check.onerror = () => {
    if (video.poster !== original) return;
    video.poster = original.replace(mediaBase, mirror);
    video.parentElement.style.backgroundImage = 'url("' + video.poster + '")';
  };
  check.src = original;
}
hero.parentElement.style.backgroundImage = 'url("' + hero.poster + '")';
protectPoster(hero);

function setPoster(video) {
  video.poster = mediaBase + video.dataset.poster + '.webp';
  protectPoster(video);
  video.parentElement.style.backgroundImage = 'url("' + video.poster + '")';
}

const visible = new Set();
const loopObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  playback();
});
loops.forEach(video => loopObserver.observe(video));
wave.dataset.covered = 'yes';
function playback() {
  for (const video of loops) {
    if (paused || !visible.has(video) || video.dataset.covered === 'yes' || document.hidden || !video.src) {
      video.pause();
    } else if (video.paused && !video.error) {
      video.play().catch(() => {}); // A browser may require a user gesture.
    }
  }
  all('.playback').forEach(button => {
    button.classList.toggle('paused', paused);
    button.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' background videos');
  });
}

function loadLoop(video) {
  setPoster(video);
  if (!animate) return;
  video.autoplay = false;
  video.src = mediaBase + 'wave-loop.mp4';
  playback();
}

for (const video of loops) {
  const onFailure = () => {
    video.hidden = true; // Its poster is also painted under the video.
    video.closest('section')?.querySelector('.playback')?.setAttribute('hidden', '');
  };
  if (video.error) onFailure();
  video.addEventListener('error', onFailure);
  video.addEventListener('canplay', playback);
}
document.addEventListener('visibilitychange', playback);
all('.playback').forEach(button => button.addEventListener('click', () => {
  paused = !paused;
  playback();
}));
whenNear($('#gift'), () => loadLoop(gift));
function jumpTo(y, done) {
  if (lenis) lenis.scrollTo(y, { duration: 1.1, onComplete: done });
  else {
    window.scrollTo({ top:y, behavior:animate ? 'smooth' : 'instant' });
    done?.();
  }
}

function useStills() {
  root.classList.add('static');
  hero.autoplay = false;
  hero.pause();
  hero.hidden = true;
  $('#story').removeAttribute('id');
  $('.chapters').id = 'story';
  chapters.forEach((article, index) => {
    const img = new Image(1600, 900);
    img.loading = 'lazy';
    img.alt = descriptions[index];
    img.src = stillURL(index);
    article.prepend(img);
  });
}


// Load in passes so that even a partial download covers the entire story.
function setupSequence() {
  const canvas = $('#sequence');
  const ctx = canvas.getContext('2d', {alpha:false});
  const loader = $('.loader');
  const last = 539;
  const frames = new Array(last + 1);
  const base = 'https://pinkigd.github.io/ai_prompt_website/choco-noir/frames/';
  const viewport = $('.product-stage');
  const cuts = [[0]];
  for (const step of [16, 8, 4, 2, 1]) {
    const pass = [];
    for (let i = step; i <= last; i += step) {
      if (step === 16 || i % (2 * step)) pass.push(i);
    }
    cuts.push(pass);
  }

  let targetFrame = 0, currentFrame = 0, drawn = -1;
  let targetProgress = 0, chapterProgress = 0;
  let source, loaded, pass, next, active = 0, retry;
  let pending = false, dirty = true;
  let oldA, oldB;

  // Keep compressed frames and a sparse set of fallback images. Holding
  // all 540 decoded desktop images could take almost 3 GB in one tab.
  const ready = new Map(), decoding = new Set();
  let warmed = -1, direction = 0;
  let ahead;
  function warm(n) {
    const sign = Math.sign(targetFrame - currentFrame) || direction || 1;
    if (n === warmed && sign === direction && !dirty) return;
    warmed = n;
    direction = sign;
    const first = Math.max(0,n - (sign > 0 ? 3 : ahead));
    const end = Math.min(last,n + (sign > 0 ? ahead : 3));
    for (const [i, bitmap] of ready) {
      if (i < first || i > end) {
        bitmap.close();
        ready.delete(i);
      }
    }
    decodeAhead();
  }

  function decodeAhead() {
    if (warmed < 0) return;
    for (let k = direction < 0 ? -1 : 0; k <= ahead && decoding.size < 6; k++) {
      const i = warmed + direction * k;
      const frame = frames[i];
      if (!frame?.file || ready.has(i) || decoding.has(frame)) continue;
      decoding.add(frame);
      decodeFrame(i, frame);
    }
  }

  async function decodeFrame(i, frame) {
    try {
      const bitmap = await createImageBitmap(frame.file);
      const distance = (i - warmed) * direction;
      if (frames[i] !== frame || distance < -3 || distance > ahead) {
        bitmap.close();
        return;
      }
      ready.set(i, bitmap);
    } catch {
      // Fall back to the browser image decoder without another download.
      const local = URL.createObjectURL(frame.file);
      frame.file = null;
      try {
        const img = new Image();
        img.decoding = 'async';
        img.src = local;
        await img.decode();
        frame.image = img;
      } catch {
        // A damaged frame can still be substituted by its neighbours.
      } finally {
        URL.revokeObjectURL(local);
      }
    } finally {
      decoding.delete(frame);
      decodeAhead();
      if (frames[i] === frame && Math.abs(i - currentFrame) < 1) {
        dirty = true;
        wake();
      }
    }
  }

  function drawable(index) {
    for (let d = 0; d <= last; d++) {
      const left = index - d, right = index + d;
      const image = ready.get(left) || ready.get(right) || frames[left]?.image || frames[right]?.image;
      if (image) return image;
    }
  }

  function draw() {
    if (!loaded || (!dirty && Math.abs(currentFrame - drawn) <= .001)) return;
    const n = Math.floor(currentFrame);
    warm(n);
    const a = drawable(n);
    const b = drawable(Math.min(last, n + 1));
    if (a === oldA && b === oldB && drawn >= 0 && (a === b || drawn === currentFrame)) {
      dirty = false;
      return;
    }
    const fraction = currentFrame - n;
    const width = a.naturalWidth || a.width, height = a.naturalHeight || a.height;
    // Contain both layers in the same bounds, including fractional DPR rounding.
    const scale = Math.min(canvas.width / width, canvas.height / height);
    const w = width * scale, h = height * scale;
    const x = (canvas.width - w) / 2, y = (canvas.height - h) / 2;
    ctx.drawImage(a, x, y, w, h);
    if (fraction && b !== a) {
      ctx.globalAlpha = fraction;
      ctx.drawImage(b, x, y, w, h);
      ctx.globalAlpha = 1;
    }
    drawn = currentFrame;
    oldA = a;
    oldB = b;
    dirty = false;
  }

  function tick() {
    pending = false;
    const before = chapterProgress;
    currentFrame += (targetFrame - currentFrame) * .15;
    if (Math.abs(targetFrame - currentFrame) < .001) currentFrame = targetFrame;
    draw();
    chapterProgress += (targetProgress - chapterProgress) * .15;
    if (Math.abs(targetProgress - chapterProgress) < .000002) chapterProgress = targetProgress;
    if (chapterProgress !== before) renderChapter(chapterProgress);
    if (currentFrame !== targetFrame || chapterProgress !== targetProgress) wake();
  }
  function wake() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(tick);
  }

  async function load(index, batch) {
    active++;
    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = index === 0 ? 'high' : 'low';
    const url = base + batch.dir + '/f' + String(index).padStart(4,'0') + '.webp';
    let local, file;
    try {
      if (window.createImageBitmap && index !== 0 && !batch.direct) {
        // Download once per image. Share its bytes with the asynchronous
        // bitmap decoder without a second request for the same URL.
        try {
          const response = await fetch(url,{priority:'low'});
          if (!response.ok) throw new Error();
          file = await response.blob();
          local = URL.createObjectURL(file);
        } catch {
          batch.direct = true;
        }
      }
      img.src = local || url;
      await img.decode();
      if (batch !== source) return;
      const fallback = !file || !loaded || index % 16 === 0;
      frames[index] = {file, image:fallback ? img : null};
      if (!fallback) img.removeAttribute('src');
      loaded++;
      if (Math.abs(index - warmed) <= ahead) decodeAhead();
      if (loaded <= 135) {
        loader.style.transform = 'scaleX(' + loaded / frames.length + ')';
        loader.setAttribute('aria-valuenow',loaded);
        loader.hidden = loaded >= 135;
      }
      // A newly available neighbour can improve a stationary frame.
      if (loaded === 1) {
        dirty = true;
        draw();
        canvas.style.opacity = '1';
      } else if (!frames[Math.floor(currentFrame)] || !frames[Math.ceil(currentFrame)] ||
                 Math.abs(index - currentFrame) <= 1) {
        dirty = true;
        wake();
      }
    } catch {
      if (batch === source && pass < cuts.length) retry.push(index);
    } finally {
      if (local) URL.revokeObjectURL(local);
      active--;
      pump();
    }
  }

  function pump() {
    // Finish a whole resolution pass before starting the next one.
    while (active < 6 && pass <= cuts.length) {
      const queue = cuts[pass] || retry;
      if (next < queue.length) load(queue[next++], source);
      else if (active) break;
      else {
        next = 0;
        pass++;
        if (pass > cuts.length) loader.hidden = true;
      }
    }
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(viewport.clientWidth * dpr), h = Math.round(viewport.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      drawn = -1;
      dirty = true;
      draw();
    }
    const dir = mobile.matches || navigator.connection?.saveData ? 'mobile' : 'desktop';
    if (dir === source?.dir) return;
    source = {dir};
    warmed = -1;
    ahead = dir === 'mobile' ? 8 : 16;
    for (const bitmap of ready.values()) bitmap.close();
    ready.clear();
    frames.fill(undefined);
    oldA = oldB = null;
    loaded = pass = next = 0;
    retry = [];
    loader.hidden = false;
    loader.style.transform = 'scaleX(0)';
    loader.setAttribute('aria-valuenow',0);
    pump();
  }
  resize();
  addEventListener('resize',resize);
  navigator.connection?.addEventListener('change',resize);
  new ResizeObserver(resize).observe(viewport);
  return (progress, flood = 0) => {
    targetProgress = clamp(progress);
    // The baked-in exit crops the wrapper from above. Save this part of
    // the sequence for the rising wave, after the complete bar recedes.
    const hold = 464;
    targetFrame = Math.min(targetProgress * last, hold) + clamp(flood / .6) * (last - hold);
    wake();
  };
}

let audio, enabled = false;
function setupSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  const toggle = $('.sound');
  toggle.hidden = false;
  toggle.onclick = async () => {
    try {
      audio ??= new Audio();
      if (!enabled) await audio.resume();
      enabled = !enabled;
    } catch { enabled = false; }
    toggle.setAttribute('aria-pressed', enabled);
    toggle.setAttribute('aria-label', enabled ? 'Sound on' : 'Sound off');
    toggle.querySelector('span').textContent = toggle.getAttribute('aria-label');
  };
}

function playSnap() {
  if (!enabled || audio?.state !== 'running') return;
  const samples = audio.createBuffer(1, Math.round(audio.sampleRate * .04), audio.sampleRate);
  const data = samples.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const sound = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const volume = audio.createGain();
  sound.buffer = samples;
  filter.type = 'bandpass';
  filter.frequency.value = 2450;
  filter.Q.value = .7;
  const now = audio.currentTime;
  volume.gain.setValueAtTime(.36,now);
  volume.gain.exponentialRampToValueAtTime(.0001, now + .04);
  sound.connect(filter).connect(volume).connect(audio.destination);
  sound.start(now);
}

const rail = $('.rail');
const flash = $('.flash');
const film = $('.film');
const productStage = $('.product-stage');
const motion = $('.product-motion');
const glow = $('.stage-glow');
let effects;
const storyFilm = $('.story-film');
const letterOffsets = [];
let previous = 0;
let lastSnap = -Infinity;

function splitText(el, letters = false) {
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  el.replaceChildren();
  const parts = [];
  for (const token of text.split(/(\s+)/)) {
    if (!token.trim()) {
      el.append(token);
      continue;
    }
    const mask = document.createElement('span');
    mask.className = letters ? 'letters' : 'word';
    mask.setAttribute('aria-hidden','true');
    for (const unit of (letters ? [...token] : [token])) {
      const part = document.createElement('span');
      part.textContent = unit;
      if (letters) part.dataset.char = unit;
      mask.append(part);
      parts.push(part);
    }
    el.append(mask);
  }
  return parts;
}

function animateIn(elements, from, stagger, duration) {
  gsap.fromTo(elements, from, {
    opacity:1, x:0, yPercent:0, duration, stagger, ease:'power3.out', overwrite:true,
    onStart() { elements.forEach(el => el.style.willChange = 'transform'); },
    onComplete() { elements.forEach(el => el.style.willChange = ''); }
  });
}

const words = [];
function prepareChapters(marker) {
  chapters.forEach((article, i) => {
    const number = document.createElement('span');
    number.className = 'chapter-number';
    number.setAttribute('aria-hidden','true');
    number.textContent = '0' + (i + 1);
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', article.firstChild.textContent);
    dot.addEventListener('click', () => jumpTo(marker.offsetTop + (starts[i] + .045) * marker.offsetHeight));
    rail.append(dot);
    article.prepend(number);
    words[i] = Array.from(article.querySelectorAll('h2,p')).flatMap(el => {
      if (i === 6 && el.tagName === 'H2') {
        letterOffsets.push(...splitText(el, true));
        return [];
      }
      return splitText(el);
    });
  });
}

function renderChapter(p) {
  const i = starts.findLastIndex(at => at <= p);
  const article = chapters[i];
  if (chapter !== i) {
    if (chapter >= 0) {
      const last = chapters[chapter];
      last.classList.remove('active');
      rail.children[chapter].removeAttribute('aria-current');
      gsap.killTweensOf(words[chapter]);
      words[chapter].forEach(el => el.style.willChange = '');
    }
    chapter = i;
    article.classList.add('active');
    rail.children[i].setAttribute('aria-current','step');
    if (i !== 6) animateIn(words[i], {opacity:0,yPercent:110}, .026, .55);
    animateIn([article.firstChild], {opacity:0,x:-75}, 0, .9);
  }
  const end = starts[i + 1];
  const opacity = end ? clamp((end - p) / .012) : 1;
  if (article.style.opacity !== String(opacity)) article.style.opacity = opacity;
  const noir = clamp((p - .85) / .135);
  if (i === 6 || previous >= .85) {
    motion.style.scale = 1 - .15 * noir;
    glow.style.opacity = 1 - .95 * noir;
    effects.dim(noir);
  }
  if (i === 4 && previous < .57) effects.melt();
  if (i === 6) {
    const title = article.querySelector('h2');
    title.style.transform = 'scale(' + (.9 + .1 * noir) + ')';
    // Move each glyph inward without reflowing the line.
    letterOffsets.forEach((el, j) => {
      el.style.transform = 'translateX(' + (j - 6) * .065 * (1 - noir) + 'em)';
    });
  }
  const snap = clamp(1 - Math.abs(p - .48) / .009);
  if ((previous < .48) !== (p < .48) && performance.now() - lastSnap > 400) {
    lastSnap = performance.now();
    effects.snap();
    playSnap();
  }
  if (snap || Math.abs(previous - .48) < .009) {
    flash.style.opacity = snap * .35;
    const shift = 2 * snap * Math.sin((p - .48) * 1380);
    film.style.transform = snap ? 'translate(' + shift + 'px,' + -shift * .55 + 'px)' : '';
  }
  previous = p;
}

function coverLoop(video, covered) {
  const state = covered ? 'yes' : 'no';
  if (video.dataset.covered === state) return;
  video.dataset.covered = state;
  playback();
}

function setupCinema() {
  const marker = $('#story');
  const outro = $('.transition');
  const stage = $('.stage');
  const art = $('.hero-art');
  const heroSection = $('.hero');
  const dust = $('.dust');
  prepareChapters(marker);
  film.style.backgroundImage = 'url("' + stillURL(0) + '")';
  const target = setupSequence();
  whenNear(outro, () => loadLoop(wave), '100% 0px');

  // Both sources share a single mask, tilt and footprint. Crossfade by
  // bringing the opaque canvas over the video without darkening the center.
  gsap.timeline({scrollTrigger:{
    trigger:marker, start:'top bottom', end:'top top', scrub:true, invalidateOnRefresh:true,
    onUpdate:self => setIntro(self.progress), onRefresh:self => setIntro(self.progress)
  }, defaults:{ease:'none'}})
    .to('.hero-copy-inner,.hero .playback,.indicator',{opacity:0,yPercent:-22,duration:.5},0)
    .to(film,{opacity:1,duration:.52},.28)
    .to(storyFilm,{opacity:1,duration:.35},.65)
    .from('.chapters,.rail',{opacity:0,y:26,duration:.35},.65);

  function setIntro(p) {
    heroSection.inert = p > .5;
    storyFilm.inert = p < .7;
    art.style.visibility = p >= .8 ? 'hidden' : '';
    storyFilm.style.visibility = p > .64 ? 'visible' : '';
    coverLoop(hero, p >= .8);
    if (p > .64 && chapter === -1) renderChapter(0);
  }

  const tide = $('#tide');
  const bg = $('.flood-bg');
  const waveLayer = $('.wave');
  const title = $('.flood-copy');
  let progress = 0;
  function scrub(self) {
    progress = self.progress;
    target(progress);
    const edge = clamp((self.progress - .975) / .025);
    waveLayer.style.opacity = edge;
    coverLoop(wave, edge === 0);
  }
  ScrollTrigger.create({trigger:marker,start:'top top',end:'bottom top',
    onUpdate:scrub,onRefresh:scrub});

  let rise = 0;
  function drawWave(time) {
    const phase = time * .68;
    const amplitude = (1 - rise) * .062;
    let d = '';
    for (let n = 0; n <= 64; n++) {
      const x = n / 64;
      const y = .85 * (1 - rise) + amplitude * (
        Math.sin(6.283 * x - phase - rise * 3) +
        .48 * Math.sin(12.566 * x - phase * 1.3 + rise * 3)
      );
      d += (n ? 'L' : 'M') + x + ' ' + y.toFixed(4);
    }
    tide.setAttribute('d', d + 'V1H0Z');
  }
  function flood(self) {
    const p = self.progress;
    rise = clamp(p / .8);
    const moving = p > 0 && p < .8;
    if (moving && !ticking) gsap.ticker.add(drawWave);
    if (!moving && ticking) gsap.ticker.remove(drawWave);
    ticking = moving;
    if (!moving) drawWave(0);
    rail.inert = p > .15;
    bg.style.opacity = rise;
    if (p > 0 || progress === 1) target(1,p);
    effects.cover(p >= .33);
    dust.style.opacity = 1 - clamp(p * 3);
    const show = clamp((p - .58) / .24);
    title.style.opacity = show;
    title.style.transform = 'translateY(' + 60 * (1 - show) + 'px)';
  }
  let ticking = false;
  ScrollTrigger.create({trigger:outro,start:'top top',end:() => '+=' + (outro.offsetHeight - stage.offsetHeight),
    onUpdate:flood,onRefresh:flood});
  // Hand off to the real craft heading as the marquee scrolls in.
  gsap.to('.flood-copy > *',{opacity:0, ease:'none',scrollTrigger:{
    trigger:'.marquee',start:'top bottom',end:'top 68%',scrub:true
  }});
}

function heroReveal() {
  const line = $('#headline');
  line.setAttribute('aria-label',line.textContent);
  const letters = all('h1 .mask > *').flatMap(el => splitText(el,true));
  productStage.animate([{scale:.92,opacity:0},{scale:1,opacity:1}],
    {duration:1400,easing:'cubic-bezier(.21,.64,.24,1)'});
  gsap.from('.hero-copy .label',{opacity:0,y:14,duration:.65});
  animateIn(letters,{opacity:0,yPercent:105},.036,.8);
  gsap.from('.lede,.actions',{opacity:0,y:25,stagger:.12,delay:.85,duration:.8});
  all('h1 em .letters > span').forEach((letter,i) => {
    letter.style.setProperty('--delay',2 + i * .054 + 's');
  });
}

function setupStageEffects() {
  // The effects canvas spans the sticky viewport, outside the product mask.
  const canvas = $('.dust'), ctx = canvas.getContext('2d');
  const light = $('.specular');
  const desktop = matchMedia('(min-width:1025px) and (hover:hover) and (pointer:fine)');
  const motes = Array.from({length:72},() => ({
    angle:Math.random()*Math.PI*2, age:Math.random(), size:.55 + Math.random()*1.15,
    pace:.045 + Math.random()*.055
  }));
  let chips = [], drops = [];
  let w,h,cx,cy,rx,ry,boost = 0, fade = 1;
  let inView = false, covered = false, running = false;
  let x = 0, y = 0, shine = 0, tx = 0, ty = 0, intensity = 0;

  function resize() {
    const box = productStage.getBoundingClientRect();
    const bounds = canvas.getBoundingClientRect();
    cx = box.left + box.width / 2 - bounds.left;
    cy = box.top + box.height / 2 - bounds.top;
    rx = productStage.offsetWidth / 2;
    ry = productStage.offsetHeight / 2;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const ratio = mobile.matches ? Math.min(devicePixelRatio,2) : Math.min(.8,1120 / w);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    if (!desktop.matches) resetTilt();
    sync();
  }

  function resetTilt() { tx = ty = intensity = 0; }
  document.addEventListener('pointermove',event => {
    if (!running || !desktop.matches || event.pointerType !== 'mouse') return;
    tx = clamp(event.clientX / w) * 2 - 1;
    ty = clamp(event.clientY / h) * 2 - 1;
    intensity = 1;
    light.style.transform = 'translate3d(' + (event.clientX-cx) + 'px,' + (event.clientY-cy) + 'px,0)';
  },{passive:true});
  root.addEventListener('pointerleave',resetTilt);
  window.addEventListener('blur',resetTilt);

  function tilt(dt) {
    if (x === tx && y === ty && shine === intensity) return;
    const lerp = (a,b) => Math.abs(a-b) < .0005 ? b : a + (b-a) * (1-Math.exp(-dt/130));
    x = lerp(x,tx);
    y = lerp(y,ty);
    shine = lerp(shine,intensity);
    motion.style.transform = 'rotateX(' + (-4*y) + 'deg) rotateY(' + (6*x) + 'deg)';
    light.style.opacity = shine;
  }

  function dust(dt) {
    boost += (Math.min(5,Math.abs(speed()) / 550) - boost) * .09;
    ctx.fillStyle = '#e8c877';
    for (const pt of motes) {
      pt.age += dt * pt.pace * (1 + boost);
      if (pt.age >= 1) {
        pt.age = 0;
        pt.angle = Math.random()*Math.PI*2;
      }
      const r = .83 + pt.age * .98;
      const a = pt.angle + pt.age * .14;
      ctx.globalAlpha = fade * .54 * Math.sin(pt.age * Math.PI);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a)*rx*r, cy + Math.sin(a)*ry*r - pt.age*22, pt.size,0,Math.PI*2);
      ctx.fill();
    }
  }

  function snap() {
    if (!inView || covered || document.hidden) return;
    drops = [];
    chips = Array.from({length:26},(_,i) => {
      const a = (i + Math.random()) * Math.PI * 2 / 26;
      const reach = 1.1 + Math.random() * .8;
      return {age:0, duration:.68 + Math.random()*.46, angle:a, spin:Math.random()*13-6.5,
        dx:Math.cos(a)*rx*reach, dy:Math.sin(a)*ry*reach - ry*.5,
        size:Math.max(4,rx/50) * (.65+Math.random()), color:i%2 ? '#502a18' : '#341b10'};
    });
    sync();
  }
  function melt() {
    chips = [];
    if (!inView || covered || document.hidden) return;
    drops = [-.47,-.16,.21,.51,.67].map((offset,i) => ({
      offset, age:-i*.18, duration:.9 + Math.random()*.7,
      radius:Math.max(3,rx/65) * (.65+Math.random()*.7)
    }));
    sync();
  }
  function paint(_,delta) {
    const dt = Math.min(delta,50);
    tilt(dt);
    ctx.clearRect(0,0,w,h);
    if (!mobile.matches) dust(dt/1000);
    if (chips.length) chips = chips.filter(pt => {
      pt.age += dt/1000;
      const t = pt.age / pt.duration;
      if (t >= 1) return false;
      const travel = 1 - (1-t)**3;
      ctx.save();
      ctx.translate(cx + pt.dx*travel, cy + pt.dy*travel + ry*.86*t*t);
      ctx.rotate(pt.angle+pt.spin*t);
      ctx.globalAlpha = 1 - t*t;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(-pt.size,-pt.size*.4);
      ctx.lineTo(pt.size,0);
      ctx.lineTo(-pt.size*.55,pt.size*.86);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#995334';
      ctx.lineWidth = .65;
      ctx.stroke();
      ctx.restore();
      return true;
    });
    if (drops.length) drops = drops.filter(pt => {
      pt.age += dt/1000;
      if (pt.age < 0) return true;
      const t = pt.age / pt.duration;
      if (t >= 1) return false;
      const r = pt.radius;
      ctx.save();
      ctx.translate(cx+rx*pt.offset,cy+ry*.95+t*t*ry*.82);
      ctx.globalAlpha = clamp(t*8) * (1-t*t);
      ctx.scale(1,1.6+Math.sin(t*Math.PI)*1.35);
      const gloss = ctx.createRadialGradient(-r*.36,-r*.45,0,0,0,r);
      gloss.addColorStop(0,'#e5a477');
      gloss.addColorStop(.22,'#733a21');
      gloss.addColorStop(.7,'#412011');
      gloss.addColorStop(1,'#210e08');
      ctx.fillStyle = gloss;
      ctx.beginPath();
      ctx.arc(0,0,r,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
      return true;
    });
    ctx.globalAlpha = 1;
    if (mobile.matches && !chips.length && !drops.length) sync();
  }
  function sync() {
    const visible = inView && !covered && !document.hidden;
    if (!visible) {
      chips = [];
      drops = [];
      resetTilt();
    }
    const run = visible && (!mobile.matches || chips.length > 0 || drops.length > 0);
    if (run === running) return;
    running = run;
    if (run) gsap.ticker.add(paint);
    else {
      gsap.ticker.remove(paint);
      ctx.clearRect(0,0,w,h);
    }
  }
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(productStage);
  new ResizeObserver(resize).observe(productStage);
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);
  resize();
  return {snap, melt,
    dim:n => {
      fade = 1-n;
      if (n > 0) { chips = []; drops = []; }
    },
    cover:value => { covered = value; sync(); }
  };
}

function setupMarquee() {
  const ribbon = $('.ribbon');
  const chunk = ribbon.firstElementChild;
  for (let i = 0; i < 3; i++) ribbon.append(chunk.cloneNode(true));
  let position = 0, direction = 1, rate = 0, width = chunk.offsetWidth;
  new ResizeObserver(() => { width = chunk.offsetWidth; }).observe(chunk);
  function move(_,dt) {
    const v = speed();
    if (Math.abs(v) > 12) direction = Math.sign(v);
    rate += (direction * (42 + Math.min(Math.abs(v) * .23,700)) - rate) * .16;
    position = (position + rate * Math.min(dt,60) / 1000 + width) % width;
    ribbon.style.transform = 'translate3d(' + -position + 'px,0,0)';
  }
  new IntersectionObserver(([entry]) => {
    animated(ribbon,entry.isIntersecting);
    if (entry.isIntersecting) gsap.ticker.add(move);
    else gsap.ticker.remove(move);
  }).observe($('.marquee'));
}

function animated(el, moving) {
  el.style.willChange = moving ? 'transform' : '';
}

function setupCraft() {
  const craft = $('#origin');
  const viewport = $('.craft-window');
  const strip = $('.facts');
  const buttons = all('.craft-nav button');
  const images = all('.craft-bg');
  const counters = all('.counter');
  const values = counters.map(el => Number(el.textContent));
  const counted = new Set();
  let current = -1;
  function activate(i) {
    if (current === i) return;
    current = i;
    buttons.forEach((btn,j) => {
      if (i === j) btn.setAttribute('aria-current','step');
      else btn.removeAttribute('aria-current');
    });
    if (counted.has(i)) return;
    counted.add(i);
    const count = {n:0};
    gsap.to(count,{n:values[i],duration:1.1,ease:'power2.out',
      onUpdate:() => { counters[i].textContent = Math.round(count.n); }});
  }
  const rest = gsap.delayedCall(.18,() => {
    animated(strip,false);
    images.forEach(img => animated(img,false));
  }).pause();
  function display(self) {
    if (self.isActive) {
      if (!strip.style.willChange) {
        animated(strip,true);
        images.forEach(img => animated(img,true));
      }
      rest.restart(true);
    }
    const offset = clamp((self.progress - .08) / .84) * 2;
    strip.style.transform = 'translate3d(' + -100 * offset + '%,0,0)';
    images.forEach((img,j) => {
      img.style.transform = 'translate3d(' + (offset - j) * 7 + '%,0,0)';
    });
    if (self.progress > 0 || self.isActive) activate(Math.round(offset));
  }
  ScrollTrigger.create({trigger:craft,start:'top 42%',once:true,onEnter:() => {
    if (current < 0) activate(0);
  }});
  const pin = ScrollTrigger.create({trigger:craft,start:'top top',end:'bottom bottom',
    onUpdate:display,onRefresh:display
  });
  function go(i) {
    jumpTo(pin.start + (pin.end - pin.start) * [.04,.5,.96][i]);
  }
  buttons.forEach((btn,i) => btn.onclick = () => go(i));
  let drag;
  viewport.onpointerdown = e => {
    if (e.target.closest('button') || e.button !== 0) return;
    drag = {x:e.clientX,y:e.clientY,scroll:scrollY,origin:Math.max(0,current)};
    viewport.setPointerCapture(e.pointerId);
  };
  viewport.onpointermove = e => {
    if (!drag) return;
    const dx = drag.x - e.clientX;
    if (!drag.active && (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - drag.y))) return;
    drag.active = true;
    const y = drag.scroll + dx / innerWidth * .42 * (pin.end - pin.start);
    const to = Math.max(pin.start,Math.min(pin.end,y));
    if (lenis) lenis.scrollTo(to,{immediate:true});
    else window.scrollTo(0,to);
  };
  viewport.onpointerup = e => {
    if (drag?.active) {
      const dx = drag.x - e.clientX;
      go(Math.round(clamp((drag.origin + (Math.abs(dx) > 40 ? Math.sign(dx) : 0)) / 2) * 2));
    }
    drag = null;
  };
  viewport.onpointercancel = () => { drag = null; };
}

function setupCollection() {
  const section = $('#collection');
  const tabs = all('.tabs button');
  const card = $('#tasting-card');
  const photo = $('.photo');
  const art = photo.querySelector('img');
  let selected = -1, requested = null;
  // Each layer uses the same cached photograph. Silhouettes follow the foil edges.
  const bars = tabs.map((tab,i) => {
    const layer = art.cloneNode(false);
    layer.alt = '';
    layer.className = 'bar bar-' + i;
    photo.append(layer);
    return layer;
  });
  function select(i) {
    if (selected === i) return;
    selected = i;
    section.dataset.selected = i;
    const item = products[i];
    tabs.forEach((tab,j) => {
      tab.tabIndex = i === j ? 0 : -1;
      tab.setAttribute('aria-selected',i === j);
      bars[j].classList.toggle('chosen',i === j);
    });
    card.setAttribute('aria-labelledby',tabs[i].id);
    card.querySelector('h3').textContent = item.name;
    card.querySelector('p').textContent = item.description;
    card.querySelector('strong').textContent = '₹' + item.price;
    card.querySelector('button').dataset.add = i;
    if (animate) animateIn(Array.from(card.children),{opacity:0,yPercent:22},.05,.46);
  }
  function follow(self) {
    const index = Math.min(2, Math.floor(self.progress * 3));
    if (requested === null || index === requested) select(index);
  }
  select(0);
  const pin = animate && ScrollTrigger.create({trigger:'.collection-track',start:'top top',end:'bottom bottom',
    onRefresh:follow,onUpdate:follow});
  function choose(i) {
    select(i);
    if (!pin) return;
    requested = i;
    const pos = pin.start + (pin.end - pin.start) * (i + .5) / 3;
    const finish = () => { requested = null; };
    if (lenis) lenis.scrollTo(pos,{duration:.58,onComplete:finish});
    else { window.scrollTo(0,pos); finish(); }
  }
  for (const type of ['wheel','touchstart','keydown']) {
    addEventListener(type,() => { requested = null; },{passive:true});
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => choose(i);
    tab.onkeydown = event => {
      const to = {ArrowDown:(i+1)%3,ArrowRight:(i+1)%3,ArrowUp:(i+2)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[event.key];
      if (to === undefined) return;
      event.preventDefault();
      tabs[to].focus({preventScroll:true});
      choose(to);
    };
  });
  photo.onclick = event => {
    const rect = photo.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    choose(x < .395 ? 0 : x < .665 ? 1 : 2);
  };
}

function setupGift() {
  const layer = $('.gift-art');
  const rest = gsap.delayedCall(.18,() => animated(layer,false)).pause();
  gsap.fromTo(layer,{scale:1.1},{scale:1,ease:'none',scrollTrigger:{
    trigger:'#gift',start:'top bottom',end:'top top',scrub:true,
    onUpdate:() => { animated(layer,true); rest.restart(true); }
  }});
  gsap.timeline({scrollTrigger:{trigger:'.gift-mask',start:'top 89%',once:true},
    defaults:{duration:1.15,ease:'power3.out'}})
    .from('.gift-mask',{xPercent:-101},0)
    .from('#gift-title',{xPercent:101},0);
}

function setupPointer() {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const cursor = $('.cursor');
  const label = $('.cursor span');
  const dot = $('.cursor i');
  const ring = $('.cursor b');
  const copy = $('.hero-copy-inner');
  const quick = (el,prop,duration) => gsap.quickTo(el,prop,{duration,ease:'power3.out'});
  const ringX = quick(ring,'x',.29), ringY = quick(ring,'y',.29);
  const textX = quick(copy,'x',.65), textY = quick(copy,'y',.65);
  let x, y;
  function context(el) {
    if (!el) return;
    const action = el.closest('button,a');
    const name = el.closest('.magnetic') ? 'Order' : action ? '' :
      el.closest('.hero') ? 'Scroll' : el.closest('.craft-window') ? 'Drag' : '';
    if (name !== label.textContent) label.textContent = name;
    cursor.classList.toggle('over',!!action);
    cursor.classList.toggle('named',!!name);
    cursor.classList.toggle('order',name === 'Order');
  }
  document.addEventListener('pointermove', e => {
    if (mobile.matches || e.pointerType !== 'mouse' || e.target.closest('input,dialog')) {
      root.classList.remove('pointing');
      return;
    }
    x = e.clientX;
    y = e.clientY;
    if (!root.classList.contains('pointing')) gsap.set(ring,{x,y});
    root.classList.add('pointing');
    dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    ringX(x);
    ringY(y);
    context(e.target);
    if (scrollY < innerHeight && innerWidth > 1024) {
      const dx = 1 - x * 2 / innerWidth, dy = 1 - y * 2 / innerHeight;
      const radius = 10 / Math.max(1,Math.hypot(dx,dy));
      textX(dx * radius);
      textY(dy * radius);
    }
  });
  document.addEventListener('pointerover',e => context(e.target));
  root.addEventListener('pointerleave',() => root.classList.remove('pointing'));
  const button = $('.magnetic');
  button.onpointermove = event => {
    const rect = button.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const factor = Math.min(.24,8 / (Math.hypot(dx,dy) || 1));
    gsap.to(button,{x:dx*factor,y:dy*factor,duration:.3,overwrite:true});
  };
  button.onpointerleave = () => gsap.to(button,{x:0,y:0,duration:.5,ease:'power3.out',overwrite:true});
}
const menu = $('#menu');
const toggle = $('.menu-toggle');
const cart = $('#cart');
function openDialog(dialog) {
  lenis?.stop();
  dialog.showModal();
}
function closeDialog(dialog) {
  dialog.close();
  lenis?.start();
}
toggle.onclick = () => {
  toggle.setAttribute('aria-expanded','true');
  openDialog(menu);
};
for (const dialog of [menu, cart]) {
  dialog.querySelector('.close').onclick = () => closeDialog(dialog);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) closeDialog(dialog);
  });
  dialog.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded','false');
    lenis?.start();
  });
}
all('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const destination = $(link.hash);
  if (!destination) return;
  event.preventDefault();
  if (menu.open) closeDialog(menu);
  const y = destination.getBoundingClientRect().top + scrollY - (destination.matches('.static .chapters') ? 76 : 0);
  const focus = destination === $('#story') && animate ? $('.story-film') : destination;
  jumpTo(y, () => {
    focus.tabIndex = -1;
    focus.focus({ preventScroll:true });
  });
}));
const header = $('.nav');
function navBackground() {
  header.classList.toggle('scrolled', scrollY > 80);
}
addEventListener('scroll', navBackground, {passive:true});
navBackground();

const products = all('.products li').map(row => ({
  name: row.querySelector('h3').textContent,
  cacao: row.querySelector('span').textContent,
  description: row.querySelector('p').textContent,
  price: Number(row.querySelector('strong').textContent.slice(1))
}));
// Local concept bag. The box price is the sum of the three bars.
products.push({name:'Noir gift box', price:products.reduce((sum, p) => sum + p.price, 0)});
const quantities = products.map(() => 0);
const badge = $('.bag-count');
function renderBag() {
  const count = quantities.reduce((sum,n) => sum + n, 0);
  badge.hidden = !count;
  badge.textContent = count;
  badge.setAttribute('aria-label', 'Open bag, ' + count + ' items');
  const items = $('.items');
  items.replaceChildren();
  let total = 0;
  quantities.forEach((n, i) => {
    if (!n) return;
    const { name,price } = products[i];
    total += price * n;
    const row = document.createElement('div');
    row.innerHTML = '<span>' + name + ' · ₹' + price * n + '</span><button aria-label="Decrease ' +
      name + '">−</button>' + n + '<button aria-label="Increase ' + name + '">+</button>';
    items.append(row);
    row.querySelectorAll('button').forEach((button, direction) => {
      button.onclick = () => {
        quantities[i] += direction ? 1 : -1;
        renderBag();
        (items.querySelector('[aria-label="' + button.getAttribute('aria-label') + '"]') ||
          items.querySelector('button') || $('.close-cart')).focus();
      };
    });
  });
  $('.total').textContent = count ? 'Subtotal · ₹' + total.toLocaleString('en-IN') : 'Your bag is empty.';
}
all('[data-add]').forEach(button => {
  button.onclick = () => {
    quantities[button.dataset.add]++;
    renderBag();
    openDialog(cart);
  };
});
badge.onclick = () => openDialog(cart);
$('.close-cart').onclick = () => closeDialog(cart);
$('#newsletter').onsubmit = event => {
  event.preventDefault();
  $('#newsletter small').textContent = 'Demo only. Your email was not saved.';
  event.target.reset();
};


const pageBar = $('.page-progress');
let lastY = scrollY;
let scrollRange = 1;
function updateProgress() {
  const time = performance.now();
  velocity = (scrollY - lastY) * 1000 / Math.max(time - velocityTime,8);
  velocityTime = time;
  lastY = scrollY;
  pageBar.style.transform = 'scaleX(' + clamp(scrollY / scrollRange) + ')';
}
new ResizeObserver(() => {
  scrollRange = Math.max(1,root.scrollHeight - innerHeight);
  updateProgress();
}).observe(document.body);
addEventListener('scroll',updateProgress,{passive:true});

if (animate) {
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    lenis = new Lenis({lerp:.085,wheelMultiplier:.9,touchMultiplier:1.4,smoothWheel:true,autoRaf:false});
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  setupSound();
  effects = setupStageEffects();
  setupCinema();
  heroReveal();
  setupMarquee();
  setupCraft();
  setupGift();
  setupPointer();
  document.fonts.ready.then(() => ScrollTrigger.refresh());
} else {
  useStills();
}
setupCollection();
