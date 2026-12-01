import React, { useEffect, useRef, useState } from 'react';
import { RollText } from './RollText';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function CapabilitiesAndTimeline({ copy, motion }) {
  const [openCap, setOpenCap] = useState(0);
  const [openExp, setOpenExp] = useState(0);
  const [hoverTag, setHoverTag] = useState({ visible: false, text: '', x: 0, y: 0 });

  const capRef = useRef(null);
  const tlSectionRef = useRef(null);
  const tlLineRef = useRef(null);
  const tlCardsRef = useRef([]);

  // Scroll-scrubbed vertical ink timeline progress + active card tracking
  useEffect(() => {
    const sec = tlSectionRef.current;
    const line = tlLineRef.current;
    if (!sec || !line) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = motion ? clamp((vh * 0.55 - r.top) / Math.max(1, r.height - vh * 0.35), 0, 1) : 1;
      line.style.setProperty('--tl-p', p.toFixed(3));

      // Subtle scroll parallax reveal on cards
      tlCardsRef.current.forEach((el) => {
        if (!el) return;
        const cr = el.getBoundingClientRect();
        const inView = clamp((vh * 0.94 - cr.top) / (vh * 0.32), 0, 1);
        el.style.setProperty('--vis', motion ? inView.toFixed(3) : '1');
      });
    };

    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [motion, copy.experience.items.length]);

  const handleCapMove = (e, tag) => {
    if (!motion || e.pointerType === 'touch') return;
    setHoverTag({ visible: true, text: tag, x: e.clientX, y: e.clientY });
  };

  return (
    <>
      {/* Capabilities & Infrastructure Matrix */}
      {copy.capabilities && (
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
      )}

      {/* Scroll-Scrubbed Career & Academic Trajectory */}
      <section className="exp-sec" id="experience" ref={tlSectionRef} aria-labelledby="expTitle">
        <div className="wrap">
          <div className="metrics-strip">
            {copy.experience.metrics.map((m, i) => (
              <div key={i} className="metric-cell">
                <strong className="metric-val">{m.value}</strong>
                <span className="metric-lbl">{m.label}</span>
              </div>
            ))}
          </div>

          <div className="exp-grid">
            <div className="exp-sticky">
              <p className="label">{copy.experience.label}</p>
              <h2 className="sec-title" id="expTitle">
                {copy.experience.heading}
              </h2>
              <p className="sec-lead">{copy.experience.lead}</p>

              <div className="tl-meter" ref={tlLineRef} aria-hidden="true">
                <span className="tl-track">
                  <i />
                </span>
                <span className="meta">
                  01 — {String(copy.experience.items.length).padStart(2, '0')}
                </span>
              </div>
            </div>

            <ol className="tl-list">
              {copy.experience.items.map((item, idx) => {
                const isOpen = openExp === idx;
                return (
                  <li
                    key={`${item.period}-${item.org}`}
                    className={`tl-item ${isOpen ? 'open' : ''}`.trim()}
                    ref={(el) => {
                      tlCardsRef.current[idx] = el;
                    }}
                  >
                    <button
                      type="button"
                      className="tl-btn"
                      aria-expanded={isOpen ? 'true' : 'false'}
                      onClick={() => setOpenExp(isOpen ? -1 : idx)}
                    >
                      <div className="tl-top">
                        <span className="meta">{item.period}</span>
                        <span className="tl-badge">{item.badge}</span>
                      </div>
                      <h3 className="tl-role">{item.role}</h3>
                      <p className="tl-org">{item.org}</p>
                      <p className="tl-summary">{item.summary}</p>
                      <div className="tl-details">
                        <div>
                          <p>{item.details}</p>
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
