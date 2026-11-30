import React, { useEffect, useRef, useState } from 'react';
import { createInkSimulation } from '../lib/inkEngine';

const GLYPHS = '<>/{}[]=+*#_01;:';
const rand = (a, b) => a + Math.random() * (b - a);

export function HeroPool({
  copy,
  motion,
  dark,
  loaderDone,
  onNavigate,
  onEmitDrop,
  poolRef,
  stats,
}) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const roleRef = useRef(null);
  const simRef = useRef(null);
  const [hintGone, setHintGone] = useState(false);

  // Mount WebGL ink pool
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    const sim = createInkSimulation(
      canvas,
      host,
      [
        [0.36, 0.6, 0.9, 0.004, -0.002],
        [0.66, 0.4, 0.7, -0.003, 0.003],
      ],
      {
        onInteract: () => {
          setTimeout(() => setHintGone(true), 2400);
        },
        onDrop: (nx, ny) => {
          onEmitDrop?.('top', nx, ny);
        },
      }
    );

    simRef.current = sim;
    if (poolRef) poolRef.current = sim;

    return () => {
      sim?.destroy();
      simRef.current = null;
      if (poolRef) poolRef.current = null;
    };
  }, [onEmitDrop, poolRef]);

  useEffect(() => {
    simRef.current?.setMotion(motion);
  }, [motion]);

  useEffect(() => {
    simRef.current?.repaint();
  }, [dark]);

  // Kinetic cycling 2-line display title with 4 signature transitions + floating letters
  useEffect(() => {
    const roleEl = roleRef.current;
    const hero = hostRef.current;
    if (!roleEl || !hero) return;

    const WORDS = copy.hero.roles;
    const HOLD = [3800, 2600, 2600, 3200];
    let wi = 0;
    let fx = 0;
    let timer = 0;
    let cancelled = false;

    const makeLayer = (pair, cls = '') => {
      const s = document.createElement('span');
      s.className = 'role-layer' + (cls ? ' ' + cls : '');
      pair.forEach((word) => {
        const ln = document.createElement('span');
        ln.className = 'ln';
        for (let i = 0; i < word.length; i++) {
          const l = document.createElement('span');
          l.className = 'rl';
          l.textContent = word[i];
          ln.appendChild(l);
        }
        s.appendChild(ln);
      });
      return s;
    };

    const getLetters = (el) => Array.from(el.querySelectorAll('.rl'));
    const clean = (pair) => {
      roleEl.innerHTML = '';
      roleEl.appendChild(makeLayer(pair));
    };

    const nudgeInk = () => {
      if (!simRef.current) return;
      const r = roleEl.getBoundingClientRect();
      const h = hero.getBoundingClientRect();
      simRef.current.dropAt(
        r.left - h.left + r.width * rand(0.2, 0.8),
        r.top - h.top + r.height * rand(0.3, 0.7),
        0.9
      );
    };

    function bleed(from, to, done) {
      getLetters(from).forEach((l) => {
        l.animate(
          [
            { filter: 'blur(0px)', opacity: 1, transform: 'none' },
            { filter: 'blur(24px)', opacity: 0, transform: `translateY(${rand(-30, 30)}px) scale(1.35)` },
          ],
          { duration: 760, delay: rand(0, 260), easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
        );
      });
      const nl = makeLayer(to);
      roleEl.appendChild(nl);
      getLetters(nl).forEach((l) => {
        l.animate(
          [
            { filter: 'blur(24px)', opacity: 0, transform: 'scale(1.35)' },
            { filter: 'blur(0px)', opacity: 1, transform: 'none' },
          ],
          { duration: 940, delay: 520 + rand(0, 320), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }
        );
      });
      setTimeout(() => {
        if (cancelled) return;
        clean(to);
        done();
      }, 1850);
    }

    function decode(_from, to, done) {
      const nl = makeLayer(to);
      roleEl.innerHTML = '';
      roleEl.appendChild(nl);
      const L = getLetters(nl);
      const plan = [];
      let end = 0;
      const word = to.join('');
      L.forEach((_l, i) => {
        const r = 240 + i * 44 + rand(0, 180);
        plan.push(r);
        end = Math.max(end, r);
      });
      const t0 = performance.now();
      (function tick() {
        if (cancelled) return;
        const t = performance.now() - t0;
        L.forEach((l, i) => {
          l.textContent = t < plan[i] ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : word[i];
          l.style.opacity = t < plan[i] ? '0.55' : '1';
        });
        if (t < end + 30) setTimeout(tick, 45);
        else {
          clean(to);
          done();
        }
      })();
    }

    function roll(from, to, done) {
      from.classList.add('clip');
      getLetters(from).forEach((l, i) => {
        l.animate([{ transform: 'none' }, { transform: 'translateY(-110%)' }], {
          duration: 600,
          delay: i * 28,
          easing: 'cubic-bezier(.65,0,.25,1)',
          fill: 'forwards',
        });
      });
      const nl = makeLayer(to, 'clip');
      roleEl.appendChild(nl);
      const L = getLetters(nl);
      L.forEach((l, i) => {
        l.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], {
          duration: 680,
          delay: 150 + i * 28,
          easing: 'cubic-bezier(.65,0,.25,1)',
          fill: 'backwards',
        });
      });
      setTimeout(() => {
        if (cancelled) return;
        clean(to);
        done();
      }, 150 + L.length * 28 + 740);
    }

    function split(from, to, done) {
      from.querySelectorAll('.ln').forEach((ln, k) => {
        ln.animate(
          [
            { transform: 'none', letterSpacing: '-.02em', opacity: 1 },
            { transform: `translateX(${k ? 60 : -60}vw)`, letterSpacing: '.3em', opacity: 0 },
          ],
          { duration: 860, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }
        );
      });
      const nl = makeLayer(to);
      roleEl.appendChild(nl);
      nl.querySelectorAll('.ln').forEach((ln, k) => {
        ln.animate(
          [
            { transform: `translateX(${k ? -60 : 60}vw)`, letterSpacing: '.3em', opacity: 0 },
            { transform: 'none', letterSpacing: '-.02em', opacity: 1 },
          ],
          { duration: 1020, delay: 360, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }
        );
      });
      setTimeout(() => {
        if (cancelled) return;
        clean(to);
        done();
      }, 1460);
    }

    const EFFECTS = [roll, bleed, split, decode];

    function schedule(ms) {
      clearTimeout(timer);
      timer = setTimeout(next, ms);
    }

    function next() {
      if (cancelled) return;
      const from = roleEl.querySelector('.role-layer');
      wi = (wi + 1) % WORDS.length;
      const to = WORDS[wi];
      if (!motion || !Element.prototype.animate || !from) {
        clean(to);
        schedule(HOLD[wi] + 800);
        return;
      }
      nudgeInk();
      const fn = EFFECTS[fx];
      fx = (fx + 1) % EFFECTS.length;
      fn(from, to, () => schedule(HOLD[wi]));
    }

    clean(WORDS[0]);

    if (loaderDone) {
      if (motion && Element.prototype.animate) {
        getLetters(roleEl).forEach((l, i) => {
          l.animate(
            [
              { opacity: 0, transform: 'translateY(38%)', filter: 'blur(14px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0px)' },
            ],
            { duration: 1050, delay: 140 + i * 42, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }
          );
        });
      }
      schedule(HOLD[0] + 800);
    }

    const onVis = () => {
      if (document.hidden) clearTimeout(timer);
      else schedule(HOLD[wi]);
    };
    document.addEventListener('visibilitychange', onVis);

    // Floating cursor repulsion on hero letters
    let mx = -1e4;
    let my = -1e4;
    let raf = 0;
    const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

    function lift() {
      raf = 0;
      if (!motion) return;
      const fs = parseFloat(getComputedStyle(roleEl).fontSize);
      getLetters(roleEl).forEach((l) => {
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

    if (fine) {
      hero.addEventListener('pointermove', onMove, { passive: true });
      hero.addEventListener('pointerleave', onLeave);
    }

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
      if (fine) {
        hero.removeEventListener('pointermove', onMove);
        hero.removeEventListener('pointerleave', onLeave);
      }
    };
  }, [copy.hero.roles, motion, loaderDone]);

  return (
    <section className="pool" id="top" ref={hostRef} aria-labelledby="heroTitle">
      <h1 className="sr-only" id="heroTitle">
        {copy.hero.srTitle}
      </h1>
      <canvas ref={canvasRef} aria-hidden="true" data-cursor="small" />
      <div className="over" aria-hidden="true">
        <div className="hero-role">
          <p className="role" ref={roleRef} />
        </div>
        <div className="pool-foot">
          <span className="hero-who">
            {copy.hero.whoLine1}
            <br />
            {copy.hero.whoLine2}
            {stats?.online > 0 && (
              <span className="hero-pulse">
                <i /> {stats.online} online · {stats.totalVisits} {copy.wall.visitsLabel}
              </span>
            )}
          </span>

          <span className={`hint ${hintGone ? 'gone' : ''}`.trim()}>
            <span className="hint-mouse">
              <span className="t-ink">{copy.hero.hintMouseInk}</span>
              <span className="t-dark">{copy.hero.hintMouseDark}</span>
            </span>
            <span className="hint-touch">
              <span className="t-ink">{copy.hero.hintTouchInk}</span>
              <span className="t-dark">{copy.hero.hintTouchDark}</span>
            </span>
          </span>

          <a
            className="arrow-dn"
            href="#intro"
            tabIndex={-1}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#intro');
            }}
          >
            {copy.hero.scroll}{' '}
            <svg viewBox="0 0 14 14">
              <path d="M7 1v12M2 8l5 5 5-5" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
