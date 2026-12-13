import { useEffect, useRef, useState } from 'react';
import '../styles/navigation.css';

const sections = [
  ['home', 'Home', 'M3 10.5 12 3l9 7.5 M5 9v11h5v-6h4v6h5V9'],
  ['about', 'About', 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2'],
  ['education', 'Education', 'm2 9 10-5 10 5-10 5z M6 11v5q6 5 12 0v-5 M22 9v6'],
  ['experience', 'Experience', 'M3 8h18v12H3z M8 8V5h8v3 M3 12q9 5 18 0 M12 13v2'],
  ['work', 'Projects', 'M3 6h7l2 3h9v11H3z'],
  ['skills', 'Skills', 'm7 7-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16'],
  ['certificates', 'Certifications', 'M17 9a5 5 0 1 1-10 0 5 5 0 0 1 10 0 M8 13l-2 8 6-3 6 3-2-8'],
  ['contact', 'Contact', 'M3 5h18v14H3z m0 1 9 7 9-7'],
];

function Icon({ path }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>;
}

export default function Navigation({ cvUrl }) {
  const [active, setActive] = useState(0);
  const [horizontal, setHorizontal] = useState(false);
  const [open, setOpen] = useState(false);
  const [intro, setIntro] = useState(true);
  const [hover, setHover] = useState(false);
  const [preview, setPreview] = useState(null);
  const menu = useRef(null);
  const rail = useRef(null);
  const gesture = useRef(null);
  const suppressClick = useRef(false);
  const navigationTimer = useRef(null);
  const leaveTimer = useRef(null);
  const expanded = horizontal || intro || open || hover || preview !== null;

  useEffect(() => {
    const mobile = matchMedia('(max-width: 860px), (max-width: 960px) and (max-height: 520px)');
    const sync = () => setHorizontal(mobile.matches);
    sync();
    mobile.addEventListener('change', sync);
    const timer = setTimeout(() => setIntro(false), 1750);
    return () => {
      mobile.removeEventListener('change', sync);
      clearTimeout(timer);
      clearTimeout(leaveTimer.current);
    };
  }, []);

  function close() {
    setOpen(false);
    setIntro(false);
    setHover(false);
  }

  useEffect(() => {
    const targets = sections.map(([id]) => document.getElementById(id));
    function update() {
      if (navigationTimer.current !== null) return;
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const index = targets.findLastIndex(section => section?.getBoundingClientRect().top <= Math.max(102, innerHeight * .32));
      setActive(bottom ? targets.length - 1 : Math.max(0, index));
    }
    function resumeTracking() {
      if (navigationTimer.current === null) return;
      clearTimeout(navigationTimer.current);
      navigationTimer.current = null;
      update();
    }
    function onScroll() {
      if (navigationTimer.current === null) return update();
      clearTimeout(navigationTimer.current);
      navigationTimer.current = setTimeout(resumeTracking, 150);
    }
    update();
    const observer = new ResizeObserver(update);
    targets.forEach(section => section && observer.observe(section));
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', resumeTracking, { passive: true });
    window.addEventListener('touchstart', resumeTracking, { passive: true });
    window.addEventListener('keydown', resumeTracking);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      clearTimeout(navigationTimer.current);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', resumeTracking);
      window.removeEventListener('touchstart', resumeTracking);
      window.removeEventListener('keydown', resumeTracking);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    if (horizontal || !expanded) return;
    function outside(event) {
      if (!rail.current.contains(event.target) && !menu.current.contains(event.target)) close();
    }
    function escape(event) {
      if (event.key === 'Escape') {
        close();
        menu.current.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [expanded, horizontal]);

  function start(event) {
    if (!event.isPrimary || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    suppressClick.current = false;
    gesture.current = { id: event.pointerId, start: horizontal ? event.clientX : event.clientY, index: null };
    event.target.closest('a')?.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const coordinate = horizontal ? event.clientX : event.clientY;
    if (drag.index === null && Math.abs(coordinate - drag.start) < 6) return;
    const list = event.currentTarget.getBoundingClientRect();
    const size = (horizontal ? list.width : list.height) / sections.length;
    const offset = coordinate - (horizontal ? list.left : list.top);
    const position = Math.max(0, Math.min(sections.length - 1, offset / size - .5));
    drag.index = Math.round(position);
    setPreview(position);
  }

  function finish(event) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    setPreview(null);
    if (drag.index !== null && event.type === 'pointerup') {
      suppressClick.current = true;
      rail.current.querySelectorAll('a')[drag.index].click();
    }
  }

  const selected = preview === null ? active : Math.round(preview);
  return <>
    <header className="site-bar">
      <div className="bar-inner">
        <a className="brand" href="#home" aria-label="Reski, beranda">
          {Array.from('Reski', (letter, i) =>
            <span key={i} aria-hidden="true" style={{ '--letter': i }}>{letter}</span>
          )}
        </a>
        <a className="cv-link" href={cvUrl}>Download CV <Icon path="M12 3v12 m-5-5 5 5 5-5 M4 16v4h16v-4" /></a>
      </div>
    </header>
    <div className="nav-dock" data-open={expanded} data-intro={intro}
      onPointerEnter={event => {
        if (horizontal || event.pointerType !== 'mouse') return;
        clearTimeout(leaveTimer.current);
        setHover(true);
      }}
      onPointerLeave={() => {
        leaveTimer.current = setTimeout(() => setHover(false), 200);
      }}>
      <button className="menu-toggle" type="button" ref={menu} aria-controls="section-nav"
        aria-label={'Buka navigasi, bagian aktif ' + sections[active][1]} aria-expanded={expanded}
        tabIndex={expanded ? -1 : 0}
        onClick={() => {
          setOpen(true);
          requestAnimationFrame(() => rail.current?.querySelector('[aria-current]')?.focus({ preventScroll: true }));
        }}>
        <Icon key={active} path={sections[active][2]} />
      </button>
    <nav ref={rail} id="section-nav" aria-label="Bagian portofolio" className="section-rail"
      inert={!expanded} onFocus={event => {
        if (!horizontal && event.target.matches(':focus-visible')) setOpen(true);
      }}>
      <div className="rail-list" style={{ '--position': preview ?? active }} data-dragging={preview !== null}
        onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
        onClickCapture={event => {
          if (event.detail && suppressClick.current) { event.preventDefault(); event.stopPropagation(); }
        }}>
        <span className="rail-marker" aria-hidden="true" />
        {sections.map(([id, label, path], index) =>
          <a key={id} href={'#' + id} style={{ '--step': index }} draggable={false} aria-current={active === index ? 'location' : undefined}
            data-selected={selected === index} aria-label={label} onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              close();
              // Keep the marker on its destination while the native anchor scroll crosses other sections.
              clearTimeout(navigationTimer.current);
              navigationTimer.current = setTimeout(() => { navigationTimer.current = null; }, 150);
              setActive(index);
              const section = document.getElementById(id);
              section.tabIndex = -1;
              section.focus({ preventScroll: true });
            }}>
            <Icon path={path}/>
          </a>
        )}
      </div>
    </nav>
    </div>
  </>;
}
