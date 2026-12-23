import React, { useState } from 'react';
import { OTHER_SITES } from '../data/content';

function Tile({ site, tag, copy, motion }) {
  const [photo, setPhoto] = useState(true);
  const Root = site.url ? 'a' : 'div';
  // Inclina o quadrado na direção do mouse
  const tilt = (e) => {
    if (!motion || e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--rx', `${((0.5 - (e.clientY - r.top) / r.height) * 12).toFixed(2)}deg`);
  };
  const reset = (e) => {
    e.currentTarget.style.removeProperty('--rx');
    e.currentTarget.style.removeProperty('--ry');
  };

  return (
    <Root
      className="more-tile"
      style={{ '--c1': site.colors[0], '--c2': site.colors[1] }}
      onPointerMove={tilt}
      onPointerLeave={reset}
      {...(site.url ? { href: site.url, target: '_blank', rel: 'noreferrer' } : {})}
    >
      {photo && (
        <>
          <img src={`./images/sites/${site.id}.jpg`} alt="" loading="lazy" onError={() => setPhoto(false)} />
          <span className="more-shade" aria-hidden="true" />
        </>
      )}
      <span className="more-glyph" aria-hidden="true">{site.name[0]}</span>
      <span className="more-tag">{tag}</span>
      <span>
        <b className="more-name">{site.name}</b>
        <span className="more-go">{site.url ? `${copy.visit} ↗` : copy.soon}</span>
      </span>
    </Root>
  );
}

export function OtherProjects({ copy, motion }) {
  return (
    <section className="more-sec recede" id="more" aria-labelledby="moreTitle">
      <div className="wrap">
        <div className="sec-head">
          <p className="label">{copy.more.label}</p>
          <h2 className="sec-title" id="moreTitle">
            {copy.more.heading}
          </h2>
          <p className="sec-lead">{copy.more.lead}</p>
        </div>
        <div className="more-grid">
          {OTHER_SITES.map((site, i) => (
            <Tile key={site.id} site={site} tag={copy.more.tags[i]} copy={copy.more} motion={motion} />
          ))}
        </div>
      </div>
    </section>
  );
}
