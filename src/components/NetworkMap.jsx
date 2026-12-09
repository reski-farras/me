import { useEffect,useRef,useState } from 'react';
import {projects} from '../projects.js';
import {createSculpture} from './sculpture.js';

export default function NetworkMap(){
  const canvas=useRef(null),engine=useRef(null);
  const [selected,setSelected]=useState(0);
  useEffect(()=>{engine.current=createSculpture(canvas.current);return ()=>engine.current.destroy();},[]);
  function choose(i){setSelected(i);engine.current?.select(i);}
  const p=projects[selected];
  return <div className="sculpture">
    <canvas ref={canvas} aria-label="Sculpture tiga dimensi yang merespons gerakan pointer" />
    <div className="sculpture-controls" aria-label="Pilih bentuk dan proyek">
      {projects.map((item,i)=><button key={item.id} className={item.color} aria-pressed={selected===i} onClick={()=>choose(i)}><i/>{item.protocol}</button>)}
    </div>
    <a className="sculpture-link" aria-live="polite" href={'#'+p.id}>{p.title} ↘</a>
  </div>;
}
