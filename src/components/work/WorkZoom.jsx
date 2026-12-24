import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createZoomStage } from './zoomStage';
import { enqueue } from '../../lib/warmup';
import { WorkList } from './WorkList';
import './work.css';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// Linha do tempo em alturas de tela
const WAIT = 0.12;
const ENTER = 1.35;
const SEG = 1.75;
const HOLD = 0.34;

// Uma palavra por linha, sem deixar "&" sozinho
const nameLines = (name) => name.replace(/ (\S) /g, ' $1\u00a0').split(' ');

/** Projetos em zoom infinito: cada um está dentro da foto do anterior */
export function WorkZoom({ copy, lang, motion, dark, onSelectProject, lenisRef }) {
  const items = copy.work.items;
  const N = items.length;
  const total = WAIT + ENTER + N * SEG;

  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const pageRef = useRef(null);
  const gateRef = useRef(null);
  const itemsRef = useRef([]);
  const railRef = useRef([]);
  const nextRef = useRef(null);
  const hudRef = useRef(null);
  const paperRef = useRef(new THREE.Color());
  const [active, setActive] = useState(-1);
  const [failed, setFailed] = useState(false);
  const on = motion && !failed;

  useEffect(() => {
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || (dark ? '#0F0F11' : '#E9E9E6');
    paperRef.current.setStyle(bg, THREE.LinearSRGBColorSpace);
  }, [dark]);

  useEffect(() => {
    if (!on) return;
    const root = rootRef.current;
    let stage = null;
    const fit = (st, W, H) => {
      const g = gateRef.current;
      st.resize(W, H, [g.offsetLeft / W, g.offsetTop / H, g.offsetWidth / W, g.offsetHeight / H]);
    };
    const cancel = enqueue(3, async (step) => {
      let made;
      try {
        made = createZoomStage(canvasRef.current, items);
      } catch (err) {
        console.warn('WebGL indisponível:', err);
        setFailed(true);
        return;
      }
      try {
        fit(made, window.innerWidth, canvasRef.current.clientHeight || window.innerHeight);
        await made.warm(step, paperRef.current);
      } catch (err) {
        made.destroy();
        throw err;
      }
      stage = made;
    });
    let raf = 0;
    let last = performance.now();
    let s = null;
    let prev = 0;
    let blur = 0;
    let size = '';
    let mx = 0;
    let my = 0;
    let px = 0;
    let py = 0;
    let shown = -2;
    let near = false;

    const posAt = (v) => {
      const e = v - WAIT;
      if (e <= ENTER) return smoother(clamp(e / ENTER));
      const i = Math.min(N - 1, Math.floor((e - ENTER) / SEG));
      const p = clamp((e - ENTER - i * SEG) / SEG);
      // Durante a pausa a câmera continua andando bem devagar
      return 1 + i + p * 0.07 + 0.93 * smoother(clamp((p - HOLD) / (1 - HOLD)));
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const ms = now - last;
      const dt = Math.min(0.05, ms / 1000);
      last = now;
      if (!near || !stage) return;
      stage.measure(ms);
      const W = window.innerWidth;
      const H = canvasRef.current.clientHeight || window.innerHeight;
      if (`${W}x${H}` !== size) {
        size = `${W}x${H}`;
        fit(stage, W, H);
      }
      const top = root.getBoundingClientRect().top / (root.offsetHeight / (total + 1));
      const target = clamp(-top, 0, total);
      s = s === null || Math.abs(target - s) > 1.3 ? target : s + (target - s) * (1 - Math.exp(-dt * 7.5));
      const pos = Math.min(posAt(s), N + 0.9999);
      const speed = dt ? Math.abs(pos - prev) / dt : 0;
      prev = pos;
      blur += (clamp(speed * 0.09, 0, 0.16) - blur) * (1 - Math.exp(-dt * 10));
      mx += (px - mx) * (1 - Math.exp(-dt * 4));
      my += (py - my) * (1 - Math.exp(-dt * 4));

      const f = pos - Math.floor(pos);
      const inside = pos < 1 ? smooth(clamp((pos - 0.82) / 0.18)) : pos >= N ? 1 - smooth(clamp((f - 0.5) / 0.35)) : 1;
      const out = stage.render({ pos, blur, shade: inside * (1 - 0.55 * Math.sin(Math.PI * clamp((f - 0.07) / 0.93)) * (pos >= 1 ? 1 : 0)), time: now / 1000, mx, my, paper: paperRef.current });

      const page = pageRef.current;
      page.style.visibility = out.page ? 'visible' : 'hidden';
      if (out.page) {
        page.style.transform = `translate(${out.page.x.toFixed(2)}px, ${out.page.y.toFixed(2)}px) scale(${out.page.s.toFixed(5)})`;
        page.style.setProperty('--come', (clamp(top) * 100).toFixed(2));
      }
      hudRef.current.style.opacity = inside.toFixed(3);
      hudRef.current.style.visibility = inside > 0.02 ? 'visible' : 'hidden';

      itemsRef.current.forEach((el, i) => {
        if (!el) return;
        const local = pos - 1 - i;
        const show = local > -0.16 && local < 0.62;
        el.style.visibility = show ? 'visible' : 'hidden';
        if (!show) {
          el.classList.remove('in');
          return;
        }
        const k = clamp((local - 0.07) / 0.5);
        el.style.transform = `scale(${(local < 0 ? 1 + local * 0.9 : 1 + k * k * 3).toFixed(4)})`;
        el.style.opacity = (local < 0 ? 1 + local / 0.16 : clamp(1 - k * 2.1)).toFixed(3);
        el.classList.toggle('in', local > -0.09);
      });
      railRef.current.forEach((el, i) => el && el.style.setProperty('--f', clamp(pos - 1 - i).toFixed(3)));

      const cur = pos < 0.9 ? -1 : Math.min(N - 1, Math.round(pos - 1));
      const tag = nextRef.current;
      const hint = pos >= 1 && pos < N ? 1 - clamp((f - 0.08) / 0.12) : 0;
      tag.style.opacity = hint.toFixed(3);
      tag.style.visibility = hint > 0.02 ? 'visible' : 'hidden';
      tag.style.transform = `translate(${out.corner[0].toFixed(1)}px, ${out.corner[1].toFixed(1)}px) translateY(calc(-100% - 12px))`;
      if (cur !== shown) {
        shown = cur;
        setActive(cur);
      }
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(([e]) => (near = e.isIntersecting), { rootMargin: '20% 0px' });
    io.observe(root);
    const move = (e) => {
      if (e.pointerType === 'touch') return;
      px = (e.clientX / window.innerWidth) * 2 - 1;
      py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    root.addEventListener('pointermove', move, { passive: true });
    document.fonts?.ready.then(() => (size = ''));
    return () => {
      cancel();
      cancelAnimationFrame(raf);
      io.disconnect();
      root.removeEventListener('pointermove', move);
      stage?.destroy();
    };
  }, [on, items, N, total]);

  const go = (i) => {
    const y = rootRef.current.getBoundingClientRect().top + window.scrollY + (rootRef.current.offsetHeight / (total + 1)) * (WAIT + ENTER + i * SEG + 0.1);
    if (lenisRef?.current) lenisRef.current.scrollTo(y, { duration: 1.4 + Math.abs(i - Math.max(0, active)) * 0.5 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  if (!on)
    return (
      <section className="work static" id="work" aria-label={copy.work.label}>
        <WorkList copy={copy} onSelectProject={onSelectProject} />
      </section>
    );

  const words = copy.work.heading.split(' ');
  const cur = Math.max(0, active);
  const next = items[cur + 1];

  return (
    <section className="wz" id="work" ref={rootRef} style={{ '--total': total }} aria-label={copy.work.label}>
      <div className="wz-pin">
        <canvas className="wz-gl" ref={canvasRef} aria-hidden="true" />

        <div className="wz-page" ref={pageRef}>
          <h2 className="wz-heading">
            <span className="wz-w1">{words[0]}</span> <span className="wz-w2">{words.slice(1).join(' ')}</span>
          </h2>
          <p className="wz-lead">{copy.work.lead}</p>
          <div className="wz-gate" ref={gateRef} aria-hidden="true" />
        </div>

        <button type="button" className="wz-hit" tabIndex={-1} aria-hidden="true" data-cursor="small" onClick={() => active >= 0 && onSelectProject(items[cur])} />

        {items.map((it, i) => (
          <article className="wz-item" key={it.id} ref={(el) => (itemsRef.current[i] = el)}>
            <p className="wz-meta">
              <span>{it.role}</span>
              <span>{it.year}</span>
              {it.status && (
                <span className="live">
                  <i aria-hidden="true" />
                  {it.status}
                </span>
              )}
            </p>
            <h3 className="wz-name">
              <span className="sr-only">{it.name}</span>
              {nameLines(it.name).map((w, k) => (
                <span className="wz-mask" key={k} aria-hidden="true">
                  <span style={{ '--i': k }}>{w}</span>
                </span>
              ))}
            </h3>
            <p className="wz-line" dangerouslySetInnerHTML={{ __html: it.line }} />
            <ul className="wz-stack">
              {it.stack.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <button type="button" className="wz-cta" onClick={() => onSelectProject(it)}>
              {it.cta} <i aria-hidden="true">→</i>
            </button>
          </article>
        ))}

        <button type="button" className="wz-next" ref={nextRef} onClick={() => go(cur + 1)} tabIndex={next ? 0 : -1}>
          {next && (
            <>
              <small>{lang === 'en' ? 'Next, inside' : 'A seguir, aqui dentro'}</small>
              {next.name}
            </>
          )}
        </button>

        <div className="wz-hud" ref={hudRef}>
          <ol>
            {items.map((it, i) => (
              <li key={it.id}>
                <button type="button" ref={(el) => (railRef.current[i] = el)} aria-current={i === cur ? 'true' : undefined} onClick={() => go(i)}>
                  <span>{it.name}</span>
                  <i aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
