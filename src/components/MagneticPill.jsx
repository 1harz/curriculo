import React, { useRef } from 'react';

export function MagneticPill({
  as = 'button',
  className = '',
  children,
  motion = true,
  onClick,
  href,
  target,
  rel,
  type = 'button',
  ...rest
}) {
  const ref = useRef(null);

  const handleMove = (e) => {
    if (!motion || e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1);
    const dy = ((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1);
    el.style.transform = `translate(${dx}px, ${dy}px)`;
  };

  const handleLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  const content = (
    <span className="pl-roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );

  if (as === 'a' || href) {
    return (
      <a
        ref={ref}
        href={href}
        target={target}
        rel={rel || (target === '_blank' ? 'noopener noreferrer' : undefined)}
        className={`pill ${className}`.trim()}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={onClick}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      className={`pill ${className}`.trim()}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onClick}
      {...rest}
    >
      {content}
    </button>
  );
}
