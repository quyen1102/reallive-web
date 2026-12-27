const one = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const languages=one('.languages');
const rtl=document.documentElement.dir==='rtl';
document.addEventListener('click',e=>{
  if(!languages.contains(e.target))languages.open=false;
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&languages.open){
    languages.open=false;
    one('.lang').focus();
  }
});
const menu=one('.menu'), nav=one('nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){ toggleMenu(false); menu.focus() }
});

if(one('.hero')){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const wide=matchMedia('(min-width:801px)');
  const stamps=all('.phone img'),controls=all('.switch button');
  function choose(index) {
    controls.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index));
      stamps[i].classList.toggle('active',i===index);
      stamps[i].setAttribute('aria-hidden',String(i!==index));
    });
  }
  controls.forEach((el,i)=>el.onclick=()=>choose(i));
  choose(0);
  const steps=all('[data-step]'),preview=one('[data-preview]');
  const images=steps.map(step=>{
    const image=step.querySelector('img').cloneNode();
    image.loading='eager';
    return preview.appendChild(image);
  });
  let active=-1;
  function update() {
    if(!wide.matches || reduced.matches)return;
    const distances=steps.map(el=>{
      const box=el.getBoundingClientRect();
      return Math.abs(box.top+box.height/2-innerHeight/2);
    });
    const nearest=distances.indexOf(Math.min(...distances));
    if(nearest===active)return;
    active=nearest;
    images.forEach((el,i)=>el.classList.toggle('active',i===nearest));
  }
  function layout(){
    document.body.classList.toggle('enhanced',wide.matches&&!reduced.matches);
    update();
  }
  reduced.addEventListener('change',layout);
  wide.addEventListener('change',layout);
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  layout();
  const strip=one('.strip'),lightbox=one('dialog'),full=one('dialog img'),links=all('.strip a');
  let current=0;
  function show(index){
    current=(index+links.length)%links.length;
    full.src=links[current].href;
    full.alt=links[current].querySelector('img').alt;
  }
  links.forEach((link,i)=>link.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();
    show(i);
    lightbox.showModal();
  });
  one('.close').onclick=()=>lightbox.close();
  lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
  function shift(dir){
    if(lightbox.open)show(current+dir);
    else strip.scrollBy({left:dir*(links[1].offsetLeft-links[0].offsetLeft),behavior:reduced.matches?'instant':'smooth'});
  }
  all('[data-move]').forEach(el=>el.onclick=()=>shift(Number(el.dataset.move)));
  function limits(){
    one('.arrows [data-move="-1"]').disabled=Math.abs(strip.scrollLeft)<2;
    one('.arrows [data-move="1"]').disabled=Math.abs(strip.scrollLeft)+strip.clientWidth>=strip.scrollWidth-2;
  }
  new ResizeObserver(limits).observe(strip);
  strip.addEventListener('scroll',limits,{passive:true});
  document.addEventListener('keydown',e=>{
    if((lightbox.open||strip.contains(document.activeElement))&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      shift((e.key==='ArrowRight'?1:-1)*(rtl?-1:1));
    }
  });
  let start=0;
  full.addEventListener('touchstart',e=>{start=e.touches[0].clientX},{passive:true});
  full.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-start;
    if(Math.abs(dx)>55)shift((dx>0?-1:1)*(rtl?-1:1));
  });
}
