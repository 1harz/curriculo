import React, { useEffect, useRef, useState } from 'react';
import { RollText } from './RollText';
import { MagneticPill } from './MagneticPill';
import { CONTACT } from '../data/content';

export function HeaderNav({
  copy,
  lang,
  onToggleLang,
  motion,
  onToggleMotion,
  dark,
  onToggleTheme,
  onNavigate,
  menuOpen,
  setMenuOpen,
  themeBtnRef,
}) {
  const [dockVisible, setDockVisible] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [tglAway, setTglAway] = useState(false);
  const dockRef = useRef(null);

  const navItems = [
    { href: '#work', label: copy.nav.work, num: '01' },
    { href: '#capabilities', label: copy.nav.capabilities, num: '02' },
    { href: '#experience', label: copy.nav.experience, num: '03' },
    { href: '#about', label: copy.nav.about, num: '04' },
    { href: '#contact', label: copy.nav.contact, num: '05' },
  ];

  // Folded dock visibility past hero + theme switch tuck-away on downward scroll
  useEffect(() => {
    let lastY = window.scrollY;
    let acc = 0;

    const onScroll = () => {
      const hero = document.getElementById('top');
      const past = window.scrollY > window.innerHeight * 0.9 && !(hero && hero.getBoundingClientRect().bottom > window.innerHeight * 0.6);
      setDockVisible(past);
      if (!past) setDockOpen(false);

      const y = window.scrollY;
      const d = y - lastY;
      lastY = y;
      acc = (d > 0) === (acc > 0) ? acc + d : d;
      const end = y + window.innerHeight > document.documentElement.scrollHeight - 80;
      if (y < 120 || end || acc < -40) setTglAway(false);
      else if (acc > 40) setTglAway(true);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Close dock on Escape or outside click
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (menuOpen) setMenuOpen(false);
        if (dockOpen) setDockOpen(false);
      }
    };
    const onDown = (e) => {
      if (dockOpen && dockRef.current && !dockRef.current.contains(e.target)) {
        setDockOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [dockOpen, menuOpen, setMenuOpen]);

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    setDockOpen(false);
    setMenuOpen(false);
    onNavigate(href);
  };

  const handleDockBtnClick = () => {
    if (!window.matchMedia('(min-width: 961px)').matches) {
      setDockOpen(false);
      setMenuOpen(true);
      return;
    }
    setDockOpen((prev) => !prev);
  };

  return (
    <>
      <a className="skip" href="#main">
        {copy.nav.skip}
      </a>

      <header className="head">
        <a
          className="name-stack"
          href="#top"
          aria-label="Raul Falluh, início"
          onClick={(e) => handleLinkClick(e, '#top')}
        >
          <span>
            <RollText>Raul</RollText>
          </span>
          <span>
            <RollText>Falluh</RollText>
          </span>
        </a>

        <nav className="head-nav" aria-label="Main">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => handleLinkClick(e, item.href)}>
              <RollText>{item.label}</RollText>
            </a>
          ))}
          <button
            type="button"
            className="nav-lang"
            onClick={onToggleLang}
            aria-label={lang === 'pt' ? 'Switch to English' : 'Mudar para Português'}
          >
            <RollText>{lang === 'pt' ? 'EN' : 'PT'}</RollText>
          </button>
          <button
            type="button"
            className="nav-motion"
            aria-pressed={motion ? 'true' : 'false'}
            onClick={onToggleMotion}
          >
            <RollText>{copy.nav.motion}</RollText>
            <span className="nav-sw" aria-hidden="true">
              <span className="nav-knob" />
            </span>
          </button>
        </nav>

        <button
          type="button"
          className="bars"
          aria-controls="menu"
          aria-expanded={menuOpen ? 'true' : 'false'}
          aria-label={copy.nav.menu}
          onClick={() => setMenuOpen(true)}
        >
          <span />
          <span />
        </button>
      </header>

      {/* Floating bottom-right Ink / Champagne Theme Switch */}
      <button
        ref={themeBtnRef}
        type="button"
        className={`tgl ${tglAway ? 'tgl-away' : ''}`.trim()}
        role="switch"
        aria-checked={dark ? 'true' : 'false'}
        aria-label={copy.theme.aria}
        onClick={(e) => onToggleTheme(e.currentTarget)}
      >
        <span className="tgl-say" aria-hidden="true">
          <span className="t-ink">{copy.theme.toDark}</span>
          <span className="t-dark">{copy.theme.toLight}</span>
        </span>
        <span className="tgl-track" aria-hidden="true">
          <span className="tgl-knob" />
        </span>
      </button>

      {/* Fullscreen menu modal */}
      <div
        className="menu"
        id="menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!menuOpen}
      >
        <div className="menu-top">
          <a
            className="name-stack"
            href="#top"
            onClick={(e) => handleLinkClick(e, '#top')}
          >
            <span>
              <RollText>Raul</RollText>
            </span>
            <span>
              <RollText>Falluh</RollText>
            </span>
          </a>
          <button
            type="button"
            className="bars x"
            aria-label={copy.nav.close}
            onClick={() => setMenuOpen(false)}
          >
            <span />
            <span />
          </button>
        </div>

        <nav aria-label="Site">
          <ol>
            {navItems.map((item, idx) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  style={{ '--i': idx }}
                  onClick={(e) => handleLinkClick(e, item.href)}
                >
                  <small>{item.num}</small>
                  <RollText>{item.label}</RollText>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="menu-foot">
          <div className="toggles">
            <button
              type="button"
              className="motion"
              aria-pressed={motion ? 'true' : 'false'}
              onClick={onToggleMotion}
            >
              <span className="sw" aria-hidden="true">
                <span className="knob" />
              </span>
              <span>{copy.nav.animations}</span>
            </button>
            <button
              type="button"
              className="motion"
              aria-pressed={dark ? 'true' : 'false'}
              onClick={(e) => onToggleTheme(e.currentTarget)}
            >
              <span className="sw" aria-hidden="true">
                <span className="knob" />
              </span>
              <span>{copy.nav.darkMode}</span>
            </button>
            <button
              type="button"
              className="motion"
              onClick={onToggleLang}
            >
              <span className="lang-badge">{lang.toUpperCase()}</span>
              <span>{lang === 'pt' ? 'English' : 'Português'}</span>
            </button>
          </div>
          <div className="links">
            <MagneticPill as="a" href={CONTACT.hrzStudioUrl} target="_blank" motion={motion}>
              HRZ Studio <i aria-hidden="true">↗</i>
            </MagneticPill>
            <MagneticPill as="a" href={`mailto:${CONTACT.email}`} motion={motion}>
              Email <i aria-hidden="true">↗</i>
            </MagneticPill>
            <MagneticPill as="a" href={CONTACT.linkedinUrl} target="_blank" motion={motion}>
              LinkedIn <i aria-hidden="true">↗</i>
            </MagneticPill>
          </div>
        </div>
      </div>

      {/* Frosted glass folded dock */}
      <div
        ref={dockRef}
        className={`dock ${dockVisible ? 'in' : ''} ${dockOpen ? 'open' : ''}`.trim()}
      >
        <nav className="dock-links" id="dockLinks" aria-label="Main, folded">
          <div>
            {navItems.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                style={{ '--i': idx }}
                tabIndex={dockOpen ? 0 : -1}
                onClick={(e) => handleLinkClick(e, item.href)}
              >
                <RollText>{item.label}</RollText>
              </a>
            ))}
            <button
              type="button"
              className="dock-lang"
              style={{ '--i': navItems.length }}
              tabIndex={dockOpen ? 0 : -1}
              onClick={onToggleLang}
            >
              {lang === 'pt' ? 'EN' : 'PT'}
            </button>
          </div>
        </nav>

        <button
          type="button"
          className="dock-btn"
          aria-expanded={dockOpen ? 'true' : 'false'}
          aria-controls="dockLinks"
          onClick={handleDockBtnClick}
        >
          <span className="dock-say">
            <span className="m">{copy.nav.menu}</span>
            <span className="c">{copy.nav.close}</span>
          </span>
          <span className="dock-ic" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>
    </>
  );
}
