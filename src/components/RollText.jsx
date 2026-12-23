import React from 'react';

export function RollText({ children, className = '' }) {
  const text = typeof children === 'string' ? children : String(children ?? '');
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span className="roll" aria-hidden="true">
        {Array.from(text).map((ch, i) => (
          <span key={i} className="ch" style={{ '--i': i }}>
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}
