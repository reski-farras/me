const tau = Math.PI * 2;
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
    pixels.data[p*4]=165+light*94+edge*29+warm*36-under*14;
    pixels.data[p*4+1]=195+light*65+edge*23-under*17;
    pixels.data[p*4+2]=236+light*23+edge*10-under*6;
    pixels.data[p*4+3]=255;
  }
  context.putImageData(pixels,0,0);
  return surface;
}

function flightPoint(t) {
  const tilt=.82*Math.sin(t*.37);
  const sweep=.34*Math.sin(t);
  const rise=.16*Math.cos(t)+.075*Math.sin(2.6*t);
  return {x:sweep*Math.cos(tilt)-rise*Math.sin(tilt), y:sweep*Math.sin(tilt)+rise*Math.cos(tilt), depth:Math.cos(t+.8)};
}

export function createCloud(stage, onFlight, approach) {
  const spin=stage.querySelector('.spin');
  const canvas=spin.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const cloud=cloudSurface(680);
  const gleams=['101,164,252','110,205,181','246,186,89','243,153,142'].map(rgb=>{
    const sprite=document.createElement('canvas');
    sprite.width=sprite.height=48;
    const brush=sprite.getContext('2d');
    const light=brush.createRadialGradient(24,24,0,24,24,24);
    light.addColorStop(0,'white');
    light.addColorStop(.18,'rgba('+rgb+',.95)');
    light.addColorStop(.52,'rgba('+rgb+',.35)');
    light.addColorStop(1,'rgba('+rgb+',0)');
    brush.fillStyle=light;
    brush.fillRect(0,0,48,48);
    return sprite;
  });
  spin.classList.add('ready');
  let w=0,h=0,frame=0,visible=true,last=0,time=0;
  let aimX=0,aimY=0,tiltX=0,tiltY=0;
  let spinPhase=1, nextSpin=6;
  function schedule() {
    if(!frame && visible && w && h && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function draw(now) {
    frame=0;
    const dt=Math.min(45,now-last);
    last=now;
    const still=reduce.matches;
    if(!still) time+=dt*.001;
    const ease=still?1:1-Math.exp(-dt/160);
    tiltX+=(aimX-tiltX)*ease;
    tiltY+=(aimY-tiltY)*ease;
    const scale=Math.min(w,h*1.39);
    const x=w/2,y=h*.49;
    ctx.clearRect(0,0,w,h);
    const phase=time*.76;
    const angle=phase+.52*Math.sin(phase);
    const point=flightPoint(angle);
    const ahead=flightPoint(angle+.015);
    const heading=Math.atan2(ahead.y-point.y,ahead.x-point.x);
    if (!still) {
      if (time >= nextSpin && approach() < .05) startRoll();
      // Finish a roll sooner when the plane leaves the sky for the scroll track.
      spinPhase=clamp(spinPhase + dt*(1+approach()*6)/1350);
    }
    const roll=spinPhase===1 ? 0 : tau*spinPhase*spinPhase*(3-2*spinPhase);
    onFlight(point.x+tiltX*.018,point.y+tiltY*.018,heading,point.depth,roll);

    function puff(u,v,size,t) {
      const width=size*scale;
      ctx.save();
      ctx.translate(x+scale*(u+.017*Math.sin(time*.6+t)-tiltX*.025),y+scale*(v+.014*Math.cos(time*.83+t)-tiltY*.018));
      ctx.drawImage(cloud,-width*.5,-width*.335,width,width*.67);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(x-tiltX*5,y-tiltY*4);
    ctx.scale(scale,scale);
    for(let i=0;i<23;i++) {
      const angle=i*2.39996;
      const drift=.009*Math.sin(time*.35+i);
      const px=Math.cos(angle)*(.22+.15*(i%5)/4)+drift;
      const py=Math.sin(angle)*(.12+.12*(i%7)/6)-drift;
      const glow=.56+.28*Math.sin(time*.8+i);
      const radius=.004+.004*(i%4);
      ctx.globalAlpha=glow;
      ctx.drawImage(gleams[i%gleams.length],px-radius,py-radius,radius*2,radius*2);
    }
    ctx.restore();
    puff(0,0,.54,1);

    if(!still) schedule();
  }
  function reset(){ aimX=aimY=0; }
  function startRoll() {
    if (spinPhase === 1) spinPhase=0;
    nextSpin=time+10;
  }
  spin.addEventListener('pointermove',e=>{
    if(reduce.matches) return;
    const rect=canvas.getBoundingClientRect();
    aimX=2*(e.clientX-rect.left)/w-1;
    aimY=2*(e.clientY-rect.top)/h-1;
  });
  spin.addEventListener('pointerleave',reset);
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
