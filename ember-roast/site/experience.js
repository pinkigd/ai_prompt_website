'use strict';

// Origin map and matching coffee preview.
const pins = $$('.pin'), places = $$('.places button'), routes = $$('.globe path');
const selection = $('.selection');
let region = 0;
function chooseRegion(i, animate=true) {
  region = lastViewed = i;
  routes.forEach((line,n) => {
    line.classList.toggle('selected',i===n);
    for (const link of [pins[n],places[n]]) link.setAttribute('aria-pressed',String(n===i));
  });
  selection.className = 'selection ' + cards[i].classList[1];
  selection.querySelector('strong').textContent = cards[i].querySelector('em').textContent;
  selection.querySelector('.notes').textContent = cards[i].querySelector('.profile p').textContent;
  if (!animate || !allowMotion()) return;
  routes[i].animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:820,easing:'ease-out'});
  selection.animate([{opacity:.4,transform:'translateX(-9px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'});
}
places.forEach((button,i) => {
  pins[i].onclick = button.onclick = () => chooseRegion(i);
  button.onkeydown = e => {
    if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
    const next = (i + (e.key === 'ArrowLeft' ? 2 : 1)) % 3;
    places[next].focus();
    chooseRegion(next);
    e.preventDefault();
  };
});
selection.onclick = () => profile(region);
chooseRegion(0,false);

function sourcePack(i) {
  if (region===i && (document.activeElement===selection || (product.open && returnFocus===selection))) {
    return selection.querySelector('.pack');
  }
  return cards[i].querySelector('.portrait');
}
function closeProfile() {
  if (!product.open || product.classList.contains('departing')) return;
  const image = $('.product-art');
  const end = sourcePack(selected).getBoundingClientRect();
  const start = image.getBoundingClientRect();
  if (!allowMotion() || end.bottom < header.offsetHeight || end.top > innerHeight || product.scrollTop) {
    product.close();
    return;
  }
  image.getAnimations().forEach(a => a.cancel());
  product.classList.add('departing');
  const move = image.animate([{transform:'none'},
    {transform:'translate('+(end.left-start.left)+'px,'+(end.top-start.top)+'px) scale('+end.width/start.width+')'}
  ],{duration:320,easing:'cubic-bezier(.44,0,.18,1)'});
  move.onfinish = move.oncancel = () => {
    product.classList.remove('departing');
    product.close();
  };
}
function flyToBag(id,format,from) {
  if (!allowMotion() || from.bottom < 0 || from.top > innerHeight) return;
  const row = cart.findIndex(item => item.id===id && item.grind===format);
  const target = items.children[row]?.querySelector('.pack');
  if (!target) return;
  drawer.classList.add('receiving');
  const to = target.getBoundingClientRect();
  if (to.bottom > innerHeight) return;
  const copy = target.cloneNode(true);
  copy.classList.add('fly-pack',cards[id].classList[1]);
  copy.setAttribute('aria-hidden','true');
  Object.assign(copy.style,{width:from.width+'px',height:from.height+'px',left:from.left+'px',top:from.top+'px'});
  drawer.append(copy);
  const dx=to.left-from.left,dy=to.top-from.top;
  const travel = copy.animate([
    {transform:'none'},
    {transform:'translate(' + dx*.55 + 'px,' + (dy*.55-36) + 'px) scale(.54) rotate(-5deg)',offset:.46},
    {transform:'translate(' + dx + 'px,' + dy + 'px) scale(' + to.width/from.width + ')'}
  ],{duration:490,easing:'cubic-bezier(.28,.6,.23,1)'});
  target.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:490});
  travel.onfinish = travel.oncancel = () => copy.remove();
}
drawer.addEventListener('close',()=>drawer.classList.remove('receiving'));

