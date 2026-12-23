import React, { useEffect } from 'react';
import { MagneticPill } from './MagneticPill';

export function ProjectDrawer({ project, copy, motion, onClose, onOpenContact }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const labels = copy.work.drawer;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={project.name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel" data-lenis-prevent>
        <div className="drawer-top">
          <span className="meta">{project.year}{project.status && ` · ${project.status}`}</span>
          <button type="button" className="drawer-close" onClick={onClose}>
            {labels.close} ×
          </button>
        </div>

        <h2 className="drawer-title">{project.name}</h2>

        <div className="drawer-meta-grid">
          <div>
            <span className="meta">{labels.role}</span>
            <p>{project.role}</p>
          </div>
          <div>
            <span className="meta">{labels.context}</span>
            <p>{project.context}</p>
          </div>
        </div>

        <div className="drawer-media">
          <img src={project.image} alt={project.name} />
        </div>

        <p className="drawer-lead" dangerouslySetInnerHTML={{ __html: project.line }} />

        <div className="drawer-block">
          <p className="label">{labels.impact}</p>
          <ul className="drawer-list">
            {project.highlights.map((h, i) => (
              <li key={i}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <p>{h}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="drawer-block">
          <p className="label">{labels.stack}</p>
          <div className="drawer-tags">
            {project.stack.map((tag) => (
              <span key={tag} className="tag-chip">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="drawer-actions">
          {project.href && (
            <MagneticPill as="a" href={project.href} target="_blank" motion={motion}>
              {labels.visit} <i aria-hidden="true">↗</i>
            </MagneticPill>
          )}
          <MagneticPill
            motion={motion}
            onClick={() => {
              onClose();
              onOpenContact?.(project.name);
            }}
          >
            {labels.talk} <i aria-hidden="true">→</i>
          </MagneticPill>
        </div>
      </div>
    </div>
  );
}
