import React, { useEffect, useRef, useState } from 'react';

export function InkLoader({ copy, onDone }) {
  const [visible, setVisible] = useState(() => {
    if (document.documentElement.classList.contains('still')) return false;
    try {
      return sessionStorage.getItem('rf-loaded') !== '1';
    } catch {
      return true;
    }
  });
  const [phase, setPhase] = useState('');
  const numRef = useRef(null);
  const groupRef = useRef(null);
  // onDone muda a cada render do App; guardado em ref para não reiniciar o carregamento
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!visible) {
      doneRef.current?.();
      return;
    }
    const root = document.documentElement;
    root.classList.add('loading');

    const g = groupRef.current;
    const NS = 'http://www.w3.org/2000/svg';
    const drops = [];
    if (g) {
      g.innerHTML = '';
      for (let i = 0; i < 7; i++) {
        const c = document.createElementNS(NS, 'circle');
        g.appendChild(c);
        drops.push({
          el: c,
          a: (i / 7) * 6.283,
          s: 0.6 + Math.random() * 0.9,
          o: 18 + Math.random() * 22,
          r: 6 + Math.random() * 8,
        });
      }
    }

    const start = performance.now();
    let loaded = document.readyState === 'complete';
    let shown = 0;
    let done = false;
    let flood = 0;
    let gone = false;
    let raf = 0;

    const markLoaded = () => {
      loaded = true;
    };
    window.addEventListener('load', markLoaded);
    const fallbackTimer = setTimeout(markLoaded, 1600);
    let liftTimer = 0;
    let removeTimer = 0;

    let lastF = performance.now();

    function finish() {
      try {
        sessionStorage.setItem('rf-loaded', '1');
      } catch {}
      setPhase('flood');
      liftTimer = setTimeout(() => {
        setPhase('flood lift');
        root.classList.remove('loading');
        doneRef.current?.();
        removeTimer = setTimeout(() => {
          gone = true;
          setVisible(false);
        }, 850);
      }, 360);
    }

    function frame() {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastF) / 1000) * 60;
      lastF = now;
      const t = (now - start) / 1000;
      const goal = loaded && t > 0.45 ? 100 : Math.min(88, 100 * (1 - Math.exp(-t * 1.1)));
      shown += (goal - shown) * (1 - Math.pow(1 - (loaded ? 0.22 : 0.08), dt));
      if (goal === 100 && shown > 98.5) shown = 100;
      if (numRef.current) numRef.current.textContent = String(Math.floor(shown));
      const p = shown / 100;
      if (shown === 100 && !done) {
        done = true;
        finish();
      }
      if (done) flood = Math.min(1, flood + 0.058 * dt);
      drops.forEach((d, k) => {
        const ang = d.a + t * d.s * (k % 2 ? -1 : 1);
        const orbit = d.o * (1 - p * 0.75) + Math.sin(t * 2 + k) * 4;
        d.el.setAttribute('cx', (Math.cos(ang) * orbit).toFixed(2));
        d.el.setAttribute('cy', (Math.sin(ang) * orbit).toFixed(2));
        d.el.setAttribute('r', (d.r * (0.35 + p * 1.6) + flood * flood * 440).toFixed(2));
      });
      if (!gone) raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      clearTimeout(fallbackTimer);
      clearTimeout(liftTimer);
      clearTimeout(removeTimer);
      window.removeEventListener('load', markLoaded);
      root.classList.remove('loading');
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div className={`loader ${phase}`.trim()} aria-hidden="true">
      <p className="ld-name">
        <span>Raul</span>
        <span>Falluh</span>
      </p>
      <svg className="ld-blob" viewBox="-100 -100 200 200">
        <defs>
          <filter id="ldGoo" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
          </filter>
          <filter id="ldGlitF" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
            <feColorMatrix
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feFlood floodColor="#221E19" result="base" />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="1.4"
              numOctaves="1"
              seed="2"
              result="n"
            >
              <animate
                attributeName="seed"
                values="2;7;13;19;29;41"
                dur="0.7s"
                calcMode="discrete"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feColorMatrix
              in="n"
              values="0 0 0 0 .98  0 0 0 0 .88  0 0 0 0 .68  9 0 0 0 -5.3"
              result="dots"
            />
            <feComposite in="dots" in2="base" operator="over" />
            <feComposite in2="goo" operator="in" />
          </filter>
        </defs>
        <g filter="url(#ldGoo)" id="ldDrops" ref={groupRef} />
      </svg>
      <p className="ld-count">
        <span ref={numRef}>0</span>
      </p>
      <p className="ld-note">
        <span className="t-ink">{copy.ink}</span>
        <span className="t-dark">{copy.dark}</span>
      </p>
    </div>
  );
}
