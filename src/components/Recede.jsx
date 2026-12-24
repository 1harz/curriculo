import React, { useEffect, useRef } from 'react';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Ao sair da tela a seção recua para o fundo, e a próxima passa por cima dela */
export function Recede({ motion, children }) {
  const wrapRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    const inner = innerRef.current;
    if (!motion) {
      inner.style.cssText = '';
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = wrapRef.current.getBoundingClientRect();
      const p = clamp((vh - r.bottom) / vh);
      // Avisa antes: criar a camada bem na hora do movimento deixava pedaços em branco no iPhone
      inner.style.willChange = p < 1 && r.bottom < vh * 1.6 ? 'transform, opacity' : '';
      if (p <= 0 || p >= 1) {
        inner.style.transform = '';
        inner.style.opacity = '';
        return;
      }
      inner.style.transformOrigin = `50% ${r.height - vh * 0.5}px`;
      inner.style.transform = `translate3d(0, ${(p * 55).toFixed(2)}vh, 0) scale(${(1 - p * 0.22).toFixed(4)})`;
      inner.style.opacity = (1 - p * 0.85).toFixed(3);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [motion]);

  return (
    <div className="recede" ref={wrapRef}>
      <div ref={innerRef}>{children}</div>
    </div>
  );
}
