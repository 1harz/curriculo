import React, { useEffect, useRef, useState } from 'react';
import { AREAS } from './story/areas';
import { Recede } from './Recede';
import { RollText } from './RollText';
import { OtherProjects } from './OtherProjects';

export function CapabilitiesAndTimeline({ copy, motion }) {
  const [openCap, setOpenCap] = useState(0);
  const [hoverTag, setHoverTag] = useState({ visible: false, text: '', x: 0, y: 0 });

  const lineRef = useRef(null);
  // Do mais antigo para o atual, para a ordem ficar óbvia
  const items = [...copy.experience.items].reverse();
  const N = items.length;

  // Os cartões saem de uma pilha quando a linha do tempo aparece
  useEffect(() => {
    const el = lineRef.current;
    if (!el || !motion) return;
    el.classList.add('wait');
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.remove('wait');
        io.disconnect();
      },
      // No celular a lista é bem mais alta que a tela: esperar 20% dela deixava um vazio no lugar
      window.matchMedia('(max-width: 1100px)').matches ? { threshold: 0 } : { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [motion]);

  const handleCapMove = (e, tag) => {
    if (!motion || e.pointerType === 'touch') return;
    setHoverTag({ visible: true, text: tag, x: e.clientX, y: e.clientY });
  };

  return (
    <>
      <OtherProjects copy={copy} motion={motion} />

      {/* Quem sou eu e o que desenvolvo */}
      {copy.capabilities && (
      <Recede motion={motion}>
      <section className="cap-sec" id="capabilities" aria-labelledby="capTitle">
        <div className="wrap">
          <div className="sec-head">
            <p className="label">{copy.capabilities.label}</p>
            <h2 className="sec-title long" id="capTitle">
              {copy.capabilities.heading}
            </h2>
            <div className="cap-bio">
              {copy.capabilities.bio.map((text) => (
                <p key={text.slice(0, 24)}>{text}</p>
              ))}
            </div>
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
                      <ul className="cap-practices">
                        {grp.practices.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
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

      {/* Trajetória: tudo numa tela, em ordem */}
      <section className="exp-sec" id="experience" aria-labelledby="expTitle">
        <div className="wrap">
          <div className="metrics-strip">
            {copy.experience.metrics.map((m, i) => (
              <div key={i} className="metric-cell">
                <strong className="metric-val">{m.value}</strong>
                <span className="metric-lbl">{m.label}</span>
              </div>
            ))}
          </div>

          <div className="exp-head">
            <div>
              <p className="label">{copy.experience.label}</p>
              <h2 className="exp-title" id="expTitle">
                {copy.experience.heading}
              </h2>
            </div>
            <p className="sec-lead">{copy.experience.lead}</p>
          </div>

          <ol className="exp-line" ref={lineRef} style={{ '--n': N, '--mid': (N - 1) / 2 }}>
            {items.map((item, idx) => (
              <li key={`${item.period}-${item.org}`} className="exp-item" style={{ '--i': idx }}>
                <span className="exp-mark" aria-hidden="true">{String(idx + 1).padStart(2, '0')}</span>
                <article className="exp-card">
                  <i className="exp-bg" style={{ '--c1': AREAS[idx % AREAS.length].colors[0], '--c2': AREAS[idx % AREAS.length].colors[1] }} aria-hidden="true" />
                  <div className="exp-card-top">
                    <span>{item.period}</span>
                    <span className="tl-badge">{item.badge}</span>
                  </div>
                  <h3>{item.role}</h3>
                  <p className="exp-org">{item.org}</p>
                  <p className="exp-sum">{item.summary}</p>
                  <p className="exp-det">{item.details}</p>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
