import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const polar = (radius, angle) => [300 + radius * Math.cos(angle), 300 + radius * Math.sin(angle)];
const rayCount = 24;
const rayAngle = (i) => (i + .5) * Math.PI * 2 / rayCount - Math.PI / 2;
const rayLength = (i) => i % 2 === 0 ? 158 : 134;

export function Wheel({ onSelect = () => {}, selected = null }) {
  const wheelRef = useRef(null);
  const raysRef = useRef([]);
  useEffect(() => {
    let pointer = null;
    let frame;
    let lastTime = 0;
    const rays = Array.from({ length: rayCount }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    const move = (event) => { pointer = { x: event.clientX, y: event.clientY }; };
    const leave = () => { pointer = null; };
    const animate = (time) => {
      const step = lastTime ? Math.min((time - lastTime) / 16.67, 2) : 1;
      lastTime = time;
      const rect = wheelRef.current.getBoundingClientRect();
      const mouse = pointer && { x: (pointer.x - rect.left) / rect.width * 600, y: (pointer.y - rect.top) / rect.height * 600 };
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      rays.forEach((ray, i) => {
        const angle = rayAngle(i);
        const length = rayLength(i);
        const [tipX, tipY] = polar(length, angle);
        const dx = mouse ? mouse.x - tipX : 0;
        const dy = mouse ? mouse.y - tipY : 0;
        const distance = Math.hypot(dx, dy);
        const influence = mouse && !reduced ? Math.exp(-distance / 220) : 0;
        // Extend along the ray's own axis so its width and silhouette stay stable.
        const extension = influence * 42;
        const targetX = Math.cos(angle) * extension;
        const targetY = Math.sin(angle) * extension;
        ray.vx = (ray.vx + (targetX - ray.x) * .045 * step) * Math.pow(.84, step);
        ray.vy = (ray.vy + (targetY - ray.y) * .045 * step) * Math.pow(.84, step);
        ray.x += ray.vx * step;
        ray.y += ray.vy * step;
        const [baseX, baseY] = polar(64, angle);
        const [c1x, c1y] = polar(100, angle - .035);
        const [c2x, c2y] = polar(100, angle + .035);
        raysRef.current[i]?.setAttribute('d', `M ${baseX} ${baseY} Q ${c1x + ray.x * .45} ${c1y + ray.y * .45} ${tipX + ray.x} ${tipY + ray.y} Q ${c2x + ray.x * .45} ${c2y + ray.y * .45} ${baseX} ${baseY} Z`);
      });
      frame = requestAnimationFrame(animate);
    };
    window.addEventListener('pointermove', move);
    document.addEventListener('pointerleave', leave);
    frame = requestAnimationFrame(animate);
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); cancelAnimationFrame(frame); };
  }, []);
  return <div className="wheel" ref={wheelRef}>
    <svg viewBox="0 0 600 600" aria-label="Интерактивное колесо">
      <defs><linearGradient id="spark-trail" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff1c8" stopOpacity="0"/><stop offset="1" stopColor="#fff1c8" stopOpacity=".9"/></linearGradient></defs>
      {['M300 300 C 318 284 330 312 306 327 C 276 346 244 314 260 277 C 281 226 363 224 414 258 C 451 282 469 323 485 410', 'M300 300 C 282 316 270 288 294 273 C 324 254 356 286 340 323 C 319 374 237 376 186 342 C 149 318 131 277 115 190'].map((path, i) => <g className="birth-spark" key={i}>
        <g><path d="M -48 0 Q -23 -3 0 0 Q -23 3 -48 0" fill="url(#spark-trail)"/>
          {Array.from({ length: 8 }, (_, j) => <circle key={j} className="spark-particle" r={j % 3 === 0 ? 1.5 : .9} fill={j % 2 ? '#f7d88e' : '#fff8df'} style={{ '--particle-x': `${-14 - j * 5}px`, '--particle-y': `${(j % 2 ? 1 : -1) * (5 + j * 2)}px`, '--particle-delay': `${j * -.09}s` }} />)}
          <path className="spark-core" d="M 0 -7 Q 1 -1 7 0 Q 1 1 0 7 Q -1 1 -7 0 Q -1 -1 0 -7 Z" fill="#fff8df"/>
          <animateMotion path={path} begin=".364s" dur=".84s" rotate="auto" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".22 .55 .28 1" fill="freeze"/></g>
      </g>)}
      <g className="ring-traces" aria-hidden="true"><path pathLength="1" d="M 485 410 A 215 215 0 0 1 115 190"/><path pathLength="1" d="M 115 190 A 215 215 0 0 1 485 410"/></g>
      <circle className="ring" cx="300" cy="300" r="215" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <g key={i} className="spoke" transform={`rotate(${i * 45} 300 300)`}>
        <path d="M 300 236 Q 298.5 150 298.5 85 L 301.5 85 Q 301.5 150 300 236 Z"><animate attributeName="d" begin="1.645s" dur=".805s" fill="freeze" calcMode="spline" keySplines=".2 .75 .25 1;.25 .1 .3 1;.25 .1 .3 1" values="M 300 300 Q 299 300 298.5 300 L 301.5 300 Q 301 300 300 300 Z; M 300 300 Q 298.5 150 298.5 76 L 301.5 76 Q 301.5 150 300 300 Z; M 300 228 Q 298.5 150 298.5 88 L 301.5 88 Q 301.5 150 300 228 Z; M 300 236 Q 298.5 150 298.5 85 L 301.5 85 Q 301.5 150 300 236 Z" keyTimes="0;0.48;0.78;1" /></path>
        {i % 2 === 0 && <path d="M 298.5 85 L 300 0 L 301.5 85 Z" />}
      </g>)}
      <circle className="sun-center" cx="300" cy="300" r="64" />
      <g className="rays">
        {Array.from({ length: rayCount }, (_, i) => {
          const angle = rayAngle(i);
          const [x1, y1] = polar(64, angle);
          const [x2, y2] = polar(rayLength(i), angle);
          const [c1x, c1y] = polar(100, angle - .035);
          const [c2x, c2y] = polar(100, angle + .035);
          return <path ref={element => { raysRef.current[i] = element; }} key={i} d={`M ${x1} ${y1} Q ${c1x} ${c1y} ${x2} ${y2} Q ${c2x} ${c2y} ${x1} ${y1} Z`} />;
        })}
      </g>
      {[0,1,2,3,4,5,6,7].map(i => {
        const [x,y] = polar(215, i * Math.PI / 4 - Math.PI / 2);
        return <g key={i} className={`point ${selected === i ? 'selected' : ''}`} role="button" tabIndex="0" aria-label={`Точка ${i + 1}`} aria-pressed={selected === i} onClick={() => onSelect(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(i); } }}><circle className="hit" cx={x} cy={y} r="22"/><circle className="dot" cx={x} cy={y} r="10"/></g>;
      })}
    </svg>
  </div>;
}

