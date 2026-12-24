import React, { useEffect, useMemo, useRef } from 'react';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function IntroStatement({ statement, motion }) {
  const sectionRef = useRef(null);
  const wordsRef = useRef([]);
  const barRef = useRef(null);
  const textRef = useRef(null);

  const tokens = useMemo(() => statement.split(/(\s+)/), [statement]);

  useEffect(() => {
    const section = sectionRef.current;
    const bar = barRef.current;
    if (!section || !bar) return;

    let queued = false;

    const update = () => {
      queued = false;
      const vh = window.innerHeight;
      const r = section.getBoundingClientRect();
      // No celular a seção começa antes, escondida atrás da cena 3D: esse trecho não conta
      const lead = (parseFloat(getComputedStyle(section).getPropertyValue('--lead')) || 0) * vh * 0.01;
      const p = motion ? clamp((-r.top - lead) / Math.max(1, r.height - vh - lead), 0, 1) : 1;
      const wordEls = wordsRef.current.filter(Boolean);
      const k = clamp(p / 0.72, 0, 1) * (wordEls.length + 1);
      wordEls.forEach((w, i) => {
        const o = clamp(k - i, 0, 1);
        w.style.opacity = motion ? (0.14 + o * 0.86).toFixed(3) : '1';
      });
      bar.style.setProperty('--p', p.toFixed(3));
      // A frase vem de longe, enche a tela e atravessa a câmera no fim
      const near = clamp((p - 0.84) / 0.16, 0, 1);
      const text = textRef.current;
      text.style.transform = motion ? `scale(${(0.8 + p * 0.24 + near * near * 3.2).toFixed(4)})` : '';
      text.style.opacity = motion ? clamp(1 - near * 1.35, 0, 1).toFixed(3) : '';
    };

    const queue = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();

    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [motion, tokens]);

  let wordIdx = 0;

  return (
    <section className="intro" id="intro" ref={sectionRef} aria-label="Introduction">
      <div className="intro-pin">
        <p className="statement" ref={textRef}>
          {tokens.map((part, idx) => {
            if (/^\s+$/.test(part)) return part;
            const currentIdx = wordIdx++;
            return (
              <span
                key={`${idx}-${part}`}
                className="w"
                ref={(el) => {
                  wordsRef.current[currentIdx] = el;
                }}
              >
                {part}
              </span>
            );
          })}
        </p>
        <span className="progress" ref={barRef} aria-hidden="true">
          <i />
        </span>
      </div>
    </section>
  );
}
