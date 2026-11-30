import React, { useEffect, useRef } from 'react';

const CLICK_SEL = 'a,button,[role="button"],label,summary,select,.cap-row,.tl-item';
const TEXT_SEL = 'input,textarea,[contenteditable="true"]';

export function InkCursor() {
  const svgRef = useRef(null);
  const groupRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const root = document.documentElement;
    const svg = svgRef.current;
    const g = groupRef.current;
    if (!svg || !g) return;

    root.classList.add('ink-cur');

    const NS = 'http://www.w3.org/2000/svg';
    const N = 7;
    const drops = [];
    g.innerHTML = '';
    for (let i = 0; i < N; i++) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', '0');
      g.appendChild(c);
      drops.push({ el: c, x: -100, y: -100, base: 9 - i * 1.05 });
    }

    let mx = -100;
    let my = -100;
    let big = 0;
    let bigT = 0;
    let press = 0;
    let raf = 0;
    let seen = false;

    const still = () => root.classList.contains('still');

    function tick() {
      raf = 0;
      const calm = still();
      let moving = false;
      big += (bigT - big) * 0.18;
      press *= 0.86;
      drops.forEach((d, i) => {
        const tx = i ? drops[i - 1].x : mx;
        const ty = i ? drops[i - 1].y : my;
        const k = calm ? 1 : i ? 0.42 : 0.5;
        d.x += (tx - d.x) * k;
        d.y += (ty - d.y) * k;
        if (Math.abs(tx - d.x) > 0.1 || Math.abs(ty - d.y) > 0.1) moving = true;
        let r = d.base;
        if (i === 0) r += big * 18 + press * 8;
        else r *= 1 - Math.abs(big) * 0.5;
        if (calm && i) r = 0;
        d.el.setAttribute('cx', d.x.toFixed(1));
        d.el.setAttribute('cy', d.y.toFixed(1));
        d.el.setAttribute('r', Math.max(0, r).toFixed(2));
      });
      if (moving || Math.abs(bigT - big) > 0.01 || press > 0.01) {
        raf = requestAnimationFrame(tick);
      }
    }

    const onMove = (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      mx = e.clientX;
      my = e.clientY;
      if (!seen) {
        seen = true;
        drops.forEach((d) => {
          d.x = mx;
          d.y = my;
        });
      }
      svg.classList.add('on');
      const t = e.target;
      if (t && t.closest) {
        if (t.closest(TEXT_SEL)) {
          svg.classList.remove('on');
          return;
        }
        bigT = t.closest('[data-cursor="small"]') ? -0.34 : t.closest(CLICK_SEL) ? 1 : 0;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onDown = (e) => {
      if (e.pointerType === 'mouse') {
        press = 1;
        if (!raf) raf = requestAnimationFrame(tick);
      }
    };
    const onLeave = () => svg.classList.remove('on');
    const onEnter = () => {
      if (seen) svg.classList.add('on');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    window.addEventListener('blur', onLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      root.classList.remove('ink-cur');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      window.removeEventListener('blur', onLeave);
    };
  }, []);

  return (
    <svg ref={svgRef} className="ink-cursor" aria-hidden="true">
      <defs>
        <filter id="inkGoo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
          <feColorMatrix
            in="b"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"
          />
        </filter>
      </defs>
      <g ref={groupRef} filter="url(#inkGoo)" fill="#fff" />
    </svg>
  );
}
