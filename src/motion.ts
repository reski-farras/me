import { createCloud } from './components/sculpture.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const main = document.querySelector('main')!;
const route = main.querySelector<SVGSVGElement>('.route')!;
const track = route.querySelector<SVGPathElement>('.route-track')!;
const progress = route.querySelector<SVGPathElement>('.route-progress')!;
const plane = main.querySelector<SVGSVGElement>('.paper-plane')!;
const stage = main.querySelector<HTMLElement>('.cloud-stage')!;
const stops = route.querySelector<SVGGElement>('.route-stops')!;
const next = main.querySelector<HTMLElement>('.next-section')!;
const arrow = next.querySelector('svg')!;
const field = document.querySelector<HTMLElement>('.ambient-field')!;
const headings = Array.from(main.querySelectorAll('h2'));
const colors = ['#3976eb', '#158060', '#d49710', '#3976eb', '#16855d', '#da5743', '#3976eb'];
const nodes = headings.map((_, index) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  node.setAttribute('r', '5');
  node.style.setProperty('--point', colors[index]);
  stops.append(node);
  return node;
});

let bendLength = 0;
let startY = 0;
let stopY: number[] = [];
let frame = 0;
let routeLeft = 0;
let launchX = 0;
let sky = { x: 0, y: 0, size: 0 };
let orbit = { x: 0, y: -.11, heading: 0, depth: -1, roll: 0 };
let approach = 0;
let landing = 0;
let pointer = 0;

// Each sheet shares the nose (315, 110, 0) and two adjacent tail vertices.
// Project the folds independently so the keel stays visible during a barrel roll.
const tail = [[5,10,-38], [78,114,0], [92,188,-61], [118,135,9], [38,210,52]];
const folds = Array.from(plane.querySelectorAll<SVGGElement>('[data-fold]'), (face, i) => {
  const [ax, ay, az] = tail[i];
  const [bx, by, bz] = tail[i+1];
  const det = (ax-315)*(by-110) - (bx-315)*(ay-110);
  const zx = (az*(by-110) - bz*(ay-110))/det;
  const zy = (bz*(ax-315) - az*(bx-315))/det;
  return { face, zx, zy };
});
let lastBank = 0;
let inverted = false;

const trail = route.querySelector<SVGGElement>('.star-trail')!;
const starColors = ['#efb126', '#4083e8', '#dd695e', '#29a87a', '#ab74cb'];
let previousTail: { x: number; y: number; time: number } | undefined;
let starIndex = 0;

function scatterStars(x: number, y: number, width: number, angle: number) {
  if (reduced.matches || document.hidden) {
    previousTail = undefined;
    return;
  }
  const now = performance.now();
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const end = { x: x - routeLeft - width * .23 * cos, y: y - width * .23 * sin, time: now };
  const start = previousTail;
  if (start && now - start.time < 16) return;
  previousTail = end;
  if (!start || now - start.time > 1200) return;
  const distance = Math.hypot(end.x-start.x,end.y-start.y);
  if (distance < .05 || distance > 150) return;

  // Interpolate emitters along the travelled segment when rendering at lower frame rates.
  const count = Math.min(6, Math.max(1, Math.round((now-start.time)/15)));
  for (let i=1; i<=count; i++) {
    const position = i/count;
    const side = (Math.random()-.5)*width*.11;
    const originX = start.x+(end.x-start.x)*position-side*sin;
    const originY = start.y+(end.y-start.y)*position+side*cos;
    const drift = width*(.12+Math.random()*.27);
    const spread = (Math.random()-.5)*width*.33;
    const radius = Math.min(3.6, Math.max(1.4,width*.036))*(.56+Math.random()*.65);
    const star = document.createElementNS('http://www.w3.org/2000/svg','path');
    star.setAttribute('d','M0 -1 Q.12 -.14 1 0 Q.13 .14 0 1 Q-.13 .14 -1 0 Q-.13 -.14 0 -1Z');
    star.setAttribute('fill',starColors[starIndex++ % starColors.length]);
    trail.append(star);
    const from = `translate(${originX}px,${originY}px) scale(${radius})`;
    const to = `translate(${originX-drift*cos-spread*sin}px,${originY-drift*sin+spread*cos}px) rotate(65deg) scale(${radius*.24})`;
    const animation = star.animate([
      { transform:from, opacity:0 },
      { opacity:.95, offset:.13 },
      { transform:to, opacity:0 },
    ], { duration:650+Math.random()*450, easing:'ease-out' });
    animation.onfinish = () => star.remove();
  }
}

