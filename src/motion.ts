const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mouse = matchMedia('(hover: hover) and (pointer: fine)');
const colors = ['#4285f4','#ea4335','#fbbc04','#34a853'];
const trail = document.createElement('div');
trail.className = 'pointer-trail';
trail.setAttribute('aria-hidden','true');
const dots = colors.map(color => {
  const dot = document.createElement('i');
  dot.style.background = color;
  trail.append(dot);
  return {dot,x:0,y:0};
});
document.body.append(trail);
let x=0,y=0,frame=0,touched=0,shown=false,previous=0;
function animate(now){
  const dt=Math.min(now-previous || 16,32);
  previous=now;
  let tx=x,ty=y;
  const fade=Math.max(0,1-(now-touched-100)/330);
  dots.forEach((p,i)=>{
    const ease=1-Math.exp(-dt/(28+i*8));
    p.x+=(tx-p.x)*ease;p.y+=(ty-p.y)*ease;
    p.dot.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) scale('+(1-i*.14)+')';
    tx=p.x;ty=p.y;
  });
  trail.style.opacity=String(Math.min(.65,fade));
  frame=fade>0?requestAnimationFrame(animate):0;
  if(!frame) shown=false;
}
function hide(){cancelAnimationFrame(frame);frame=0;shown=false;trail.style.opacity='0';}
window.addEventListener('pointermove',e=>{
  if(!mouse.matches||reduced.matches||e.pointerType!=='mouse')return;
  x=e.clientX+9;y=e.clientY+12;touched=performance.now();
  if(!shown){dots.forEach(p=>{p.x=x;p.y=y;});shown=true;}
  if(!frame)frame=requestAnimationFrame(animate);
},{passive:true});
window.addEventListener('blur',hide);
document.addEventListener('pointerleave',hide);
reduced.addEventListener('change',hide);
document.querySelectorAll<HTMLElement>('.project').forEach(card=>{
  card.addEventListener('pointermove',e=>{
    if(!mouse.matches||reduced.matches||e.pointerType!=='mouse')return;
    const box=card.getBoundingClientRect(), x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
    card.style.setProperty('--angle-x',(2.5-y*5)+'deg');
    card.style.setProperty('--angle-y',(x*5-2.5)+'deg');
    card.style.setProperty('--light-x',x*100+'%');card.style.setProperty('--light-y',y*100+'%');
  });
  card.addEventListener('pointerleave',()=>{card.style.removeProperty('--angle-x');card.style.removeProperty('--angle-y');});
});
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    if(!reduced.matches)entry.target.animate([{opacity:.5,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'ease-out'});
    observer.unobserve(entry.target);
  }
},{threshold:.08});
document.querySelectorAll('.project,.role,.bio').forEach(el=>observer.observe(el));
