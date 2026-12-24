import React, { useEffect, useRef, useState } from 'react';
import { AREAS, OVERVIEW } from './areas';
import { STAGES } from './stages';
import { createStoryScene } from './scene';
import { enqueue } from '../../lib/warmup';
import './story.css';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);

// Linha do tempo em "alturas de tela": início, passo entre etapas, transição e mergulho final
const START = 0.1;
const STEP = 1.4;
const TR = 0.95;
const DIVE = 1.5;
const PANELS = [{ ...STAGES[0], ...OVERVIEW }, ...AREAS];
const N = PANELS.length;
const DIVE_AT = START + N * STEP;
const TOTAL = DIVE_AT + DIVE;
const restAt = (i) => START + i * STEP + TR + 0.16;

function Letters({ text, from = 0 }) {
  return Array.from(text).map((ch, i) => (
    <span key={i} className="st-ch" style={{ '--i': i + from }}>
      {ch === ' ' ? '\u00a0' : ch}
    </span>
  ));
}

/** Título gigante que troca de frase com as letras saindo por uma máscara */
function Headline({ roles, ready, motion }) {
  const [idx, setIdx] = useState(0);
  const [prev, setPrev] = useState(null);

  useEffect(() => {
    if (!ready || !motion) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setIdx((i) => {
        setPrev(i);
        return (i + 1) % roles.length;
      });
    }, 4200);
    return () => clearInterval(id);
  }, [ready, motion, roles.length]);

  const current = roles[idx % roles.length];
  return (
    <p className={`st-head ${ready ? 'in' : ''}`} aria-hidden="true">
      {current.map((line, l) => (
        <span className="st-line" key={l}>
          {prev !== null && motion && (
            <span className="st-old" key={`o${prev}`}>
              <Letters text={roles[prev % roles.length][l]} from={l * 5} />
            </span>
          )}
          <span className="st-new" key={`n${idx}`}>
            <Letters text={line} from={l * 5} />
          </span>
        </span>
      ))}
    </p>
  );
}

