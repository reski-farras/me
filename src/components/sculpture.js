const tau = Math.PI * 2;
const palette = ['#3678fa','#fa5744','#f8ad00','#12aa73','#ff8463','#6e90ff'];
const clamp = value => Math.min(1,Math.max(0,value));

// Orthographic depth buffer for a soft union of ellipsoids. Cache the shaded
// surface at display resolution so only the light motes need per-frame drawing.
function cloudSurface(width) {
  const surface = document.createElement('canvas');
  const w = surface.width = Math.round(width);
  const h = surface.height = Math.round(w*.67);
  const context = surface.getContext('2d');
  const pixels = context.createImageData(w,h);
  const depth = new Float32Array(w*h).fill(-1);
  const lobes = [
    [.48,.253,.00,.244,.226], [.702,.327,.01,.175,.163],
    [.283,.345,.035,.164,.165], [.159,.45,.035,.144,.14],
    [.819,.442,.02,.164,.157], [.501,.475,.07,.347,.141],
    [.321,.48,.085,.178,.14], [.652,.464,.089,.185,.155],
    [.46,.49,.138,.142,.133],
  ];
  for (const [x,y,z,rx,ry] of lobes) {
    for(let j=Math.floor((y-ry)*w);j<(y+ry)*w;j++) {
      const v = (j/w-y)/ry;
      for(let i=Math.floor((x-rx)*w);i<(x+rx)*w;i++) {
        const u = (i/w-x)/rx;
        const q = 1-u*u-v*v;
        if(q<=0) continue;
        const p=j*w+i, a=depth[p], b=z+Math.sqrt(q)*ry;
        const blend=Math.max(0,.061-Math.abs(a-b));
        depth[p]=Math.max(a,b)+blend*blend/.244;
      }
    }
  }
  for(let j=1;j<h-1;j++) for(let i=1;i<w-1;i++) {
    const p=j*w+i, z=depth[p];
    if(z<0) continue;
    const nx=(depth[p-1]-depth[p+1])*w/2, ny=(depth[p-w]-depth[p+w])*w/2;
    const len=Math.hypot(nx,ny,1);
    const diffuse=clamp((.65-.39*nx-.78*ny)/len);
    const gleam=clamp((.91-.26*nx-.32*ny)/len)**12;
    const edge=(1-1/len)**2;
    // Nearby peaks shade the valleys between the puffs.
    const k=Math.max(1,Math.round(w*.043));
    const above=depth[p-w*k]??-1, left=depth[p-k]??-1;
    const occlusion=clamp((Math.max(0,above-z)+Math.max(0,left-z))*4);
    const light=clamp(.19+diffuse*.92+gleam*.09-occlusion*.46);
    const warm=clamp(1-i/w*1.9)*edge;
    const under=clamp(ny/len);
    pixels.data[p*4]=75+light*184+edge*72+warm*110-under*23;
    pixels.data[p*4+1]=140+light*115+edge*50-under*32;
    pixels.data[p*4+2]=226+light*33+edge*29-under*10;
    pixels.data[p*4+3]=255;
  }
  context.putImageData(pixels,0,0);
  return surface;
}

function sparkle(ctx,x,y,r,angle) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0,-r);
  for(let i=0;i<4;i++) {
    ctx.quadraticCurveTo(0,0,r,0);
    ctx.rotate(Math.PI/2);
  }
  ctx.fill();
  ctx.restore();
}

export function createCloud(stage) {
  const spin=stage.querySelector('.spin');
  const pause=stage.querySelector('.pause-cloud');
  const canvas=spin.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const cloud=cloudSurface(1060);
  spin.classList.add('ready');
  pause.hidden=false;
  let w=0,h=0,frame=0,visible=true,paused=false,last=0,time=0,burst=0;
  let aimX=0,aimY=0,tiltX=0,tiltY=0;
  const particles=Array.from({length:154},(_,i)=>({
    angle: i*2.39996, speed:.035+.022*Math.sin(i*8.17),
    distance:.75+.23*Math.sin(i*1.618), size:i%5===0 ? 7+i%11 : 1.3+i%4*.6,
    color:palette[i%palette.length], shine:i%5===0,
  }));
  function schedule() {
    if(!frame && visible && w && h && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function draw(now) {
    frame=0;
    const dt=Math.min(45,now-last);
    last=now;
    const still=paused || reduce.matches;
    if(!still) time+=dt*.001;
    const ease=still?1:1-Math.exp(-dt/160);
    tiltX+=(aimX-tiltX)*ease;
    tiltY+=(aimY-tiltY)*ease;
    burst=still?0:burst*Math.exp(-dt/580);
    const scale=Math.min(w,h*1.39);
    const x=w/2,y=h*.49;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(x,y+scale*.316);
    ctx.scale(scale*.38,scale*.043);
    const shadow=ctx.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,'#315a9a32');
    shadow.addColorStop(1,'#315a9a00');
    ctx.fillStyle=shadow;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();

    for(const [i,p] of particles.entries()) {
      const angle=p.angle+time*p.speed;
      const radius=(.48+p.distance*.48+burst*.21)*scale;
      const px=x+Math.cos(angle)*radius*.49-tiltX*(i%17);
      const py=y+Math.sin(angle)*radius*.36-tiltY*(i%17);
      const twinkle=.76+.32*Math.sin(time*(1.4+i%3)+i);
      const r=p.size*twinkle*Math.min(1,scale/435)*(1+burst*.7);
      ctx.fillStyle=p.color;
      if(p.shine) sparkle(ctx,px,py,r,Math.sin(angle*8)*.32);
      else {
        ctx.beginPath();
        ctx.arc(px,py,r,0,tau);
        ctx.fill();
      }
    }
    ctx.save();
    ctx.translate(x+tiltX*scale*.027,y+scale*(.019*Math.sin(time*1.26)+tiltY*.026));
    ctx.rotate(.04*Math.sin(time*.77)-.06*tiltX);
    const size=scale*(.816+burst*.045);
    ctx.drawImage(cloud,-size*.5,-size*.335,size,size*.67);
    ctx.restore();
    if(!still) schedule();
  }
  function reset(){ aimX=aimY=0; }
  spin.addEventListener('pointermove',e=>{
    if(paused || reduce.matches) return;
    const rect=canvas.getBoundingClientRect();
    aimX=2*(e.clientX-rect.left)/w-1;
    aimY=2*(e.clientY-rect.top)/h-1;
  });
  spin.addEventListener('pointerleave',reset);
  spin.addEventListener('click',()=>{
    if(reduce.matches || paused) {
      particles.forEach(p=>{p.color=palette[(palette.indexOf(p.color)+1)%palette.length];});
    } else burst=1;
    schedule();
  });
  pause.addEventListener('click',()=>{
    paused=!paused;
    pause.classList.toggle('paused',paused);
    pause.setAttribute('aria-label',paused?'Putar animasi awan':'Jeda animasi awan');
    schedule();
  });
  new ResizeObserver(()=>{
    const rect=canvas.getBoundingClientRect();
    w=rect.width;h=rect.height;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);
    canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    schedule();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();}).observe(stage);
  document.addEventListener('visibilitychange',schedule);
  reduce.addEventListener('change',()=>{reset();schedule();});
}
