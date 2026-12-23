'use strict';

// The blank bottle is rotationally symmetric. Wrap the printed artwork around
// a cylinder with orthographic projection and recalculate the glass highlights.
function bottleStudio() {
  const panel = $('.turntable'), canvas = $('canvas',panel);
  const ctx = canvas.getContext('2d');
  const print = document.createElement('canvas');
  print.width=2464;
  print.height=1080;
  const ink = print.getContext('2d');
  const glass = new Image();
  let angle=0, frame=0, drag=null;
  function label() {
    ink.clearRect(0,0,2464,1080);
    ink.fillStyle='#fffaf2';
    ink.textAlign='center';
    const line=(x,y,size,text,width=760)=>{
      ink.font='800 '+size+'px Nunito, sans-serif';
      ink.fillText(text,x,y,width);
    };
    line(616,409,347,'lumi',756);
    line(616,555,65,'VITAMIN C SERUM');
    line(616,677,55,'15% · BRIGHTEN · GLOW');
    line(616,982,56,sizeShown==='30'?'30 ML ℮ 1 FL OZ':'50 ML ℮ 1.69 FL OZ');
    ink.fillStyle='#6e300a';
    line(1848,205,128,'lumi');
    line(1848,310,47,'VITAMIN C SERUM');
    line(1848,431,42,'15% Vitamin C');
    line(1848,489,42,'Hyaluronic Acid · Ferulic Acid');
    line(1848,547,42,'Niacinamide');
    line(1848,691,42,'Press three drops onto clean');
    line(1848,748,42,'skin each morning. Follow with');
    line(1848,805,42,'moisturiser and sunscreen.');
    line(1848,970,46,sizeShown+' ML');
  }
  function draw(){
    frame=0;
    if(panel.hidden || !glass.naturalWidth)return;
    const degrees=(Math.round(angle)%360+360)%360;
    canvas.setAttribute('aria-valuenow',degrees);
    ctx.clearRect(0,0,820,1254);
    ctx.drawImage(glass,-213,0,1254,1254);
    const a=angle*Math.PI/180, r=195;
    for(let i=-r;i<r;i++){
      const arc=Math.asin((i+.5)/r);
      const u=((arc-a)/(Math.PI*2)+.25)%1;
      const width=2/Math.cos(arc);
      ctx.drawImage(print,((u+1)%1)*2464-width*.5,0,width,1080,410+i,503+5*Math.cos(arc),1,540);
    }
    const x=410+133*Math.sin(a-.6);
    const light=ctx.createLinearGradient(x-52,0,x+52,0);
    light.addColorStop(0,'#fff0');light.addColorStop(.5,'#fff5');light.addColorStop(1,'#fff0');
    ctx.fillStyle=light;
    ctx.fillRect(220,488,380,580);
  }
  function turn(deg) {
    angle=deg;
    if(!frame)frame=requestAnimationFrame(draw);
  }
  glass.onload=draw;
  loadNear($('.shop'),()=>glass.src='images/lumi-blank.webp');
  function toggle(open) {
    panel.hidden=!open;
    panel.classList.remove('closer');
    zoom.hidden=open;
    $('.expand').hidden=open;
    $('.gallery').hidden=open;
    $('.turn').setAttribute('aria-pressed',open);
    if(open){
      label();
      turn(0);
      canvas.focus({preventScroll:true});
      document.fonts.ready.then(()=>{label();draw()});
    }
  }
  $('.turn').onclick=()=>toggle(panel.hidden);
  form.elements.size.forEach(input=>input.addEventListener('change',()=>toggle(false)));
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,a:angle};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(drag) turn(drag.a+360*(e.clientX-drag.x)/canvas.clientWidth);
  };
  canvas.ondblclick=()=>panel.classList.toggle('closer');
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onkeydown=e=>{
    const poses={ArrowLeft:angle-15,ArrowRight:angle+15,Home:0,End:180};
    if(e.key in poses){e.preventDefault();turn(poses[e.key])}
    if(e.key==='Escape'){toggle(false);$('.turn').focus()}
  };
  all('.turn-options button').forEach((b,i)=>b.onclick=()=>turn(i*180));
}

function startStudio() {
  bottleStudio();
  const clips = all('.breeze');
  function run(clip) {
    if(reduced.matches || document.hidden || !clip.inView){clip.pause();return}
    if(!clip.src)clip.src=clip.dataset.film;
    clip.muted=true;
    clip.play().catch(()=>{});
  }
  const visibility=new IntersectionObserver(entries=>entries.forEach(entry=>{
    entry.target.inView=entry.isIntersecting;
    run(entry.target);
  }));
  clips.forEach(v=>visibility.observe(v));
  document.addEventListener('visibilitychange',()=>clips.forEach(run));
  reduced.addEventListener('change',()=>clips.forEach(run));
  $('.quick-buy select').onchange=e=>form.querySelector('input[value="'+e.target.value+'"]').click();
  $('.quick-buy button').onclick=()=>form.requestSubmit();
  function changeIngredient(delta){
    const i=ingredients.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    focusIngredient((i+delta+4)%4);
  }
  all('.formula-note button').forEach((b,i)=>b.onclick=()=>changeIngredient(i?1:-1));
  function swipeAcross(el,move){
    let start;
    el.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
    el.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX;
      if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))move(dx<0?1:-1);
    },{passive:true});
  }
  swipeAcross($('.lens'),changeIngredient);
  swipeAcross($('.frames'),delta=>{
    const i=all('.routine button').findIndex(b=>b.getAttribute('aria-pressed')==='true');
    step((i+delta+3)%3);
  });
  const lightbox=$('.lightbox'), cinema=$('.cinema'), film=$('video',cinema);
  const open=dialog=>{lenis?.stop();dialog.showModal()};
  for(const dialog of [cinema,lightbox]){
    $('.dismiss',dialog).onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{film.pause();lenis?.start()});
  }
  $('.play-film').onclick=()=>{
    open(cinema);
    film.currentTime=0;
    film.play().catch(()=>{});
  };
  function changePhoto(delta) {
    const visible=galleryButtons.filter(b=>!b.hidden);
    let pos=visible.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    pos=(pos+delta+visible.length)%visible.length;
    const index=galleryButtons.indexOf(visible[pos]);
    gallery(index);
    const photo=galleryImages[index];
    const enlarged=$('img',lightbox);
    enlarged.src=photo.src;enlarged.alt=photo.alt;
    enlarged.classList.toggle('product',index===0);
    $('p',lightbox).textContent=photo.alt+'   ·   '+(pos+1)+' / '+visible.length;
  }
  $('.expand').onclick=()=>{changePhoto(0);open(lightbox)};
  $('.previous').onclick=()=>changePhoto(-1);
  $('.next').onclick=()=>changePhoto(1);
  lightbox.onkeydown=e=>{
    if(e.key==='ArrowRight')changePhoto(1);
    if(e.key==='ArrowLeft')changePhoto(-1);
  };
  swipeAcross(lightbox,changePhoto);
  let pending=0,x=0;
  const footer=$('footer .wordmark');
  footer.onpointermove=e=>{
    if(e.pointerType!=='mouse'||reduced.matches)return;
    x=e.clientX;
    if(!pending)pending=requestAnimationFrame(()=>{
      const r=footer.getBoundingClientRect();
      footer.style.setProperty('--shine',100*(x-r.left)/r.width+'%');
      pending=0;
    });
  };
}