export function TechStory({ copy, lang, motion, dark, loaderDone, onNavigate, onEmitDrop, poolRef, stats, lenisRef }) {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const backRef = useRef(null);
  const frontRef = useRef(null);
  const heroRef = useRef(null);
  const exitRef = useRef(null);
  const partsRef = useRef(null);
  const panelsRef = useRef([]);
  const fillsRef = useRef([]);
  const sceneRef = useRef(null);
  const readyRef = useRef(loaderDone);
  const motionRef = useRef(motion);
  const [active, setActive] = useState(-1);
  const [noGl, setNoGl] = useState(false);

  readyRef.current = loaderDone;
  motionRef.current = motion;

  useEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    let scene = null;
    const intro = document.querySelector('#intro .intro-pin');
    const cancel = enqueue(6, async (step) => {
      let made = null;
      try {
        made = await createStoryScene({
          backCanvas: backRef.current,
          frontCanvas: frontRef.current,
          dark: document.documentElement.classList.contains('dark'),
          step,
        });
        made.resize(pin.clientWidth, backRef.current.clientHeight || window.innerHeight);
        await made.warm();
      } catch (err) {
        made?.destroy();
        // Só é falta de WebGL quando dá erro de verdade; cancelamento segue para a fila tratar
        if (!(err instanceof Error)) throw err;
        console.warn('WebGL indisponível:', err);
        setNoGl(true);
        return;
      }
      scene = sceneRef.current = made;
      made.setDark(document.documentElement.classList.contains('dark'));
    });

    let raf = 0;
    let last = performance.now();
    let s = null;
    let visible = true;
    let lastActive = -2;
    let size = '';
    let W = 1;
    let H = 1;

    /** Abre um círculo a partir do objeto, como uma lente se aproximando */
    const iris = (el, p, shift) => {
      const x = W * (0.5 + shift[0]);
      const y = H * (0.5 + shift[1]);
      const r = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
      el.style.visibility = p > 0 ? 'visible' : 'hidden';
      el.style.clipPath = p >= 1 ? 'none' : `circle(${(r * p * p * (1.6 - 0.6 * p)).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
    };

    const drawParts = (anchors, show) => {
      const box = partsRef.current;
      if (!box) return;
      box.style.visibility = show > 0.01 && W > 960 ? 'visible' : 'hidden';
      if (box.style.visibility === 'hidden' || !anchors) return;
      const items = box.querySelectorAll('li');
      const lines = box.querySelectorAll('path');
      const dots = box.querySelectorAll('circle');
      const x = W - Math.max(290, W * 0.2);
      // Cada rótulo ocupa a altura do seu texto; o bloco todo cabe entre o menu e o rodapé
      const hs = Array.from(items, (el) => el.offsetHeight + 14);
      const ys = [];
      let next = 110;
      anchors.forEach((a, i) => {
        ys[i] = Math.max(a.y - 10, next);
        next = ys[i] + hs[i];
      });
      let limit = H - 40;
      for (let i = ys.length - 1; i >= 0; i--) {
        ys[i] = Math.min(ys[i], limit - hs[i]);
        limit = ys[i];
      }
      anchors.forEach((a, i) => {
        const k = clamp(show * 2.2 - i * 0.2);
        const y = ys[i] + 10;
        items[i].style.transform = `translate(${x}px, ${(y - 20).toFixed(1)}px)`;
        items[i].style.opacity = k;
        const mid = a.x + (x - 14 - a.x) * 0.55;
        lines[i].setAttribute('d', `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${mid.toFixed(1)} ${y.toFixed(1)}H${x - 14}`);
        lines[i].style.strokeDashoffset = 1 - k;
        dots[i].setAttribute('cx', a.x);
        dots[i].setAttribute('cy', a.y);
        dots[i].style.opacity = k;
      });
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const ms = now - last;
      const dt = Math.min(0.05, ms / 1000);
      last = now;
      if (!visible) return;
      const still = !motionRef.current;
      // A altura da seção não muda quando a barra do navegador do celular some; a da janela muda
      const vh = root.offsetHeight / (TOTAL + 1);
      const target = still ? 0 : clamp(-root.getBoundingClientRect().top / vh, 0, TOTAL);
      if (s === null && target > 0.5) scene?.skipIntro();
      // Saltos grandes (âncora, recarregar no meio) não passam pela cena inteira
      s = s === null || still || Math.abs(target - s) > 1.3 ? target : s + (target - s) * (1 - Math.exp(-dt * 7.5));

      W = pin.clientWidth;
      H = backRef.current.clientHeight || vh;
      const t = PANELS.map((_, i) => clamp((s - (START + i * STEP)) / TR));
      const dive = clamp((s - DIVE_AT) / (DIVE * 0.86));
      const exit = clamp((s - DIVE_AT - DIVE * 0.62) / (DIVE * 0.36));

      panelsRef.current.forEach((el, i) => {
        if (!el) return;
        const body = el.firstElementChild;
        if (still) {
          el.style.visibility = 'visible';
          el.style.clipPath = 'none';
          body.style.transform = body.style.opacity = '';
          el.classList.add('in');
          return;
        }
        const gone = i < N - 1 ? t[i + 1] : clamp(dive * 2.2);
        // Painel já coberto pelo seguinte não precisa ser desenhado
        iris(el, i < N - 1 && gone >= 1 ? 0 : smooth(t[i]), scene ? scene.focus(i) : [0, 0]);
        const k = gone * gone;
        body.style.transform = `scale(${(0.86 + 0.14 * smooth(t[i]) + k * 1.5).toFixed(4)})`;
        body.style.opacity = clamp(1 - gone * 1.7).toFixed(3);
        el.classList.toggle('in', t[i] > 0.6);
      });
      fillsRef.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleX(${clamp((s - (START + (i + 1) * STEP)) / STEP).toFixed(3)})`;
      });
      if (heroRef.current) {
        const k = t[0];
        heroRef.current.style.transform = still ? '' : `scale(${(1 + k * k * 2.2).toFixed(4)})`;
        heroRef.current.style.opacity = still ? '' : clamp(1 - k * 2.1).toFixed(3);
        heroRef.current.style.visibility = !still && k > 0.5 ? 'hidden' : '';
      }
      // De perto a placa ocupa a tela toda: some no lado do texto para ele continuar legível
      const fade = still || W < 961 ? 0 : smooth(t[3]) * (1 - clamp(dive * 3));
      frontRef.current.style.maskImage = fade > 0.01
        ? `linear-gradient(90deg, rgba(0,0,0,${(1 - fade).toFixed(3)}) 20%, #000 ${t[4] > 0.5 ? 46 : 36}%)`
        : 'none';
      iris(exitRef.current, still ? 0 : smooth(exit), [0, 0]);
      // No celular a próxima seção já está atrás do círculo e aparece junto com ele
      if (intro) intro.style.opacity = still || !(W <= 960 || W / H <= 0.85) ? '' : smooth(clamp((exit - 0.4) / 0.5)).toFixed(3);

      let idx = -1;
      t.forEach((v, i) => {
        if (v > 0.5) idx = i;
      });
      if (idx !== lastActive) {
        lastActive = idx;
        setActive(idx);
      }
      root.classList.toggle('diving', dive > 0.12);

      if (scene) {
        if (`${W}x${H}` !== size && W && H) {
          size = `${W}x${H}`;
          scene.resize(W, H);
        }
        if (still) scene.skipIntro();
        if (readyRef.current) scene.measure(ms);
        // Durante o carregamento a capa fica parada: a placa de vídeo está preparando o resto
        const anchors = exit < 1 && (readyRef.current || still) ? scene.frame(still ? 0 : dt, { ready: readyRef.current, t, dive, elapsed: ms / 1000 }) : null;
        drawParts(anchors, still ? 0 : smooth(clamp(t[0] * 2 - 1)) * (1 - clamp(t[1] * 4)));
      }
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible && intro) intro.style.opacity = '';
    });
    io.observe(root);

    const toNdc = (e) => {
      const r = backRef.current.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
    };
    let down = null;
    const onMove = (e) => {
      if (!scene || !motionRef.current) return;
      if (e.pointerType !== 'touch') scene.setPointer(...toNdc(e));
      if (down) {
        scene.dragMove(e.clientX - down.x);
        down.x = e.clientX;
      }
    };
    const onDown = (e) => {
      if (!scene || !motionRef.current || e.target.closest('a,button')) return;
      down = { x: e.clientX, x0: e.clientX };
      const [nx, ny] = toNdc(e);
      if (e.pointerType === 'touch') scene.setPointer(nx, ny);
      scene.dragStart();
    };
    const onUp = (e) => {
      if (!down) return;
      if (Math.abs(e.clientX - down.x0) < 6 && e.type === 'pointerup') {
        const [nx, ny] = toNdc(e);
        scene.push(nx, ny, 1);
        onEmitDrop?.('top', (nx + 1) / 2, (1 - ny) / 2);
      }
      down = null;
      scene.dragEnd();
    };
    const onLeave = () => scene?.clearPointer();

    pin.addEventListener('pointermove', onMove, { passive: true });
    pin.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    pin.addEventListener('pointerleave', onLeave);

    // Visitantes remotos e o botão de tema também empurram as janelas
    if (poolRef) {
      poolRef.current = {
        dropNormalized: (x, y) => scene?.push(x * 2 - 1, 1 - y * 2, 0.8),
        dropAt: (px, py) => scene?.push((px / pin.clientWidth) * 2 - 1, 1 - (py / window.innerHeight) * 2, 0.8),
      };
    }

    return () => {
      cancel();
      cancelAnimationFrame(raf);
      io.disconnect();
      pin.removeEventListener('pointermove', onMove);
      pin.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      pin.removeEventListener('pointerleave', onLeave);
      if (poolRef) poolRef.current = null;
      scene?.destroy();
      sceneRef.current = null;
    };
  }, [onEmitDrop, poolRef]);

  useEffect(() => {
    sceneRef.current?.setDark(dark);
  }, [dark]);

  const goTo = (i) => {
    if (!motion) {
      panelsRef.current[i]?.scrollIntoView();
      return;
    }
    const y = rootRef.current.getBoundingClientRect().top + window.scrollY + (rootRef.current.offsetHeight / (TOTAL + 1)) * restAt(i);
    if (lenisRef?.current) lenisRef.current.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const link = (href) => (e) => {
    e.preventDefault();
    onNavigate(href);
  };

  const area = active >= 1 ? AREAS[active - 1] : null;
  const ui =
    lang === 'en'
      ? { card: 'Career', cardSub: 'View experience', projects: 'View projects', areas: 'Areas', tools: 'technologies' }
      : { card: 'Trajetória', cardSub: 'Ver experiência', projects: 'Ver projetos', areas: 'Áreas', tools: 'tecnologias' };

  return (
    <section
      className={`story ${motion ? '' : 'flat'} ${noGl ? 'no-gl' : ''} ${active >= 0 ? 'in-stage' : ''} ${active >= 1 ? 'in-area' : ''}`}
      id="top"
      ref={rootRef}
      style={{ '--total': TOTAL }}
      aria-labelledby="heroTitle"
    >
      <h1 className="sr-only" id="heroTitle">
        {copy.hero.srTitle}
      </h1>
      <div className="st-pin" ref={pinRef}>
        <canvas className="st-back" ref={backRef} aria-hidden="true" />

        <div className="st-hero" ref={heroRef}>
          <Headline roles={copy.hero.roles} ready={loaderDone} motion={motion} />
          <div className="st-foot">
            <span>
              {stats?.online > 0 && stats?.totalVisits > 0 && (
                <span className="hero-pulse">
                  <i /> {stats.online} online · {stats.totalVisits} {copy.wall.visitsLabel}
                </span>
              )}
            </span>
            <span className="st-hint">
              <span className="hint-mouse">{copy.hero.hintMouseInk}</span>
              <span className="hint-touch">{copy.hero.hintTouchInk}</span>
            </span>
            <a className="arrow-dn" href="#intro" onClick={(e) => (e.preventDefault(), goTo(0))}>
              {copy.hero.scroll}{' '}
              <svg viewBox="0 0 14 14">
                <path d="M7 1v12M2 8l5 5 5-5" />
              </svg>
            </a>
          </div>
        </div>

        {PANELS.map((a, i) => (
          <article
            key={a.id}
            className="st-panel"
            ref={(el) => (panelsRef.current[i] = el)}
            style={{
              '--c1': a.colors[0],
              '--c2': a.colors[1],
              '--accent': a.accent,
              '--len': Math.max(...a[lang].title.map((line) => line.length)),
            }}
            aria-label={a[lang].tab}
          >
            <div className="st-body">
              <p className="st-kicker">{i ? `${String(i).padStart(2, '0')} / ${String(AREAS.length).padStart(2, '0')}` : a[lang].tab}</p>
              <h2 className="st-title">
                <span className="sr-only">{a[lang].title.join(' ')}</span>
                {a[lang].title.map((line, l) => (
                  <span className="st-line" key={l} aria-hidden="true">
                    <span className="st-new">
                      <Letters text={line} from={l * 4} />
                    </span>
                  </span>
                ))}
              </h2>
              <div className="st-info">
                <p>{a[lang].desc}</p>
                {a.stack && (
                  <ul>
                    {a.stack.map((item, k) => (
                      <li key={item} style={{ '--i': k }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </article>
        ))}

        <canvas className="st-front" ref={frontRef} aria-hidden="true" />

        <div className="st-parts" ref={partsRef}>
          <svg aria-hidden="true">
            {OVERVIEW[lang].parts.map(([name]) => (
              <g key={name}>
                <path pathLength="1" />
                <circle r="3.5" />
              </g>
            ))}
          </svg>
          <ul>
            {OVERVIEW[lang].parts.map(([name, lines]) => (
              <li key={name}>
                <b>{name}</b>
                {lines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </li>
            ))}
          </ul>
        </div>

        <div className="st-exit" ref={exitRef} aria-hidden="true" />

        <a
          className="st-card"
          href={area ? '#work' : '#experience'}
          onClick={link(area ? '#work' : '#experience')}
        >
          <span className="st-thumb" style={area ? { '--c1': area.colors[0], '--c2': area.colors[1] } : undefined} aria-hidden="true">
            {'</>'}
          </span>
          <span className="st-card-body" key={active}>
            <span className="st-card-top">
              <b>{area ? area[lang].tab : ui.card}</b>
              <em>{area ? `${area.stack.length} ${ui.tools}` : lang === 'en' ? 'Since 2022' : 'Desde 2022'}</em>
            </span>
            <span className="st-card-cta">{area ? ui.projects : ui.cardSub} →</span>
          </span>
        </a>

        <nav className="st-tabs" aria-label={ui.areas}>
          {AREAS.map((a, i) => (
            <button key={a.id} type="button" aria-current={active === i + 1 ? 'true' : undefined} onClick={() => goTo(i + 1)}>
              <span>{a[lang].tab}</span>
              <i>
                <b ref={(el) => (fillsRef.current[i] = el)} />
              </i>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