function App() {
  const [selected, setSelected] = useState(null);
  const [phase, setPhase] = useState('enter');
  useEffect(() => {
    if (phase !== 'leaving') return;
    const timer = setTimeout(() => setPhase('complete'), 810);
    return () => clearTimeout(timer);
  }, [phase]);
  const submit = (event) => {
    event.preventDefault();
    setPhase('leaving');
  };
  return <main className="scene">
    {phase !== 'complete' ? <div className={`composition ${phase === 'leaving' ? 'is-leaving' : ''}`}>
      <div className="wheel-entrance"><Wheel selected={selected} onSelect={setSelected}/></div>
      <div className="login-entrance">
        <form className="login" onSubmit={submit} inert={phase === 'leaving' ? true : undefined}>
          <span className="login-kicker">Рады видеть вас</span>
          <h1>Добро пожаловать</h1>
          <label><span>Логин</span><input name="login" type="text" placeholder="Ваш логин" autoComplete="username" required /></label>
          <label><span>Пароль</span><input name="password" type="password" placeholder="Ваш пароль" autoComplete="current-password" required /></label>
          <button type="submit">Войти <span aria-hidden="true">↗</span></button>
        </form>
      </div>
    </div> : <div className="complete" role="status"><span className="complete-star" aria-hidden="true">✳</span><p>Добро пожаловать</p><button onClick={() => { setSelected(null); setPhase('enter'); }}>Начать заново</button></div>}
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