function rollValue(el,previous) {
  if (!allowMotion()) return;
  const old = document.createElement('span');
  old.className = 'old-value';
  old.dataset.value = previous;
  old.setAttribute('aria-hidden','true');
  el.append(old);
  const turn = el.animate([{transform:'translateY(100%)'},{transform:'none'}],
    {duration:340,easing:'cubic-bezier(.16,1,.3,1)'});
  turn.oncancel = turn.onfinish = () => old.remove();
}
function illustrateGrind() {
  if (!allowMotion()) return;
  $$('.grind-guide circle').forEach((grain,index) => {
    grain.animate([{transform:'translateY(-5px)',opacity:0},{transform:'none',opacity:1}],
      {duration:250,delay:Math.floor(index/3)*14,fill:'backwards',easing:'ease-out'});
  });
}
const finished = new Set(), advance = $$('.advance'), segments = $$('.brew-progress i');
function markBrew(i,done=true) {
  if (done) finished.add(i);
  else finished.delete(i);
  steps[i].parentElement.classList.toggle('done',done);
  segments[i].classList.toggle('filled',done);
  if (done && allowMotion()) segments[i].animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:380});
  $('.brew-progress span').textContent = finished.size + ' of 4 complete';
  $('.brew-again').hidden = !finished.has(3);
  advance[3].hidden = finished.has(3);
}
advance.forEach((button,i) => button.onclick = () => {
  if (i===1 && ticker) timerToggle.click();
  markBrew(i);
  if (i<3) {
    showStep(i+1);
    steps[i+1].focus({preventScroll:true});
  } else $('.restart').focus({preventScroll:true});
});
$('.restart').onclick = () => {
  $('.reset').click();
  steps.forEach((_,i) => markBrew(i,false));
  if (steps[0].nextElementSibling.hidden) showStep(0);
  steps[0].focus({preventScroll:true});
};
$('.brew-shop').onclick = () => {
  profile(lastViewed ?? region);
  grind.value = 'Pour-over';
};

// Keep the authored line breaks and original heading text.
for (const title of $$('#roastery-title, #subscribe-title')) {
  title.innerHTML=title.innerHTML.split('<br>').map(word=>'<span class="reveal-line"><span>'+word.trim()+'</span></span>').join(' ');
}
for (const word of $$('.foot-mark > *')) {
  word.innerHTML = [...word.textContent].map(c=>'<i>'+c+'</i>').join('');
}
let choreography;
function stageMotion() {
  choreography?.revert();
  if (!allowMotion() || !enhanced) return;
  choreography=gsap.context(()=>{
    gsap.from('.globe path',{strokeDashoffset:1,stagger:.12,ease:'power1.inOut',duration:1.15,
      scrollTrigger:{trigger:'.chart',start:'top 82%',once:true}});
    for (const section of $$('#origins,#journey,#roastery,#brew,#subscribe')) {
      const rows = section.querySelectorAll('.reveal-line > span');
      const title = section.querySelector('h2');
      const intro = gsap.timeline({scrollTrigger:{trigger:title,start:'top 91%',once:true}});
      if (rows.length) intro.from(rows,{yPercent:107,stagger:.09,ease:'power4.out',duration:.86});
      else intro.from(title.querySelector('em'),{opacity:.15,clipPath:'inset(0 100% 0 0)',duration:.84,ease:'power3.out'});
      const copy = section.querySelectorAll('.collection-head p,.roaster-copy p,.subscribe-copy p');
      if (copy.length) intro.from(copy,{opacity:.15,duration:.55,stagger:.06},.21);
    }
    const glow = gsap.timeline({scrollTrigger:{trigger:'#brew',start:'top bottom',end:'top 15%',scrub:true}});
    glow.to('#roastery',{'--dawn':.45,duration:.38},0).to('#roastery',{'--dawn':0,duration:.56},.38)
        .fromTo('#brew',{'--wash':.88},{'--wash':0,duration:.88},0);
    gsap.from('footer', {clipPath:'inset(0 0 75% 0)',ease:'none',
      scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});
    gsap.from('.foot-mark i',{yPercent:114,rotation:4,stagger:.025,duration:.68,ease:'power3.out',
      scrollTrigger:{trigger:'.foot-mark',start:'top 97%',once:true}});
  });
}
stageMotion();
document.addEventListener('roastmotion',stageMotion);

