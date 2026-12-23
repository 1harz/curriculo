import React, { useEffect, useRef, useState } from 'react';
import { AREAS } from './story/areas';
import { Recede } from './Recede';
import { RollText } from './RollText';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function CapabilitiesAndTimeline({ copy, motion }) {
  const [openCap, setOpenCap] = useState(0);
  const [hoverTag, setHoverTag] = useState({ visible: false, text: '', x: 0, y: 0 });

  const capRef = useRef(null);
  const stageRef = useRef(null);
  const tlLineRef = useRef(null);
  const tlCardsRef = useRef([]);
  const items = copy.experience.items;
  const N = items.length;

  // Os cartões vêm do fundo; o da frente atravessa a câmera e abre espaço para o próximo
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (!motion) {
      tlCardsRef.current.forEach((el) => el && (el.style.cssText = ''));
      return;
    }
    let raf = 0;
    let s = null;
    let last = performance.now();
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const r = stage.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.top > vh || r.bottom < 0) return;
      const raw = clamp(-r.top / (r.height - vh), 0, 1) * (N - 1 + 0.35) - 0.12;
      const at = Math.floor(Math.max(0, raw));
      const f = Math.max(0, raw) - at;
      // Cada cartão fica parado um tempo antes de passar
      const g = clamp((f - 0.34) / 0.66, 0, 1);
      const target = Math.min(N - 1, at + g * g * (3 - 2 * g));
      s = s === null || Math.abs(target - s) > 1.5 ? target : s + (target - s) * (1 - Math.exp(-dt * 9));
      tlLineRef.current?.style.setProperty('--tl-p', (s / (N - 1)).toFixed(3));
      tlCardsRef.current.forEach((el, i) => {
        if (!el) return;
        const d = i - s;
        const show = d > -0.98 && d < 3.6;
        el.style.visibility = show ? 'visible' : 'hidden';
        if (!show) return;
        const past = Math.max(0, -d);
        const depth = Math.max(0, d);
        el.style.transform = `translate3d(${(-past * past * 46).toFixed(2)}%, ${(-depth * 13 + past * past * 46).toFixed(2)}%, ${(-depth * 230 + past * 620).toFixed(1)}px) rotateX(${(-past * 16).toFixed(2)}deg) rotateZ(${(-past * 5).toFixed(2)}deg)`;
        el.style.opacity = (d < 0 ? clamp((0.95 - past) * 3, 0, 1) : clamp(3.5 - depth, 0, 1)).toFixed(3);
        el.style.setProperty('--dim', clamp(depth * 0.3, 0, 0.75).toFixed(3));
        el.style.zIndex = N - i;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [motion, N]);

  const handleCapMove = (e, tag) => {
    if (!motion || e.pointerType === 'touch') return;
    setHoverTag({ visible: true, text: tag, x: e.clientX, y: e.clientY });
  };

  return (
    <>
      {/* Capabilities & Infrastructure Matrix */}
      {copy.capabilities && (
      <Recede motion={motion}>
      <section className="cap-sec" id="capabilities" ref={capRef} aria-labelledby="capTitle">
        <div className="wrap">
          <div className="sec-head">
            <p className="label">{copy.capabilities.label}</p>
            <h2 className="sec-title" id="capTitle">
              {copy.capabilities.heading}
            </h2>
            <p className="sec-lead">{copy.capabilities.lead}</p>
          </div>

          <div
            className="cap-list"
            onPointerLeave={() => setHoverTag((h) => ({ ...h, visible: false }))}
          >
            {copy.capabilities.groups.map((grp, idx) => {
              const isOpen = openCap === idx;
              return (
                <div
                  key={grp.index}
                  className={`cap-row ${isOpen ? 'open' : ''}`.trim()}
                  onPointerMove={(e) => handleCapMove(e, grp.tag)}
                >
                  <button
                    type="button"
                    className="cap-trigger"
                    aria-expanded={isOpen ? 'true' : 'false'}
                    onClick={() => setOpenCap(isOpen ? -1 : idx)}
                  >
                    <span className="cap-idx">{grp.index}</span>
                    <span className="cap-name">
                      <RollText>{grp.title}</RollText>
                    </span>
                    <span className="cap-tag">{grp.tag}</span>
                    <span className="cap-plus" aria-hidden="true">
                      <i />
                      <i />
                    </span>
                  </button>

                  <div className="cap-body">
                    <div className="cap-body-inner">
                      <p className="cap-summary">{grp.summary}</p>
                      <div className="cap-chips">
                        {grp.items.map((item) => (
                          <span key={item} className="tag-chip">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating mouse-follow capability tag pill */}
        <div
          className={`cap-float ${hoverTag.visible ? 'on' : ''}`.trim()}
          style={{
            transform: `translate3d(${hoverTag.x + 22}px, ${hoverTag.y - 18}px, 0)`,
          }}
          aria-hidden="true"
        >
          {hoverTag.text}
        </div>
      </section>
      </Recede>
      )}

      {/* Trajetória: pilha de cartões em profundidade */}
      <section className={`exp-sec ${motion ? 'deep' : ''}`.trim()} id="experience" aria-labelledby="expTitle">
        <div className="wrap">
          <div className="metrics-strip">
            {copy.experience.metrics.map((m, i) => (
              <div key={i} className="metric-cell">
                <strong className="metric-val">{m.value}</strong>
                <span className="metric-lbl">{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="exp-stage" ref={stageRef} style={{ '--n': N }}>
          <div className="exp-pin wrap">
            <div className="exp-side">
              <p className="label">{copy.experience.label}</p>
              <h2 className="exp-title" id="expTitle">
                {copy.experience.heading}
              </h2>
              <p className="sec-lead">{copy.experience.lead}</p>
              <div className="tl-meter" ref={tlLineRef} aria-hidden="true">
                <span className="tl-track">
                  <i />
                </span>
              </div>
            </div>

            <ol className="exp-deck">
              {items.map((item, idx) => (
                <li key={`${item.period}-${item.org}`} className="exp-card" ref={(el) => (tlCardsRef.current[idx] = el)}>
                  <i className="exp-bg" style={{ '--c1': AREAS[idx % AREAS.length].colors[0], '--c2': AREAS[idx % AREAS.length].colors[1] }} aria-hidden="true" />
                  <div className="exp-card-top">
                    <span>{item.period}</span>
                    <span className="tl-badge">{item.badge}</span>
                  </div>
                  <h3>{item.role}</h3>
                  <p className="exp-org">{item.org}</p>
                  <p className="exp-sum">{item.summary}</p>
                  <p className="exp-det">{item.details}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
