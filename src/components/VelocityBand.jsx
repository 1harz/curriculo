import React, { useEffect, useRef } from 'react';

export function VelocityBand({ items, motion }) {
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let x = 0;
    let lastY = window.scrollY;
    let boost = 0;
    let dir = 1;
    let raf = 0;
    let near = false;

    function tick() {
      raf = requestAnimationFrame(tick);
      if (!near) return;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (!motion) {
        track.style.transform = '';
        return;
      }
      if (Math.abs(dy) > 0.5) dir = dy > 0 ? 1 : -1;
      boost += (Math.min(Math.abs(dy), 80) * 0.25 - boost) * 0.1;
      x -= (0.55 + boost) * dir;
      const half = track.scrollWidth / 2;
      if (half > 0) {
        if (-x > half) x += half;
        if (x > 0) x -= half;
      }
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    }

    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      lastY = window.scrollY;
    });
    io.observe(track.parentElement);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [motion, items]);

  const chunk = (
    <span>
      {items.map((label, idx) => (
        <React.Fragment key={idx}>
          {label} <i aria-hidden="true">●</i>{' '}
        </React.Fragment>
      ))}
    </span>
  );

  return (
    <div className="band" aria-label={items.join(', ')}>
      <div className="band-track" ref={trackRef} aria-hidden="true">
        {chunk}
        {chunk}
      </div>
    </div>
  );
}
