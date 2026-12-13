const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const main = document.querySelector('main')!;
const route = main.querySelector<SVGSVGElement>('.route')!;
const track = route.querySelector<SVGPathElement>('.route-track')!;
const progress = route.querySelector<SVGPathElement>('.route-progress')!;
const packet = route.querySelector<SVGCircleElement>('.route-packet')!;
const stops = route.querySelector<SVGGElement>('.route-stops')!;
const next = main.querySelector<HTMLElement>('.next-section')!;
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

function layoutRoute() {
  const box = route.getBoundingClientRect();
  const button = next.getBoundingClientRect();
  const startX = button.left + button.width / 2 - box.left;
  startY = next.offsetTop + next.offsetHeight;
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
  const atEnd = scrollY >= maxScroll - 1;
  const end = stopY.at(-1)!;
  const y = atEnd || reduced.matches ? end : Math.min(end, innerHeight * .46 - top);
  // Map the first curved stretch to the same scroll interval as the first transition.
  const fraction = Math.max(0, (y - startY) / (stopY[0] - startY));
  const distance = y < stopY[0] ? fraction * bendLength : bendLength + y - stopY[0];
  const point = y < stopY[0] ? track.getPointAtLength(distance) : { x: 0, y };
  progress.style.strokeDasharray = distance + ' ' + (bendLength + end);
  packet.setAttribute('cx', String(point.x));
  packet.setAttribute('cy', String(point.y));
  packet.style.visibility = y <= startY || y >= end ? 'hidden' : 'visible';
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
window.addEventListener('scroll', requestDraw, { passive: true });
window.addEventListener('resize', layoutRoute);
reduced.addEventListener('change', requestDraw);

// Replay a sequence only after its contents have fully left the viewport.
const sequences = [
  ['#about', '.about-story, .portrait-button'],
  ['#education', '.education-head, .record'],
  ['#experience', '.experience-heading, .stops, .stories'],
  ['#work', '.section-head, .folders, .spread'],
  ['#skills', '.catalog-head, .catalog-meta, .shelf'],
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
    const offset = item.matches('.shelf, .record') ? 14 : 26;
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
    if (item.matches('.record[open]')) {
      item.querySelector('canvas')?.animate([
        { clipPath: fromAbove ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0)' },
      ], { duration: 900, delay, easing, fill: 'backwards' });
    } else if (item.matches('.stops')) {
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