const pageRing = $('.page-ring circle');
let pageHeight=1, storyBottom=Infinity;
function scrollDetails(){
  header.classList.toggle('after-film',scrollY>=storyBottom);
  pageRing.style.strokeDashoffset=1-clamp(scrollY/pageHeight);
}
const measurePage = new ResizeObserver(()=>{
  pageHeight=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  storyBottom=story.offsetHeight-header.offsetHeight;
  scrollDetails();
});
measurePage.observe(document.body);
addEventListener('scroll',scrollDetails,{passive:true});
for (const button of $$('.buy .button,#subscribe .button,.to-top')) {
  button.addEventListener('pointermove',e=>{
    if (e.pointerType!=='mouse' || !allowMotion()) return;
    const box=button.getBoundingClientRect();
    button.style.translate=(e.clientX-box.left-box.width/2)*.07+'px '+(e.clientY-box.top-box.height/2)*.12+'px';
  });
  button.onpointerleave=()=>button.style.removeProperty('translate');
}
for (const img of $$('.scene img,.portrait img')) {
  if (!img.complete) {
    img.classList.add('awaiting-image');
    const reveal=()=>img.classList.remove('awaiting-image');
    img.addEventListener('load',reveal,{once:true});
    img.addEventListener('error',reveal,{once:true});
  }
}

