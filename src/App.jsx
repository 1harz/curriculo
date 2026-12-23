import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { COPY } from './data/content';
import { InkLoader } from './components/InkLoader';
import { InkCursor } from './components/InkCursor';
import { HeaderNav } from './components/HeaderNav';
import { TechStory } from './components/story/TechStory';
import { IntroStatement } from './components/IntroStatement';
import { WorkZoom } from './components/work/WorkZoom';
import { VelocityBand } from './components/VelocityBand';
import { CapabilitiesAndTimeline } from './components/CapabilitiesAndTimeline';
import { Recede } from './components/Recede';
import { AboutPortrait } from './components/AboutPortrait';
import { LiveInkWall } from './components/LiveInkWall';
import { FooterPool } from './components/FooterPool';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ContactDrawer } from './components/ContactDrawer';
import { useRealtime } from './hooks/useRealtime';

const rand = (a, b) => a + Math.random() * (b - a);

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('rf-lang') === 'en' ? 'en' : 'pt';
    } catch {
      return 'pt';
    }
  });

  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [motion, setMotion] = useState(() => !document.documentElement.classList.contains('still'));
  const [loaderDone, setLoaderDone] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState('');

  const lenisRef = useRef(null);
  const heroPoolRef = useRef(null);
  const footPoolRef = useRef(null);
  const themeBtnRef = useRef(null);
  const bitsRef = useRef(null);

  const copy = COPY[lang];

  // Keep <title> and html lang in sync
  useEffect(() => {
    document.title = copy.metaTitle;
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    try {
      localStorage.setItem('rf-lang', lang);
    } catch {}
  }, [lang, copy.metaTitle]);

  // Keep motion class synced
  useEffect(() => {
    document.documentElement.classList.toggle('still', !motion);
    try {
      localStorage.setItem('rf-motion', motion ? '1' : '0');
    } catch {}
  }, [motion]);

  // Lenis smooth scroll
  useEffect(() => {
    if (!motion) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let raf = 0;
    function loop(time) {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [motion]);

  // Lock body scroll when menu or drawers open
  const anyOverlayOpen = menuOpen || Boolean(selectedProject) || contactOpen;
  useEffect(() => {
    document.body.style.overflow = anyOverlayOpen ? 'hidden' : '';
    if (lenisRef.current) {
      if (anyOverlayOpen) lenisRef.current.stop();
      else lenisRef.current.start();
    }
  }, [anyOverlayOpen]);

  // Realtime presence, shared ink ripples, live notes & contact API
  const handleRemoteRipple = useCallback(({ pool, x, y }) => {
    const sim = pool === 'foot' ? footPoolRef.current : heroPoolRef.current;
    sim?.dropNormalized(x, y, 0.95);
  }, []);

  const { stats, notes, connected, emitDrop, submitNote, submitContact } = useRealtime({
    onRemoteRipple: handleRemoteRipple,
  });

  // Smooth anchor scroll
  const handleNavigate = useCallback(
    (href) => {
      const id = href.replace(/^#/, '');
      const el = document.getElementById(id);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: 0, duration: 1.35 });
      } else {
        el.scrollIntoView({ behavior: motion ? 'smooth' : 'auto' });
      }
    },
    [motion]
  );

  // Signature vandanar theme burst & View Transition circular spill
  const burstParticles = useCallback(
    (toDark) => {
      const bits = bitsRef.current;
      const btn = themeBtnRef.current;
      if (!motion || !bits || !btn || !Element.prototype.animate) return;
      const knob = btn.querySelector('.tgl-knob');
      if (!knob) return;
      knob.animate(
        [
          { scale: '1 1' },
          { scale: '1.5 .7', offset: 0.35 },
          { scale: '.86 1.14', offset: 0.7 },
          { scale: '1 1' },
        ],
        { duration: 720, easing: 'ease-out' }
      );
      const k = knob.getBoundingClientRect();
      const cx = k.left + k.width / 2 + (toDark ? 32 : -32);
      const cy = k.top + k.height / 2;
      for (let i = 0; i < 18; i++) {
        const s = document.createElement('i');
        const a = rand(0, 6.283);
        const dist = rand(26, 78);
        let sz = toDark ? rand(2, 5) : rand(3, 8);
        s.className = 'tgl-bit' + (toDark ? ' sv' + (i % 4 === 0 ? ' star' : '') : '');
        if (toDark && i % 4 === 0) sz = rand(7, 11);
        s.style.cssText = `left:${cx}px;top:${cy}px;width:${sz}px;height:${sz}px`;
        bits.appendChild(s);
        const dx = Math.cos(a) * dist;
        const dy = Math.sin(a) * dist * 0.8 - (toDark ? 18 : 6);
        const c = 'translate(-50%,-50%) ';
        const kf = toDark
          ? [
              { transform: `${c}scale(0)`, opacity: 1 },
              { transform: `${c}translate(${dx}px,${dy}px) scale(1) rotate(60deg)`, opacity: 1, offset: 0.55 },
              {
                transform: `${c}translate(${dx * 1.25}px,${dy * 1.25 - 6}px) scale(0) rotate(120deg)`,
                opacity: 0,
              },
            ]
          : [
              { transform: `${c}scale(.3)`, opacity: 1 },
              { transform: `${c}translate(${dx * 0.8}px,${dy - 14}px) scale(1)`, opacity: 1, offset: 0.35 },
              { transform: `${c}translate(${dx}px,${dy + 46}px) scale(.7)`, opacity: 0 },
            ];
        s.animate(kf, {
          duration: rand(650, 1050),
          easing: toDark ? 'cubic-bezier(.2,.7,.2,1)' : 'cubic-bezier(.3,.1,.6,1)',
          fill: 'forwards',
        }).onfinish = () => s.remove();
      }
    },
    [motion]
  );

  const handleToggleTheme = useCallback(
    (sourceEl) => {
      const nextDark = !dark;
      try {
        localStorage.setItem('rf-theme', nextDark ? 'dark' : 'light');
      } catch {}

      const apply = () => {
        document.documentElement.classList.toggle('dark', nextDark);
        const tc = document.querySelector('meta[name="theme-color"]');
        if (tc) tc.setAttribute('content', nextDark ? '#0F0F11' : '#E9E9E6');
        setDark(nextDark);
      };

      const btn = sourceEl || themeBtnRef.current;
      let x = window.innerWidth - 60;
      let y = window.innerHeight - 60;
      if (btn) {
        const track = btn.querySelector('.tgl-track') || btn;
        const r = track.getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }

      if (sourceEl === themeBtnRef.current) {
        burstParticles(nextDark);
        [
          [heroPoolRef.current, document.getElementById('top')],
          [footPoolRef.current, document.getElementById('contact')],
        ].forEach(([sim, el]) => {
          if (!sim || !el) return;
          const hr = el.getBoundingClientRect();
          if (y > hr.top && y < hr.bottom) {
            setTimeout(() => sim.dropAt(x - hr.left - 40, y - hr.top - 40, 1.2), motion ? 260 : 0);
          }
        });
      }

      if (!motion || !document.startViewTransition) {
        apply();
        return;
      }

      const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      const vt = document.startViewTransition(apply);
      vt.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`],
            },
            {
              duration: 1050,
              easing: 'cubic-bezier(.7,0,.2,1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {});
    },
    [dark, motion, burstParticles]
  );

  const handleOpenContact = useCallback((subj = '') => {
    setContactSubject(subj);
    setContactOpen(true);
  }, []);

  return (
    <>
      <InkLoader copy={copy.loader} onDone={() => setLoaderDone(true)} />
      <InkCursor />
      <div className="tgl-bits" ref={bitsRef} aria-hidden="true" />

      <HeaderNav
        copy={copy}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'pt' ? 'en' : 'pt'))}
        motion={motion}
        onToggleMotion={() => setMotion((m) => !m)}
        dark={dark}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        themeBtnRef={themeBtnRef}
      />

      <main id="main">
        <TechStory
          copy={copy}
          lang={lang}
          motion={motion}
          dark={dark}
          loaderDone={loaderDone}
          onNavigate={handleNavigate}
          onEmitDrop={emitDrop}
          poolRef={heroPoolRef}
          stats={stats}
          lenisRef={lenisRef}
        />

        <IntroStatement statement={copy.intro.statement} motion={motion} />

        <WorkZoom
          copy={copy}
          lang={lang}
          motion={motion}
          dark={dark}
          onSelectProject={setSelectedProject}
          lenisRef={lenisRef}
        />

        <VelocityBand items={copy.band} motion={motion} />

        <CapabilitiesAndTimeline copy={copy} motion={motion} />

        <Recede motion={motion}>
          <AboutPortrait copy={copy} motion={motion} dark={dark} />
        </Recede>

        <Recede motion={motion}>
          <LiveInkWall
            copy={copy}
            motion={motion}
            stats={stats}
            notes={notes}
            connected={connected}
            onSubmitNote={submitNote}
          />
        </Recede>

        <FooterPool
          copy={copy}
          lang={lang}
          motion={motion}
          dark={dark}
          onNavigate={handleNavigate}
          onEmitDrop={emitDrop}
          poolRef={footPoolRef}
          onOpenContact={handleOpenContact}
        />
      </main>

      <ProjectDrawer
        project={selectedProject}
        copy={copy}
        motion={motion}
        onClose={() => setSelectedProject(null)}
        onOpenContact={handleOpenContact}
      />

      <ContactDrawer
        open={contactOpen}
        initialSubject={contactSubject}
        copy={copy}
        motion={motion}
        onClose={() => setContactOpen(false)}
        onSubmitContact={submitContact}
      />
    </>
  );
}
