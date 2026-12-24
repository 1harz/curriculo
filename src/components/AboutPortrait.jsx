import React, { useEffect, useRef, useState } from 'react';
import { createInkSimulation } from '../lib/inkEngine';
import { enqueue, within } from '../lib/warmup';
import { MagneticPill } from './MagneticPill';
import { CONTACT } from '../data/content';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function AboutPortrait({ copy, motion, dark }) {
  const sectionRef = useRef(null);
  const helloRef = useRef(null);
  const portraitRef = useRef(null);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const simRef = useRef(null);
  const [glOn, setGlOn] = useState(false);
  const [round, setRound] = useState(0);

  // Darkroom developing ink portrait
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = portraitRef.current;
    const img = imgRef.current;
    if (!canvas || !host || !img) return;

    let sim = null;
    const cancel = enqueue(1, async (step) => {
      await within(img.decode(), 6000);
      await step(0.5);
      sim = createInkSimulation(
        canvas,
        host,
        [
          [0.42, 0.62, 1.2, 0.001, -0.001],
          [0.6, 0.42, 1.0, -0.001, 0.001],
          [0.48, 0.3, 0.8, 0, 0.001],
        ],
        {
          targetImg: img,
          pull: 0.012,
          flow: 0.45,
          auto: false,
          stir: -1.4,
          decay: 1,
          radius: 3.2,
          push: 2.6,
          sim: 0.6,
          // Já chega meio revelada; o resto se revela na frente de quem está vendo
          settle: 260,
          onLost: () => setGlOn(false),
          onRestored: () => setRound((n) => n + 1),
        }
      );
      if (sim) {
        simRef.current = sim;
        setGlOn(true);
      }
    });

    return () => {
      cancel();
      sim?.destroy();
      simRef.current = null;
    };
  }, [round]);

  useEffect(() => {
    simRef.current?.setMotion(motion);
  }, [motion]);

  useEffect(() => {
    simRef.current?.repaint();
  }, [dark]);

  // Sliding split-hello on scroll
  useEffect(() => {
    const sec = sectionRef.current;
    const hello = helloRef.current;
    if (!sec || !hello) return;

    let raf = 0;
    let near = false;
    function tick() {
      raf = requestAnimationFrame(tick);
      if (!near) return;
      if (!motion) {
        hello.style.setProperty('--s', '0');
        return;
      }
      const r = sec.getBoundingClientRect();
      const t = clamp((window.innerHeight - r.top) / (window.innerHeight + r.height * 0.5), 0, 1);
      hello.style.setProperty('--s', (1 - sm(0, 0.75, t)).toFixed(4));
    }
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => (near = e.isIntersecting), { rootMargin: '10% 0px' });
    io.observe(sec);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [motion]);

  return (
    <section className="about" id="about" ref={sectionRef} aria-labelledby="aboutTitle">
      <div className="wrap">
        <p className="label ab-top">{copy.about.label}</p>
        <div className="ab-stage">
          <h2
            className="ab-hello"
            id="aboutTitle"
            ref={helloRef}
            aria-label={`${copy.about.hello1} ${copy.about.hello2}`}
          >
            <span className="l1" aria-hidden="true">
              {copy.about.hello1}
            </span>
            <span className="l2" aria-hidden="true">
              {copy.about.hello2}
            </span>
          </h2>

          <figure className="portrait-col">
            <div className={`portrait ${glOn ? 'gl' : ''}`.trim()} ref={portraitRef} data-cursor="small">
              <img
                ref={imgRef}
                src="./images/perfil.webp"
                alt={copy.about.portraitAlt}
                draggable="false"
              />
              <canvas ref={canvasRef} aria-hidden="true" />
            </div>
            <figcaption className="portrait-cap">
              <span className="t-mouse">{copy.about.capMouse}</span>
              <span className="t-touch">
                <span className="t-ink">{copy.about.capTouchInk}</span>
                <span className="t-dark">{copy.about.capTouchDark}</span>
              </span>
            </figcaption>
          </figure>
        </div>

        <div className="ab-copy">
          <p className="ab-lead">{copy.about.lead}</p>
          <div className="ab-side">
            <p>{copy.about.side1}</p>
            <p>{copy.about.side2}</p>
            <div className="ab-acts">
              <MagneticPill as="a" href={CONTACT.hrzStudioUrl} target="_blank" motion={motion}>
                {copy.about.ctaStudio} <i aria-hidden="true">↗</i>
              </MagneticPill>
              <MagneticPill as="a" href={CONTACT.githubUrl} target="_blank" motion={motion}>
                {copy.about.ctaGithub} <i aria-hidden="true">↗</i>
              </MagneticPill>
              <MagneticPill as="a" href={CONTACT.linkedinUrl} target="_blank" motion={motion}>
                {copy.about.ctaLinkedin} <i aria-hidden="true">↗</i>
              </MagneticPill>
              <MagneticPill as="a" href={CONTACT.whatsappUrl} target="_blank" motion={motion}>
                {copy.about.ctaWhatsapp} <i aria-hidden="true">↗</i>
              </MagneticPill>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