// Atmospheric layers in source-image coordinates. A single clock renders only
// visible shots. Match object-fit: cover at every breakpoint, including zoom.
const lightDevice=lightMode || navigator.hardwareConcurrency<=4 || navigator.deviceMemory<=4;
const tau=Math.PI*2;
function sprite(size,paint) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=size;
  const c=tile.getContext('2d');
  c.translate(size/2,size/2);
  paint(c);
  return tile;
}
const haze=sprite(96,c=>{
  const g=c.createRadialGradient(0,0,0,0,0,48);
  g.addColorStop(0,'rgba(255,225,191,.84)');
  g.addColorStop(.48,'rgba(244,210,171,.4)');
  g.addColorStop(1,'rgba(224,192,151,0)');
  c.fillStyle=g;
  c.fillRect(-48,-48,96,96);
});
const bean=sprite(40,c=>{
  const g=c.createLinearGradient(-7,13,5,-13);
  ['#110603','#321509','#69371d','#3c1409','#e6a257'].forEach((v,i)=>g.addColorStop(i/4,v));
  c.fillStyle=g;
  c.beginPath();c.ellipse(0,0,18,12,0,0,tau);c.fill();
  c.strokeStyle='#1c0903';c.lineWidth=2;
  c.beginPath();c.moveTo(-16,1);c.bezierCurveTo(1,5,-1,-6,17,-1);c.stroke();
});
const randoms=Array.from({length:140},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
function mist(c,x,y,t,amount,height){
  c.save();
  c.globalCompositeOperation='screen';
  for(let arm=0;arm<3;arm++){
    for(let j=0;j<32;j++) {
      const f=(j/32+t*.22+arm/3)%1;
      const dx=arm*38-38+f*36+Math.sin(f*9-t*1.4+arm*4)*(11+32*f);
      const w=34+f*122;
      c.globalAlpha=amount*Math.sin(f*Math.PI)*(.78+.2*Math.cos(f*18-t));
      c.drawImage(haze,x+dx-w/2,y-height*f-w*.47,w,w*1.1);
    }
  }
  c.restore();
}
function roasting(c,t){
  const flicker=.7+.14*Math.sin(14*t)+.09*Math.cos(t*22);
  c.save();
  c.globalCompositeOperation='lighter';
  c.globalAlpha=.28*flicker;
  c.drawImage(haze,1050,132,159,186);
  c.beginPath();c.ellipse(1126,227,37,51,-.15,0,tau);c.clip();
  c.fillStyle='#ff8311';
  for(let j=0;j<9;j++) {
    c.globalAlpha=.13*flicker;
    c.beginPath(); c.ellipse(1096+j*7,243,7,23+18*Math.sin(t*10+j),Math.sin(j+t*4)*.24,0,tau); c.fill();
  }
  c.restore();
  mist(c,1285,623,t,.029,369);
  // Beans accelerate off the lip of the chute and rotate as they drop.
  for(let i=0;i<(lightDevice?50:98);i++){
    const [a,b,d,r]=randoms[i];
    const f=(t*(1.26+r*.35)+b)%1;
    const x=1068+a*114+f*(67+55*d);
    const y=410+d*24+f*101+f*f*156;
    const w=11+8*r;
    c.save();
    c.translate(x,y);c.rotate(2*a+f*(2+6*d));
    c.globalAlpha=Math.min(1,f*7,(1-f)*9)*.92;
    c.scale(.67+.32*Math.cos(10*f+b),1);
    c.drawImage(bean,-w*.5,-w*.5,w,w); c.restore();
  }
  c.fillStyle='#ffdb98';
  for(let i=0;i<(lightDevice?35:85);i++) {
    const [a,b,d,r]=randoms[i];
    const f=(d+t*.041)%1;
    const x=1050+a*385+13*Math.sin(1.5*t+b*7);
    const y=146+(1450-x)*.47+f*180-58;
    c.globalAlpha=.67*Math.sin(f*Math.PI)*(.7+.3*Math.sin(t*2+b*7));
    c.beginPath();c.arc(x,y,.6+1.6*r,0,tau);c.fill();
  }
  c.globalAlpha=1;
}
function morning(c,t,light){
  c.save();
  c.beginPath();c.arc(1396,370,257,0,tau);c.clip();
  c.globalCompositeOperation='screen';
  c.globalAlpha=.085;
  c.drawImage(haze,1110+light*280,81,302,321);
  for(let j=0;j<3;j++){
    const f=(t*.185+j*.075)%1;
    c.globalAlpha=.19*Math.sin(Math.PI*f)*(1-f);
    c.strokeStyle='#ffc175';c.lineWidth=1.7;
    c.beginPath();c.ellipse(1322,306,20+f*398,16+f*375,-.35,0,tau);c.stroke();
  }
  c.restore();
  mist(c,1390,400,t,.036,390);
}
const layers=$$('.scene').map((box,i)=>{
  const img=box.querySelector('img'), canvas=box.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const shot={box,canvas,ctx,inside:false,paint:i===0?roasting:morning,light:.5,x:.5};
  function resize(){
    const w=box.clientWidth,h=box.clientHeight;
    const dw=Number(img.getAttribute('width')),dh=Number(img.getAttribute('height'));
    const scale=Math.max(w/dw,h/dh);
    const [x,y]=getComputedStyle(img).objectPosition.split(' ').map(n=>parseFloat(n)/100);
    const density=Math.min(lightDevice ? .85 : 1.35,devicePixelRatio,1600/Math.max(w,1));
    canvas.width=Math.round(w*density);canvas.height=Math.round(h*density);
    shot.matrix=[scale*density,0,0,scale*density,(w-dw*scale)*x*density,(h-dh*scale)*y*density];
  }
  new ResizeObserver(resize).observe(box);
  resize();
  if (i===1) box.parentElement.addEventListener('pointermove',e=>{
    const r=box.getBoundingClientRect();shot.x=clamp((e.clientX-r.left)/r.width);
  });
  return shot;
});
let filmRaf=0, lastPaint=0, sceneTime=0;
function frame(now) {
  if (now-lastPaint >= (lightDevice?48:31)){
    sceneTime+=Math.min(now-lastPaint,70)/1000;lastPaint=now;
    for(const layer of layers) {
      if(!layer.inside)continue;
      const {canvas,ctx,matrix}=layer;
      ctx.resetTransform();
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(...matrix);
      layer.light+=(layer.x-layer.light)*.1;
      layer.paint(ctx,sceneTime,layer.light);
    }
  }
  filmRaf=requestAnimationFrame(frame);
}
function syncScenes(){
  const active=allowMotion() && !document.hidden && layers.some(s=>s.inside);
  if (active && !filmRaf) filmRaf=requestAnimationFrame(frame);
  if (!active && filmRaf) {
    cancelAnimationFrame(filmRaf);filmRaf=0;
    for (const {canvas,ctx} of layers) {
      ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
    }
  }
}
const watcher=new IntersectionObserver(entries=>{
  for(const entry of entries) layers.find(s=>s.box===entry.target).inside=entry.isIntersecting;
  syncScenes();
});
layers.forEach(s=>watcher.observe(s.box));
document.addEventListener('visibilitychange',syncScenes);
document.addEventListener('roastmotion',syncScenes);
