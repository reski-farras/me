import { useRef, useState } from 'react';

export default function Portrait({ src }) {
  const hand = useRef(null);
  const animation = useRef(null);
  const [greeting, setGreeting] = useState('Sapa Reski');
  function wave() {
    setGreeting('Halo juga!');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    animation.current?.cancel();
    animation.current = hand.current.animate(
      [-12, 14, -9, 17, -7, 9, -12].map(angle => ({
        transform: 'rotate(' + angle + 'deg)'
      })),
      { duration: 1080, easing: 'ease-in-out' }
    );
  }
  function tilt(event) {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty('--rx', -y * 15 + 'deg');
    event.currentTarget.style.setProperty('--ry', x * 17 + 'deg');
  }
  function reset(event) {
    event.currentTarget.style.removeProperty('--rx');
    event.currentTarget.style.removeProperty('--ry');
    setGreeting('Sapa Reski');
  }
  return <button type="button" className="portrait-button" aria-label="Sapa Reski dan lihat lambaian tangannya"
    onPointerMove={tilt} onPointerEnter={e => { if (e.pointerType === 'mouse') wave(); }}
    onPointerLeave={reset} onClick={wave}>
    <span className="portrait-layers">
      <span className="portrait-frame" aria-hidden="true"/>
      <img className="portrait-photo" src={src} width="1280" height="1600" loading="lazy" alt="Reski Farras Adiefa"/>
      <span className="portrait-greeting"><span className="greeter" aria-hidden="true"><i className="greeter-body"/><i className="greeter-head"><i className="greeter-visor"/></i><i ref={hand} className="greeter-arm"><i className="greeter-palm"/></i></span><span aria-live="polite">{greeting}</span></span>
    </span>
  </button>;
}