function bankWings(bank: number) {
  if (bank === lastBank) return;
  lastBank = bank;
  const sin = Math.sin(bank), cos = Math.cos(bank);
  const reverse = 200*sin + 90*cos < 0;
  if (reverse !== inverted) {
    inverted = reverse;
    folds.reverse();
    for (const {face} of folds) face.parentElement!.append(face);
  }
  for (const {face, zx, zy} of folds) {
    const shear = -sin*zx;
    const scale = cos-sin*zy;
    face.setAttribute('transform', `matrix(1 ${shear} 0 ${scale} 0 ${110-315*shear-110*scale})`);
  }
}

function fly(x: number, y: number, width: number, angle: number, bank = 0) {
  bankWings(bank);
  scatterStars(x,y,width,angle);
  plane.style.transform = `translate3d(${x}px,${y}px,0) scale(${width/320}) rotateZ(${angle}rad)`;
  plane.style.visibility = 'visible';
}

function approachRoute() {
  const t = approach * approach * (3 - 2 * approach);
  const x = sky.x + sky.size * orbit.x;
  const y = sky.y + sky.size * orbit.y;
  const heading = orbit.heading;
  const angle = heading < -Math.PI/2 ? heading + 2*Math.PI : heading;
  plane.style.zIndex = approach < .08 && orbit.depth > 0 ? '0' : '4';
  // Curve down from the clouds, arriving at the arrow with a vertical tangent.
  const width = sky.size*(.146-.024*orbit.depth);
  const planeY = y + (landing-y)*t + Math.sin(t*Math.PI)*sky.size*.04;
  const exit = Math.max(0, (approach-.83)/.17);
  fly(launchX+(x-launchX)*(1-t)**1.7, planeY+(startY-landing)*exit,
    pointer+(width-pointer)*(1-t)**1.35, angle+(Math.PI/2-angle)*t,
    (.05+.25*orbit.depth)*(1-t)+orbit.roll);
}

function layoutRoute() {
  const box = route.getBoundingClientRect();
  const button = next.getBoundingClientRect();
  routeLeft = box.left - main.getBoundingClientRect().left;
  const startX = button.left + button.width / 2 - box.left;
  launchX = startX + routeLeft;
  sky = {
    x: stage.offsetLeft + stage.offsetWidth/2,
    y: stage.offsetTop + stage.offsetHeight*.49,
    size: Math.min(stage.offsetWidth*1.1, stage.offsetHeight*1.39),
  };
  startY = next.offsetTop + next.offsetHeight;
  landing = startY - next.offsetHeight/2;
  pointer = Math.min(32, Math.max(21, -routeLeft*1.9));
  stopY = headings.map(heading => {
    let center = heading.offsetHeight / 2;
    for (let element: HTMLElement | null = heading; element && element !== main; element = element.offsetParent as HTMLElement | null) {
      center += element.offsetTop;
    }
    return center;
  });
  const mid = startY + (stopY[0] - startY) * .55;
  const bend = `M ${startX} ${startY} C ${startX} ${mid}, 0 ${mid - 12}, 0 ${stopY[0]}`;
  track.setAttribute('d', bend);
  bendLength = track.getTotalLength();
  const path = bend + ' V ' + stopY.at(-1);
  track.setAttribute('d', path);
  progress.setAttribute('d', path);
  nodes.forEach((node, i) => node.setAttribute('cy', String(stopY[i])));
  drawRoute();
}

