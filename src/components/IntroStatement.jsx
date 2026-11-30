import React, { useEffect, useMemo, useRef } from 'react';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function IntroStatement({ statement, motion }) {
  const sectionRef = useRef(null);
  const wordsRef = useRef([]);
  const barRef = useRef(null);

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
      const p = motion ? clamp(-r.top / Math.max(1, r.height - vh), 0, 1) : 1;
      const wordEls = wordsRef.current.filter(Boolean);
      const k = clamp(p / 0.82, 0, 1) * (wordEls.length + 1);
      wordEls.forEach((w, i) => {
        const o = clamp(k - i, 0, 1);
        w.style.opacity = motion ? (0.14 + o * 0.86).toFixed(3) : '1';
      });
      bar.style.setProperty('--p', p.toFixed(3));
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
        <p className="statement">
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
