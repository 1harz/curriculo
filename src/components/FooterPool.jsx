import React, { useEffect, useRef, useState } from 'react';
import { createInkSimulation } from '../lib/inkEngine';
import { enqueue } from '../lib/warmup';
import { RollText } from './RollText';
import { MagneticPill } from './MagneticPill';
import { CONTACT } from '../data/content';

export function FooterPool({
  copy,
  lang,
  motion,
  dark,
  onNavigate,
  onEmitDrop,
  poolRef,
  onOpenContact,
}) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const simRef = useRef(null);
  const [round, setRound] = useState(0);
  const [hintGone, setHintGone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    let sim = null;
    const cancel = enqueue(1, async () => {
      sim = createInkSimulation(
        canvas,
        host,
        [
          [0.22, 0.7, 0.9, 0.003, -0.003],
          [0.8, 0.3, 0.8, -0.004, 0.002],
          [0.5, 0.12, 0.6, 0, 0.003],
        ],
        {
          onInteract: () => {
            setTimeout(() => setHintGone(true), 2400);
          },
          onDrop: (nx, ny) => {
            onEmitDrop?.('foot', nx, ny);
          },
          onRestored: () => setRound((n) => n + 1),
        }
      );
      simRef.current = sim;
      if (poolRef) poolRef.current = sim;
    });

    return () => {
      cancel();
      sim?.destroy();
      simRef.current = null;
      if (poolRef) poolRef.current = null;
    };
  }, [onEmitDrop, poolRef, round]);

  useEffect(() => {
    simRef.current?.setMotion(motion);
  }, [motion]);

  useEffect(() => {
    simRef.current?.repaint();
  }, [dark]);

  // Footer display letters float away from cursor
  useEffect(() => {
    const pool = hostRef.current;
    if (!pool || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;

    let mx = -1e4;
    let my = -1e4;
    let raf = 0;

    function lift() {
      raf = 0;
      if (!motion) return;
      const L = pool.querySelectorAll('.foot-title .ch');
      if (!L.length) return;
      const fs = parseFloat(getComputedStyle(L[0]).fontSize);
      L.forEach((l) => {
        const b = l.getBoundingClientRect();
        const dx = b.left + b.width / 2 - mx;
        const dy = b.top + b.height / 2 - my;
        const d = Math.sqrt(dx * dx + dy * dy);
        const k = Math.exp((-d * d) / (fs * fs * 1.6));
        l.style.translate = `${((dx / (d + 1)) * k * fs * 0.08).toFixed(1)}px ${(-k * fs * 0.14).toFixed(1)}px`;
      });
    }

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!raf) raf = requestAnimationFrame(lift);
    };
    const onLeave = () => {
      mx = my = -1e4;
      if (!raf) raf = requestAnimationFrame(lift);
    };

    pool.addEventListener('pointermove', onMove, { passive: true });
    pool.addEventListener('pointerleave', onLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      pool.removeEventListener('pointermove', onMove);
      pool.removeEventListener('pointerleave', onLeave);
    };
  }, [motion]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopied(true);
      setCopyStatus(copy.footer.copyOk);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyStatus(copy.footer.copyFail);
    }
  };

  return (
    <footer className="pool" id="contact" ref={hostRef} aria-labelledby="contactTitle">
      <canvas ref={canvasRef} aria-hidden="true" data-cursor="small" />
      <div className="over">
        <div className="pool-top">
          <span className="name-stack" aria-hidden="true">
            <span>Raul</span>
            <span>Falluh</span>
          </span>
          <a
            className="top-link"
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#top');
            }}
          >
            <RollText>{copy.footer.backToTop}</RollText>
          </a>
        </div>

        <div className="foot-hero">
          <h2 className="foot-title" id="contactTitle">
            <span className="ft-wrap">
              <span className="ft-ln">
                <RollText>{copy.footer.title1}</RollText>
              </span>
              <span className="ft-ln">
                <RollText>{copy.footer.title2}</RollText>
              </span>
            </span>
          </h2>

          <div className="reach">
            <div className="reach-row">
              <span className="reach-k">{copy.footer.email}</span>
              <a className="reach-v" href={`mailto:${CONTACT.email}`}>
                {CONTACT.email}
              </a>
              <MagneticPill
                className="pill-sm reach-act"
                motion={motion}
                onClick={handleCopyEmail}
              >
                {copied ? copy.footer.copied : copy.footer.copy}
              </MagneticPill>
            </div>

            <div className="reach-row">
              <span className="reach-k">{copy.footer.whatsapp}</span>
              <a className="reach-v" href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer">
                {CONTACT.whatsappDisplay}
              </a>
              <MagneticPill
                as="a"
                href={CONTACT.whatsappUrl}
                target="_blank"
                className="pill-sm reach-act"
                motion={motion}
              >
                {copy.footer.open}
              </MagneticPill>
            </div>

            <div className="reach-row">
              <span className="reach-k">{copy.footer.studio}</span>
              <a className="reach-v" href={CONTACT.hrzStudioUrl} target="_blank" rel="noopener noreferrer">
                {CONTACT.hrzStudioLabel}
              </a>
              <MagneticPill
                as="a"
                href={CONTACT.hrzStudioUrl}
                target="_blank"
                className="pill-sm reach-act"
                motion={motion}
              >
                {copy.footer.open}
              </MagneticPill>
            </div>

            <div className="reach-row">
              <span className="reach-k">{copy.footer.profiles}</span>
              <div className="reach-multi">
                <a className="reach-v" href={CONTACT.linkedinUrl} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
                <span>·</span>
                <a className="reach-v" href={CONTACT.githubUrl} target="_blank" rel="noopener noreferrer">
                  GitHub (@1harz)
                </a>
              </div>
              <MagneticPill
                className="pill-sm reach-act"
                motion={motion}
                onClick={() => onOpenContact?.('')}
              >
                {copy.footer.directBtn}
              </MagneticPill>
            </div>

            <p className="copy-status" aria-live="polite">
              {copyStatus}
            </p>
          </div>
        </div>

        <div className="pool-foot">
          <span className="city">{CONTACT.city[lang]}</span>
          <span className={`hint ${hintGone ? 'gone' : ''}`.trim()} aria-hidden="true">
            <span className="hint-mouse">{copy.footer.hintMouse}</span>
            <span className="hint-touch">{copy.footer.hintTouch}</span>
          </span>
          <span className="foot-links">
            <span>© {new Date().getFullYear()} Raul Falluh</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
