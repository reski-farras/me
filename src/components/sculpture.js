const TAU = Math.PI * 2;
const COLORS = [[50,113,244],[230,69,54],[247,176,10],[25,157,99]];
const STEPS = 112;
const SIDES = 18;

// All three sculptures share the same mesh, so changing project morphs each vertex.
function center(t, shape) {
  if (shape === 1) return [Math.cos(t)*1.45, Math.sin(t)*.95, .58*Math.sin(3*t)];
  if (shape === 2) return [1.4*Math.sin(t), .92*Math.sin(2*t), .52*Math.cos(t)];
  const radius = 1.02 + .42*Math.cos(3*t);
  return [radius*Math.cos(2*t), radius*Math.sin(2*t), .61*Math.sin(3*t)];
}
function mesh(shape) {
  const vertices = [];
  for (let i=0;i<STEPS;i++) {
    const t=i*TAU/STEPS;
    const c=center(t,shape), next=center(t+.001,shape);
    const d=next.map((v,k)=>v-c[k]);
    const length=Math.hypot(...d);
    const [tx,ty,tz]=d.map(v=>v/length);
    const flat=Math.hypot(tx,ty);
    const nx=-ty/flat, ny=tx/flat;
    for(let j=0;j<SIDES;j++){
      const angle=j*TAU/SIDES, a=.195*Math.cos(angle), b=.195*Math.sin(angle);
      vertices.push([c[0]+a*nx-b*tz*ny,c[1]+a*ny+b*tz*nx,c[2]+b*flat]);
    }
  }
  return vertices;
}
export function createSculpture(canvas) {
  const ctx=canvas.getContext('2d');
  if (!ctx) return {select(){},pause(){},destroy(){}};
  const shapes=[0,1,2].map(mesh), current=shapes[0].map(v=>v.slice());
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let target=0, phase=.4, frame=0, last=0, visible=true, paused=false, w=0,h=0;
  let aimX=0,aimY=0,tiltX=0,tiltY=0,pulse=0,px=-1000,py=-1000;
  function draw(time){
    frame=0;
    const dt=Math.min(40,time-last||16);last=time;
    const still=reduce.matches || paused, ease=still?1:1-Math.exp(-dt/150);
    if(!still) phase+=dt*.00013;
    tiltX+=(aimX-tiltX)*ease; tiltY+=(aimY-tiltY)*ease;
    pulse*=Math.exp(-dt/450);
    const yaw=phase+tiltX*.85, pitch=-.39+tiltY*.65;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
    const scale=Math.min(w*.251,h*.273);
    ctx.clearRect(0,0,w,h);
    // Two quiet orbital paths behind the knot keep its changing silhouette legible.
    ctx.save();
    ctx.translate(w / 2, h / 2);
    for (const direction of [-1, 1]) {
      ctx.save();
      ctx.rotate(direction * .51 + tiltX * .13);
      const angle = phase * direction * 1.7;
      const radius = scale * 1.92;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * .64, 0, 0, TAU);
      ctx.strokeStyle = 'rgba(57, 92, 147, .17)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * radius, Math.sin(angle) * radius * .64, 4, 0, TAU);
      ctx.fillStyle = direction === 1 ? '#3976eb' : '#16a474';
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    const points=current.map((v,i)=>{
      const goal=shapes[target][i];
      for(let k=0;k<3;k++) v[k]+=(goal[k]-v[k])*ease;
      const x=v[0]*cy+v[2]*sy, z=v[2]*cy-v[0]*sy;
      const y=v[1]*cx-z*sx, depth=v[1]*sx+z*cx;
      const zoom=scale*5/(5-depth);
      return [w*.5+x*zoom,h*.51+y*zoom,depth];
    });
    const faces=[];
    for(let i=0;i<STEPS;i++) for(let j=0;j<SIDES;j++){
      const n=(i+1)%STEPS,k=(j+1)%SIDES;
      const a=points[i*SIDES+j],b=points[n*SIDES+j],c=points[n*SIDES+k],d=points[i*SIDES+k];
      faces.push({a,b,c,d,z:a[2]+b[2]+c[2]+d[2],i});
    }
    faces.sort((a,b)=>a.z-b.z);
    for(const {a,b,c,d,i} of faces){
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=(b[2]-a[2])*scale;
      const ex=d[0]-a[0],ey=d[1]-a[1],ez=(d[2]-a[2])*scale;
      let nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex;
      const len=Math.hypot(nx,ny,nz)||1, sign=nz<0?-1:1;
      const light=Math.max(0,sign*(-.35*nx-.56*ny+.74*nz)/len);
      const rgb=COLORS[Math.floor(i/STEPS*4)];
      const shine=Math.pow(light,16)*64;
      ctx.fillStyle=ctx.strokeStyle='rgb('+rgb.map(v=>Math.min(255,Math.round(v*(.63+.36*light)+shine))).join(',')+')';
      ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill();ctx.stroke();
    }
    for(let i=0;i<64;i++){
      const angle=i*2.39996+phase*.4, radius=scale*(1.62+(i%7)*.075);
      let x=w*.5+Math.cos(angle)*radius,y=h*.51+Math.sin(angle)*radius*.76;
      const dx=x-px,dy=y-py,dist=Math.hypot(dx,dy)||1;
      const push=Math.max(0,1-dist/95)*(18+30*pulse);
      x+=dx/dist*push;y+=dy/dist*push;
      ctx.fillStyle=['#6698ff','#ef7868','#eeba3e','#47aa7a'][i%4];
      ctx.beginPath();ctx.arc(x,y,i%6===0?2.4:1.15,0,TAU);ctx.fill();
    }
    if(!still) schedule();
  }
  function schedule(){if(!frame&&visible&&!document.hidden&&w&&h)frame=requestAnimationFrame(draw);}
  function resize(){const box=canvas.getBoundingClientRect();w=box.width;h=box.height;
    const dpr=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);schedule();}
  function move(e){if(reduce.matches || paused || !visible)return;const box=canvas.getBoundingClientRect();
    px=e.clientX-box.left;py=e.clientY-box.top;aimX=Math.max(-1,Math.min(1,(px/w-.5)*2));aimY=Math.max(-1,Math.min(1,(py/h-.5)*2));}
  function reset(){aimX=aimY=0;px=py=-1000;}
  function press(e){move(e);pulse=1;}
  const ro=new ResizeObserver(resize);ro.observe(canvas);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();});io.observe(canvas);
  window.addEventListener('pointermove',move,{passive:true});canvas.addEventListener('pointerdown',press);
  document.addEventListener('pointerleave',reset);document.addEventListener('visibilitychange',schedule);reduce.addEventListener('change',schedule);
  return {
    select(i) { target=i; schedule(); },
    pause(value) { paused=value; if (!paused) schedule(); },
    destroy() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove',move);
      canvas.removeEventListener('pointerdown',press);
      document.removeEventListener('pointerleave',reset);
      document.removeEventListener('visibilitychange',schedule);
      reduce.removeEventListener('change',schedule);
    },
  };
}
