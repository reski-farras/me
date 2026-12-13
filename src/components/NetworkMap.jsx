import { useEffect, useRef, useState } from 'react';
import { projects } from '../projects.js';
import { createSculpture } from './sculpture.js';

export default function NetworkMap() {
  const canvas = useRef(null);
  const engine = useRef(null);
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    engine.current = createSculpture(canvas.current);
    return () => engine.current.destroy();
  }, []);

  function choose(index) {
    setSelected(index);
    engine.current?.select(index);
  }

  function toggleMotion() {
    engine.current?.pause(!paused);
    setPaused(!paused);
  }

  const project = projects[selected];
  return <div className="sculpture">
    <div className="object-stage">
      <canvas ref={canvas} aria-label="Simpul tiga dimensi yang mengikuti gerakan kursor" />
    </div>
    <div className="sculpture-controls" role="group" aria-label="Pilih bentuk dan proyek">
      {projects.map((item, index) =>
        <button key={item.id} type="button" className={item.color} aria-pressed={selected === index}
          onClick={() => choose(index)}><i/>{item.protocol}</button>
      )}
      <button className="motion-toggle" type="button" onClick={toggleMotion}
        aria-label={paused ? 'Putar animasi' : 'Jeda animasi'}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={paused ? 'M4 2 14 8 4 14Z' : 'M4 3h3v10H4zM9 3h3v10H9z'}/>
        </svg>
      </button>
    </div>
    <a className="sculpture-link" aria-live="polite" href={'#' + project.id}>{project.title} ↘</a>
  </div>;
}
