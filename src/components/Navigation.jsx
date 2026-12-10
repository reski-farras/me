import { useEffect, useState } from 'react';
const links = [
  ['about', 'About'], ['work', 'Projects'], ['skills', 'Skills'],
  ['certificates', 'Certifications'], ['education', 'Education'],
  ['experience', 'Experience'], ['contact', 'Contact'],
];
export default function Navigation({cvUrl}) {
  const [open,setOpen] = useState(false);
  const [active,setActive] = useState('');
  useEffect(()=>{
    const update = () => {
      const seen = links.filter(([id]) => document.getElementById(id)?.getBoundingClientRect().top <= innerHeight * .48);
      setActive(seen.at(-1)?.[0] || '');
    };
    update();
    window.addEventListener('scroll',update,{passive:true});
    return () => window.removeEventListener('scroll',update);
  },[]);
  return <header><nav className="wrapper"><a className="brand" href="#home" onClick={()=>setOpen(false)} aria-label="Reski Farras, beranda"><span className="logomark" aria-hidden="true"><i/><i/><i/><i/></span>Reski Farras<span className="stop">.</span></a>
    <button type="button" className="toggle" aria-expanded={open} aria-controls="navlinks" onClick={()=>setOpen(!open)}>{open?'Tutup ×':'Menu ☰'}</button>
    <div id="navlinks" className={open?'links opened':'links'}>{links.map(([id,label])=><a key={id} aria-current={active===id?'location':undefined} href={'#'+id} onClick={()=>setOpen(false)}>{label}</a>)}<a className="cv" href={cvUrl}>Download CV ↓</a></div>
  </nav></header>;
}
