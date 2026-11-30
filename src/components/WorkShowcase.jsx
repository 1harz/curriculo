import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RollText } from './RollText';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const outCubic = (x) => 1 - Math.pow(1 - x, 3);
const rnd = (a, b) => a + Math.random() * (b - a);

const NOISE_GLSL = `
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  vec2 curl(vec2 p){float e=.05;
    float a=vnoise(p+vec2(0,e)),b=vnoise(p-vec2(0,e)),c=vnoise(p+vec2(e,0)),d=vnoise(p-vec2(e,0));
    return vec2(a-b,d-c)/(2.*e);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vnoise(p);p=p*2.03+17.1;a*=.5;}return v;}
`;

export function WorkShowcase({ copy, motion, dark, onSelectProject, lenisRef }) {
  const items = copy.work.items;
  const N = items.length;

  const workRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const copyColRef = useRef(null);
  const titleRef = useRef(null);
  const metaRef = useRef(null);
  const lineRef = useRef(null);
  const ctaRef = useRef(null);
  const numRef = useRef(null);
  const idxBtnsRef = useRef([]);

  const [glActive, setGlActive] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const activeIdxRef = useRef(0);
  const goRef = useRef(() => {});

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') return items;
    return items.filter((it) => it.roles.includes(activeFilter));
  }, [items, activeFilter]);

  useEffect(() => {
    const work = workRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    const copyEl = copyColRef.current;
    const titleEl = titleRef.current;
    const metaEl = metaRef.current;
    const lineEl = lineRef.current;
    const ctaEl = ctaRef.current;
    const numEl = numRef.current;
    if (!work || !stage || !canvas || !frame || !copyEl || !titleEl) return;

    let renderer = null;
    let broken = false;
    try {
      THREE.ColorManagement.enabled = false;
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
      renderer.setClearColor(0x000000, 0);
      renderer.debug.onShaderError = () => {
        broken = true;
        updateMode();
      };
    } catch {
      renderer = null;
    }

    const hasGL = !!renderer && renderer.capabilities.isWebGL2;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 10, 10000);
    let D = 1000;

    const paper = new THREE.Color();
    const ink = new THREE.Color();
    const isNight = () => document.documentElement.classList.contains('dark');

    function readColors() {
      const cs = getComputedStyle(document.documentElement);
      try {
        paper.set(cs.getPropertyValue('--bg').trim() || '#E9E9E6');
      } catch {
        paper.set(isNight() ? '#0F0F11' : '#E9E9E6');
      }
      try {
        ink.set(cs.getPropertyValue('--ink').trim() || '#111111');
      } catch {
        ink.set(isNight() ? '#EDEDE8' : '#111111');
      }
    }
    readColors();

    const blank = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    blank.needsUpdate = true;

    const tex = items.map(() => null);
    const asp = items.map(() => new THREE.Vector2(16, 10));

    if (hasGL) {
      const tl = new THREE.TextureLoader();
      items.forEach((it, i) => {
        tl.load(it.image, (t) => {
          t.minFilter = THREE.LinearMipmapLinearFilter;
          t.generateMipmaps = true;
          t.anisotropy = renderer.capabilities.getMaxAnisotropy();
          tex[i] = t;
          asp[i].set(t.image.width, t.image.height);
        });
      });
    }

    const PAD = 0.16;
    const pu = {
      tA: { value: blank },
      tB: { value: blank },
      aA: { value: new THREE.Vector2(16, 10) },
      aB: { value: new THREE.Vector2(16, 10) },
      uSize: { value: new THREE.Vector2(800, 500) },
      uPadPx: { value: 80 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMix: { value: 0 },
      uEA: { value: 1 },
      uEB: { value: 0 },
      uT: { value: 0 },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uNight: { value: 0 },
      uSeed: { value: 1 },
      uPaper: { value: paper },
      uInk: { value: ink },
    };

    const planeGeo = new THREE.PlaneGeometry(1, 1, 96, 60);
    const planeMat = new THREE.ShaderMaterial({
      uniforms: pu,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        uniform vec2 uSize,uMouse; uniform float uT,uTime,uHover,uPadPx;
        varying vec2 vUv;
        void main(){
          vUv=uv; vec3 p=position;
          vec2 full=uSize+2.*uPadPx, pu=((uv-.5)*full)/uSize+.5;
          float b=sin(clamp(pu.x,0.,1.)*3.14159)*sin(clamp(pu.y,0.,1.)*3.14159);
          p.z-=b*uT*uSize.y*.12;
          p.z+=sin(pu.x*5.+uTime*.9)*sin(pu.y*4.-uTime*.7)*uT*uSize.y*.035;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader: `
        uniform sampler2D tA,tB;
        uniform vec2 aA,aB,uSize,uMouse;
        uniform float uMix,uEA,uEB,uTime,uHover,uNight,uSeed,uPadPx;
        uniform vec3 uPaper,uInk;
        varying vec2 vUv;
        ${NOISE_GLSL}
        float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
        vec2 cover(vec2 uv,vec2 a){float fa=uSize.x/uSize.y,r=a.x/a.y;vec2 s=vec2(1.);if(r>fa)s.x=fa/r;else s.y=r/fa;return (uv-.5)*s+.5;}
        vec3 pic(sampler2D t,vec2 a,vec2 uv,float e){ if(e>.5) return uPaper; return texture2D(t,cover(clamp(uv,0.,1.),a)).rgb; }
        const vec3 LW=vec3(.299,.587,.114);
        const vec3 LH=vec3(-.247,.329,.911);
        float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
        float glit(vec2 fc,float seed,float dens,vec3 n){
          vec2 gp=fc/2.4; vec2 c=floor(gp)+seed; vec2 f=fract(gp)-.5;
          float r1=h1(c),r2=h1(c+17.31),r3=h1(c+43.7);
          if(r1>dens) return 0.;
          vec2 o=(vec2(r2,r3)-.5)*.4;
          float dm=1.-smoothstep(.1,.42,length(f-o));
          float tw=pow(.5+.5*sin(uTime*(1.1+r3*4.)+r1*90.),12.);
          vec3 fN=normalize(n+vec3((r2-.5)*2.2,(r3-.5)*2.2,0.));
          float hit=pow(max(dot(fN,LH),0.),140.);
          return dm*(.3+.55*r2+tw*1.5+hit*2.6);
        }
        void main(){
          vec2 full=uSize+2.*uPadPx;
          vec2 px=(vUv-.5)*full;
          vec2 uv=px/uSize+.5;
          float sd=rbox(px,uSize*.5,8.);
          float inside=1.-smoothstep(-1.,.5,sd);

          vec2 dm=(uv-uMouse)*uSize; float d=length(dm), rr=uSize.y*.22;
          float rip=sin(d*.075-uTime*3.2)*exp(-d*d/(2.*rr*rr))*uHover;
          vec2 uvr=uv+dm/max(d,1.)*rip*.009;

          float ar=uSize.x/uSize.y;
          vec2 q=uv*vec2(ar,1.);
          vec2 w=vec2(fbm(q*1.5+uSeed),fbm(q*1.5+uSeed+5.2));
          vec2 qw=q+(w-.5)*1.1+vec2(uMix*.18,-uMix*.12);
          float dd=1e3;
          for(int i=0;i<3;i++){
            vec2 c=vec2(hash(vec2(uSeed,float(i)*1.7)),hash(vec2(float(i)*2.3,uSeed+3.)));
            c=(c*.7+.15)*vec2(ar,1.);
            dd=min(dd,length(qw-c)/ar*1.4);
          }
          float W=1.1, s=clamp(uMix*(1.+W)-clamp(dd,0.,1.)*W,0.,1.);
          float bell=sin(s*3.14159);
          float f1=fbm(qw*2.6+vec2(uMix*1.1,uTime*.02));
          float ridge=1.-abs(fbm(qw*4.5-uMix*.7)*2.-1.);
          float wash=smoothstep(.28,.62,f1+bell*.18)*.42;
          float core=smoothstep(.55,.82,f1+bell*.12)*.38;
          float thread=pow(ridge,6.)*.32;
          float ink=clamp(bell*(wash+core+thread),0.,.9);

          vec3 a=pic(tA,aA,uvr,uEA), b=pic(tB,aB,uvr,uEB);
          float soak=smoothstep(0.,.5,s)*(1.-uEA);
          vec3 ca=mix(a,mix(vec3(dot(a,LW)),uPaper,.2),soak*.6);
          float dev=smoothstep(.45,1.,s);
          vec3 cb=mix(mix(uPaper,vec3(dot(b,LW)),.5),b,dev*dev*(3.-2.*dev));
          vec3 col=mix(ca,cb,smoothstep(.38,.62,s));

          vec3 tint=vec3(.96,.85,.64);
          vec3 inkC=uNight>.5?uPaper+tint*.09:uInk;
          float hand=smoothstep(.38,.62,s);
          float picA=inside*mix(1.-uEA,1.-uEB,hand);
          float sdp=max(sd,0.), tend=smoothstep(.5,.8,f1+ridge*.2);
          float spill=ink*(1.-smoothstep(0.,uPadPx*.85,sdp))*mix(1.,tend*.75,smoothstep(0.,uPadPx*.35,sdp));
          float inkA=mix(spill,ink,inside);
          float outA=inkA+picA*(1.-inkA);
          vec3 rgb=(inkC*inkA+col*picA*(1.-inkA))/max(outA,1e-4);
          if(uNight>.5){
            vec3 n=normalize(vec3(curl(qw*3.+uTime*.05)*.35,.4));
            vec2 vel=curl(qw*1.6)*14.;
            float T=.7, ph=uTime/T, pa=fract(ph), pb=fract(ph+.5);
            float wa=1.-abs(2.*pa-1.), wb=1.-wa;
            float sa=mod(floor(ph),61.)*7.13, sb=mod(floor(ph+.5),61.)*7.13+311.7;
            float dens=clamp(inkA*1.15,0.,.85);
            float g=glit(gl_FragCoord.xy-vel*pa*T,sa,dens,n)*wa+glit(gl_FragCoord.xy-vel*pb*T,sb,dens,n)*wb;
            vec3 E=tint*g;
            float a2=clamp(outA+dot(E,LW),0.,1.);
            rgb=(rgb*outA+E)/max(a2,1e-4); outA=a2;
          }
          gl_FragColor=vec4(rgb,outA);
        }`,
    });

    const plane = new THREE.Mesh(planeGeo, planeMat);

    // Floating ink dust particles mid-transition
    const NP = 420;
    const pUv = new Float32Array(NP * 2);
    const pR = new Float32Array(NP * 4);
    for (let i = 0; i < NP; i++) {
      pUv[i * 2] = Math.random();
      pUv[i * 2 + 1] = Math.random();
      for (let j = 0; j < 4; j++) pR[i * 4 + j] = Math.random();
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
    pg.setAttribute('aUv', new THREE.BufferAttribute(pUv, 2));
    pg.setAttribute('aR', new THREE.BufferAttribute(pR, 4));
    const du = {
      uSize: pu.uSize,
      uMix: pu.uMix,
      uTime: pu.uTime,
      uNight: pu.uNight,
      uInk: { value: ink },
      uPx: { value: 1 },
      uD: { value: 1000 },
    };
    const dustMat = new THREE.ShaderMaterial({
      uniforms: du,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        attribute vec2 aUv; attribute vec4 aR;
        uniform vec2 uSize; uniform float uMix,uTime,uPx,uD;
        varying float vA;
        void main(){
          float s=clamp(uMix*2.-aR.x,0.,1.);
          float a=sin(s*3.14159);
          vec3 p=vec3((aUv-.5)*uSize,0.);
          float t=uTime*.25+aR.w*6.2832;
          p.xy+=vec2(sin(t+aR.y*4.),cos(t*.8+aR.z*5.))*uSize.y*.06*a;
          p.xy+=(aUv-.5)*uSize*.18*a*aR.z;
          p.z+=a*(30.+aR.z*240.);
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*mv;
          gl_PointSize=(4.+aR.y*aR.y*14.)*uPx*(uD/-mv.z);
          vA=a*(.14+.32*aR.x);
        }`,
      fragmentShader: `
        uniform vec3 uInk; uniform float uNight;
        varying float vA;
        void main(){
          float r=length(gl_PointCoord-.5)*2.;
          float a=(1.-smoothstep(.2,1.,r))*vA; if(a<.005) discard;
          gl_FragColor=vec4(uNight>.5?vec3(.95,.86,.68):uInk,a);
        }`,
    });
    const dust = new THREE.Points(pg, dustMat);
    dust.frustumCulled = false;

    const group = new THREE.Group();
    group.add(plane);
    group.add(dust);
    scene.add(group);

    let tok = 0;
    let shown = -1;
    const rest = [metaEl, lineEl, ctaEl].filter(Boolean);

    function fillCopy(it) {
      if (metaEl) {
        metaEl.innerHTML =
          `<span>${it.role}</span>` +
          (it.status ? `<span class="live"><i aria-hidden="true"></i>${it.status}</span>` : '');
      }
      if (lineEl) lineEl.innerHTML = it.line;
      if (ctaEl) ctaEl.innerHTML = `${it.cta} <i aria-hidden="true">→</i>`;
    }

    function buildTitle(name) {
      titleEl.textContent = '';
      titleEl.style.fontSize = '';
      titleEl.setAttribute('aria-label', name);
      const L = [];
      name.split(' ').forEach((w, wi) => {
        if (wi) titleEl.appendChild(document.createTextNode(' '));
        const wd = document.createElement('span');
        wd.className = 'wd';
        wd.setAttribute('aria-hidden', 'true');
        for (const ch of w) {
          const s = document.createElement('span');
          s.className = 'ch';
          s.textContent = ch;
          wd.appendChild(s);
          L.push(s);
        }
        titleEl.appendChild(wd);
      });
      const cw = copyEl.clientWidth;
      const widths = Array.from(titleEl.querySelectorAll('.wd')).map((w) => w.offsetWidth);
      const widest = widths.length ? Math.max(...widths) : 0;
      if (cw > 0 && widest > cw) {
        titleEl.style.fontSize =
          (parseFloat(getComputedStyle(titleEl).fontSize) * (cw / widest) * 0.96).toFixed(1) + 'px';
      }
      return L;
    }

    function setCopy(k, instant = false) {
      if (k === shown) return;
      shown = k;
      activeIdxRef.current = k;
      const it = items[k];
      const t = ++tok;
      if (numEl) numEl.textContent = String(k + 1).padStart(2, '0');
      idxBtnsRef.current.forEach((b, i) => {
        if (!b) return;
        b.classList.toggle('on', i === k);
        if (i === k) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });

      if (instant || !motion || !Element.prototype.animate) {
        buildTitle(it.name);
        fillCopy(it);
        rest.forEach((el) => el.getAnimations?.().forEach((a) => a.cancel()));
        return;
      }

      titleEl.querySelectorAll('.ch').forEach((l) =>
        l.animate(
          [
            { filter: 'blur(0px)', opacity: 1, transform: 'none' },
            { filter: 'blur(18px)', opacity: 0, transform: `translateY(${rnd(-16, 16)}px) scale(1.25)` },
          ],
          { duration: 480, delay: rnd(0, 140), easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
        )
      );
      rest.forEach((el, i) =>
        el.animate(
          [
            { opacity: 1, transform: 'none', filter: 'blur(0px)' },
            { opacity: 0, transform: 'translateY(-8px)', filter: 'blur(8px)' },
          ],
          { duration: 380, delay: i * 40, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
        )
      );
      setTimeout(() => {
        if (t !== tok) return;
        buildTitle(it.name).forEach((l) =>
          l.animate(
            [
              { filter: 'blur(18px)', opacity: 0, transform: 'scale(1.25)' },
              { filter: 'blur(0px)', opacity: 1, transform: 'none' },
            ],
            { duration: 840, delay: rnd(0, 280), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }
          )
        );
        fillCopy(it);
        rest.forEach((el, i) =>
          el.animate(
            [
              { opacity: 0, transform: 'translateY(10px)', filter: 'blur(8px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0px)' },
            ],
            { duration: 840, delay: 220 + i * 100, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }
          )
        );
      }, 480);
    }

    const IN = 1.9;
    const PER = 2.1;
    const OUT = 1.2;
    const LEAD = 0.5;
    let W = 1;
    let H = 1;
    let L = 1;
    let on = false;
    let sized = '';

    function layout() {
      W = window.innerWidth;
      H = window.innerHeight;
      if (!on) {
        work.style.height = '';
        sized = '';
        return;
      }
      const key = `${W}x${H}:${N}`;
      if (key === sized) return;
      sized = key;
      L = H * (IN + (N - 1) * PER + OUT);
      work.style.height = `${L + H - LEAD * H}px`;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      D = H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      camera.position.set(0, 0, D);
      camera.updateProjectionMatrix();
      du.uPx.value = renderer.getPixelRatio();
      du.uD.value = D;
      if (shown > -1) {
        const k = shown;
        shown = -1;
        setCopy(k, true);
      }
    }

    function yFor(k) {
      const top = work.getBoundingClientRect().top + window.scrollY;
      return top + H * (IN - LEAD + PER * Math.min(N - 1, k + (k < N - 1 ? 0.12 : 0)));
    }

    goRef.current = (k) => {
      const y = yFor(k);
      if (lenisRef?.current) {
        lenisRef.current.scrollTo(y, { duration: 1.3 + Math.abs(k - shown) * 0.22 });
      } else {
        window.scrollTo({ top: y, behavior: motion ? 'smooth' : 'auto' });
      }
    };

    let hovT = 0;
    let hov = 0;
    let mx = 0.5;
    let my = 0.5;

    const onEnter = (e) => {
      if (e.pointerType !== 'touch') {
        hovT = 1;
        setHintUsed(true);
      }
    };
    const onLeave = () => {
      hovT = 0;
    };
    const onMove = (e) => {
      const b = frame.getBoundingClientRect();
      mx = (e.clientX - b.left) / b.width;
      my = (e.clientY - b.top) / b.height;
    };
    frame.addEventListener('pointerenter', onEnter);
    frame.addEventListener('pointerleave', onLeave);
    frame.addEventListener('pointermove', onMove, { passive: true });

    let tS = 0;
    let last = performance.now();
    let first = true;
    let rx = 0;
    let ry = 0;
    let raf = 0;

    function tick(now) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!on) return;

      const r = work.getBoundingClientRect();
      if (r.bottom < -40 || r.top > H + 40) {
        first = true;
        return;
      }

      const t = clamp(LEAD * H - r.top, 0, L);
      if (first || Math.abs(t - tS) > H * 1.5) tS = t;
      else tS += (t - tS) * (1 - Math.exp(-dt * 3.8));
      first = false;

      const enter = clamp(tS / (IN * H), 0, 1);
      const leave = clamp((tS - (IN + (N - 1) * PER) * H) / (OUT * H), 0, 1);
      const posS = clamp((tS - IN * H) / (PER * H), 0, N - 1);

      const k = Math.min(N - 1, Math.floor(posS + 1e-4));
      const f = posS - k;
      let A = k;
      let B = Math.min(N - 1, k + 1);
      let eA = 0;
      let eB = 0;
      let mix = k >= N - 1 ? 0 : sm(0.25, 1, f);
      let act;

      if (enter < 1) {
        A = 0;
        B = 0;
        eA = 1;
        mix = sm(0.12, 0.92, enter);
        act = 0;
      } else if (leave > 0) {
        A = N - 1;
        B = N - 1;
        eB = 1;
        mix = sm(0.05, 0.9, leave);
        act = N - 1;
      } else {
        act = mix > 0.5 ? B : A;
      }

      pu.uSeed.value = 1.3 + A * 4.7 + B * 2.9 + eA * 11 + eB * 17;
      const dir = (A + B) % 2 ? -1 : 1;
      setCopy(act);

      copyEl.style.opacity = (sm(0.7, 1, enter) * (1 - sm(0.05, 0.5, leave))).toFixed(3);
      stage.style.setProperty('--in', (sm(0.15, 0.6, enter) * (1 - sm(0.6, 1, leave))).toFixed(3));

      pu.tA.value = eA ? blank : tex[A] || blank;
      pu.aA.value.copy(asp[A]);
      pu.uEA.value = eA || !tex[A] ? 1 : 0;
      pu.tB.value = eB ? blank : tex[B] || blank;
      pu.aB.value.copy(asp[B]);
      pu.uEB.value = eB || !tex[B] ? 1 : 0;
      pu.uMix.value = mix;
      const midv = Math.sin(Math.PI * mix);
      pu.uT.value = midv;
      pu.uTime.value = now / 1000;
      pu.uNight.value = isNight() ? 1 : 0;

      idxBtnsRef.current.forEach((b, i) => {
        if (b) b.style.setProperty('--f', clamp(posS - i + 0.5, 0, 1).toFixed(3));
      });

      const b = frame.getBoundingClientRect();
      const pad = Math.round(b.height * PAD);
      plane.scale.set(b.width + pad * 2, b.height + pad * 2, 1);
      pu.uSize.value.set(b.width, b.height);
      pu.uPadPx.value = pad;
      hov += (hovT - hov) * (1 - Math.exp(-dt * 8));
      pu.uHover.value = hov;
      pu.uMouse.value.set(mx, 1 - my);
      rx += ((hovT ? (my - 0.5) * 0.05 : 0) - rx) * (1 - Math.exp(-dt * 4));
      ry += ((hovT ? (mx - 0.5) * 0.07 : 0) - ry) * (1 - Math.exp(-dt * 4));

      const far = 1 - outCubic(sm(0, 0.95, enter));
      const sink = sm(0, 1, leave);
      const depth = far * 1900 + sink * sink * 900;
      group.position.set(
        b.left + b.width / 2 - W / 2 - far * W * 0.06,
        H / 2 - (b.top + b.height / 2) - far * H * 0.1 + sink * H * 0.05,
        -midv * 120 - depth
      );
      group.rotation.set(
        rx + midv * 0.05 + far * 0.55 - sink * 0.25,
        ry + midv * 0.14 * dir - far * 0.35 + sink * 0.2,
        far * 0.06
      );

      try {
        renderer.render(scene, camera);
      } catch {
        broken = true;
        updateMode();
      }
    }

    function updateMode() {
      const was = on;
      on = hasGL && !broken && motion && window.innerWidth > 960 && window.innerHeight > 560;
      setGlActive(on);
      if (on && !was) {
        first = true;
        shown = -1;
        setCopy(0, true);
      }
      layout();
    }

    updateMode();
    window.addEventListener('resize', updateMode);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        sized = '';
        layout();
      });
    }

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateMode);
      frame.removeEventListener('pointerenter', onEnter);
      frame.removeEventListener('pointerleave', onLeave);
      frame.removeEventListener('pointermove', onMove);
      tex.forEach((t) => t?.dispose());
      blank.dispose();
      planeGeo.dispose();
      planeMat.dispose();
      pg.dispose();
      dustMat.dispose();
      renderer?.dispose();
    };
  }, [items, motion, dark, N, lenisRef]);

  return (
    <section
      className={`work ${glActive ? 'gl' : 'static'}`.trim()}
      id="work"
      ref={workRef}
      aria-label={copy.work.label}
    >
      {/* Desktop pinned WebGL 3D Ink-Wash Stage */}
      <div className="w-stage" ref={stageRef}>
        <canvas className="w-gl" ref={canvasRef} aria-hidden="true" />
        <div className="w-top">
          <p className="label">{copy.work.label}</p>
          <p className="w-count" aria-hidden="true">
            <span ref={numRef}>01</span> / <span>{String(N).padStart(2, '0')}</span>
          </p>
        </div>

        <div className="w-copy" ref={copyColRef}>
          <h3 className="w-title" ref={titleRef}>
            {items[0].name}
          </h3>
          <p className="w-meta" ref={metaRef} />
          <p className="w-line" ref={lineRef} />
          <button
            type="button"
            className="w-cta"
            ref={ctaRef}
            onClick={() => onSelectProject(items[activeIdxRef.current])}
          >
            {items[0].cta} <i aria-hidden="true">→</i>
          </button>
        </div>

        <button
          type="button"
          className="w-frame"
          ref={frameRef}
          data-cursor="small"
          aria-label={copy.work.ctaDefault}
          onClick={() => onSelectProject(items[activeIdxRef.current])}
        />

        <p className={`w-hint ${hintUsed ? 'used' : ''}`.trim()} aria-hidden="true">
          {copy.work.hint}
        </p>

        <ol className="w-index" aria-label="Projects">
          {items.map((it, idx) => (
            <li key={it.id}>
              <button
                type="button"
                ref={(el) => {
                  idxBtnsRef.current[idx] = el;
                }}
                onClick={() => goRef.current(idx)}
              >
                <small>{String(idx + 1).padStart(2, '0')}</small>
                <span>{it.name}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* Fallback / Mobile / Motion-off Stacked Gallery with Filters */}
      <div className="w-list">
        <div className="w-list-head">
          <p className="label">{copy.work.label}</p>
          <h2 id="workTitle">{copy.work.heading}</h2>
          <p>{copy.work.lead}</p>
          <div className="w-filters" role="group" aria-label="Filter projects">
            {copy.work.filters.map((f) => {
              const count =
                f.id === 'all' ? items.length : items.filter((it) => it.roles.includes(f.id)).length;
              return (
                <button
                  key={f.id}
                  type="button"
                  className="w-filter"
                  aria-pressed={activeFilter === f.id ? 'true' : 'false'}
                  onClick={() => setActiveFilter(f.id)}
                >
                  {f.label} <b>{count}</b>
                </button>
              );
            })}
          </div>
        </div>

        {filteredItems.map((it, idx) => (
          <article key={it.id} className="w-card">
            <button
              type="button"
              className="w-head"
              onClick={() => onSelectProject(it)}
            >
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

            <button
              type="button"
              className="w-media"
              aria-label={it.name}
              onClick={() => onSelectProject(it)}
            >
              <img src={it.image} alt={it.name} loading="lazy" draggable="false" />
            </button>

            <div className="w-info">
              <p className="w-desc" dangerouslySetInnerHTML={{ __html: it.line }} />
              <button
                type="button"
                className="w-link"
                onClick={() => onSelectProject(it)}
              >
                {it.cta} <i aria-hidden="true">→</i>
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