function drawRoute() {
  frame = 0;
  const top = main.getBoundingClientRect().top;
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  const end = stopY.at(-1)!;
  // Ease into the contact heading even if it sits below the tracking height.
  const remaining = Math.max(0, maxScroll - scrollY);
  const finish = Math.max(0, 1 - remaining / (innerHeight * .42));
  const focus = innerHeight * .46 - top;
  const y = Math.min(end, focus + Math.max(0, end-focus-remaining)*finish*finish);
  // Map the first curved stretch to the same scroll interval as the first transition.
  const fraction = Math.max(0, (y - startY) / (stopY[0] - startY));
  const distance = y < stopY[0] ? fraction * bendLength : bendLength + y - stopY[0];
  const point = y < stopY[0] ? track.getPointAtLength(distance) : { x: 0, y };
  progress.style.strokeDasharray = distance + ' ' + (bendLength + end);
  const handoff = Math.max(1, startY + top + scrollY - innerHeight*.46);
  approach = Math.min(1, Math.max(0, scrollY/handoff));
  if (reduced.matches) approach = y < startY ? 0 : 1;
  plane.classList.toggle('on-route', approach > .72);
  next.inert = approach >= 1;
  next.style.opacity = String(Math.min(1, (1-approach)/.17));
  arrow.style.opacity = String(Math.max(0, Math.min(1, (.85-approach)/.17)));
  if (approach < 1) {
    approachRoute();
  } else {
    plane.style.zIndex = '4';
    const tangent = track.getPointAtLength(Math.min(distance+1,bendLength+end));
    const angle = y >= stopY[0] ? Math.PI/2 : Math.atan2(tangent.y-point.y,tangent.x-point.x);
    fly(point.x + routeLeft, point.y, pointer, angle);
  }
  nodes.forEach((node, i) => node.classList.toggle('passed', stopY[i] <= y));
  field.style.setProperty('--drift', reduced.matches ? '0%' : (scrollY / Math.max(1, maxScroll)) * 45 + '%');
}

function requestDraw() {
  if (!frame) frame = requestAnimationFrame(drawRoute);
}
const layoutObserver = new ResizeObserver(layoutRoute);
layoutObserver.observe(main);
main.querySelectorAll('section').forEach(section => layoutObserver.observe(section));
layoutRoute();
createCloud(stage, (x:number, y:number, heading:number, depth:number, roll:number) => {
  orbit = { x, y, heading, depth, roll };
  if (approach < 1) approachRoute();
}, () => approach);
window.addEventListener('scroll', requestDraw, { passive: true });
window.addEventListener('resize', layoutRoute);
reduced.addEventListener('change', requestDraw);

// Replay a sequence only after its contents have fully left the viewport.
const sequences = [
  ['#about', '.about-story, .portrait-button'],
  ['#education', '.study-guide, .campuses'],
  ['#experience', '.experience-heading, .stops, .stories'],
  ['#work', '.section-head, .folders, .spread'],
  ['#skills', '.catalog-head, .skill-wheel'],
  ['#certificates', '.archive-head, .project'],
  ['#contact', '.contact-intro, .contact-links'],
];
const entrance = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting || reduced.matches) continue;
    const item = entry.target as HTMLElement;
    const fromAbove = entry.boundingClientRect.top < 0;
    const direction = fromAbove ? -1 : 1;
    const order = Number(item.dataset.order);
    const side = item.matches('.stories, .portrait-button') ? 20 : 0;
    const offset = item.matches('.skill-wheel') ? 14 : 26;
    const delay = fromAbove ? 0 : Math.min(order * 65, 195);
    const easing = 'cubic-bezier(.2,.78,.2,1)';
    item.animate([
      { opacity: .15, translate: side + 'px ' + direction * offset + 'px' },
      { opacity: 1, translate: '0px 0px' },
    ], {
      duration: 620,
      delay,
      easing,
      fill: 'backwards',
    });
    if (item.matches('.stops')) {
      const dots = Array.from(item.querySelectorAll('.station-dot'));
      if (fromAbove) dots.reverse();
      dots.forEach((dot, i) => dot.animate(
        [{ scale: '.3' }, { scale: '1.12' }, { scale: '1' }],
        { duration: 460, delay: delay + i * 95, easing, fill: 'backwards' },
      ));
    } else if (item.matches('.project')) {
      item.querySelector('.preview img')?.animate(
        [{ scale: '.9' }, { scale: '1' }],
        { duration: 760, delay, easing, fill: 'backwards' },
      );
    }
  }
}, { rootMargin: '0px 0px -4% 0px' });
for (const [id, selector] of sequences) {
  const section = main.querySelector(id)!;
  section.querySelectorAll<HTMLElement>(selector).forEach((item, index) => {
    item.dataset.order = String(index);
    entrance.observe(item);
  });
}

const copy = main.querySelector<HTMLButtonElement>('.copy-email')!;
const email = main.querySelector<HTMLAnchorElement>('.email')!;
const feedback = main.querySelector<HTMLElement>('.contact-links [role=status]')!;
let clearFeedback: number;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(email.href.slice('mailto:'.length));
    feedback.textContent = 'Alamat email disalin.';
  } catch {
    feedback.textContent = email.href.slice('mailto:'.length);
  }
  clearTimeout(clearFeedback);
  clearFeedback = window.setTimeout(() => { feedback.textContent = ''; }, 3500);
});
