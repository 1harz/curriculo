import React, { useMemo, useState } from 'react';
import { RollText } from '../RollText';

/** Lista simples com filtros: usada com animações desligadas ou sem WebGL */
export function WorkList({ copy, onSelectProject }) {
  const items = copy.work.items;
  const [activeFilter, setActiveFilter] = useState('all');
  const shown = useMemo(
    () => (activeFilter === 'all' ? items : items.filter((it) => it.roles.includes(activeFilter))),
    [items, activeFilter]
  );

  return (
    <div className="w-list">
      <div className="w-list-head">
        <p className="label">{copy.work.label}</p>
        <h2>{copy.work.heading}</h2>
        <p>{copy.work.lead}</p>
        <div className="w-filters" role="group" aria-label={copy.work.label}>
          {copy.work.filters.map((f) => (
            <button key={f.id} type="button" className="w-filter" aria-pressed={activeFilter === f.id} onClick={() => setActiveFilter(f.id)}>
              {f.label} <b>{f.id === 'all' ? items.length : items.filter((it) => it.roles.includes(f.id)).length}</b>
            </button>
          ))}
        </div>
      </div>

      {shown.map((it, idx) => (
        <article key={it.id} className="w-card">
          <button type="button" className="w-head" onClick={() => onSelectProject(it)}>
            <small>{String(idx + 1).padStart(2, '0')}</small>
            <RollText>{it.name}</RollText>
            {it.status && (
              <span className="w-status">
                <i aria-hidden="true" />
                {it.status}
              </span>
            )}
            <span className="w-role">{it.role}</span>
          </button>
          <button type="button" className="w-media" aria-label={it.name} onClick={() => onSelectProject(it)}>
            <img src={it.image} alt={it.name} loading="lazy" draggable="false" />
          </button>
          <div className="w-info">
            <p className="w-desc" dangerouslySetInnerHTML={{ __html: it.line }} />
            <button type="button" className="w-link" onClick={() => onSelectProject(it)}>
              {it.cta} <i aria-hidden="true">→</i>
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
