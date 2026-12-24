import * as THREE from 'three';
import { calibrate, createGovernor } from '../../lib/quality';
import { within } from '../../lib/warmup';
import { DEFAULT_PORTAL, PORTALS } from './portals';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Matriz que leva o quadrado 0..1 para quatro cantos quaisquer (perspectiva) */
function toQuad([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const sx = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const h = (dx1 * sy - sx * dy1) / det;
  return new THREE.Matrix3().set(x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1);
}

const apply = (m, x, y) => {
  const e = m.elements;
  const w = e[2] * x + e[5] * y + e[8];
  return [(e[0] * x + e[3] * y + e[6]) / w, (e[1] * x + e[4] * y + e[7]) / w, w];
};

const area = (q) => Math.abs(q.reduce((s, p, i) => s + p[0] * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * p[1], 0)) / 2;
// Resolução em cada nível de qualidade
const RATIOS = [1, 0.8, 0.65];
const UNIT = [[0, 0], [1, 0], [1, 1], [0, 1]];

/**
 * Zoom infinito: cada nível tem uma janela por onde se vê o nível seguinte.
 * Nível 0 é a página (transparente), 1..N são os projetos, N+1 é o fundo da página.
 */
export function createZoomStage(canvas, items) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  if (!renderer.capabilities.isWebGL2) throw new Error('WebGL2 indisponível');
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0, 0);

  const blank = new THREE.DataTexture(new Uint8Array([24, 25, 30, 255]), 1, 1);
  blank.needsUpdate = true;
  const IMG = 0;
  const PAPER = 1;
  const CLEAR = 2;
  let gone = false;
  const levels = [
    { kind: CLEAR, tex: blank, screen: false },
    ...items.map((it) => {
      const lv = { kind: IMG, tex: blank, portal: PORTALS[it.id] || DEFAULT_PORTAL };
      const img = new Image();
      img.src = it.image;
      lv.loading = img.decode().then(() => {
        if (gone) return;
        const t = new THREE.Texture(img);
        t.needsUpdate = true;
        t.anisotropy = 4;
        t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
        lv.tex = t;
        // Foto trocada por uma de outro tamanho: a janela vai para o centro dela
        const { width: iw, height: ih } = t.image;
        const [sw, sh] = lv.portal.size;
        if (iw !== sw || ih !== sh) {
          const [x0, y0, x1, y1] = [iw * 0.4, ih * 0.36, iw * 0.6, ih * 0.56];
          lv.portal = { size: [iw, ih], base: [0, 0, iw, ih], quad: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], screen: true };
          if (W > 1) resize(W, H, gate);
        }
        renderer.initTexture(t);
      });
      return lv;
    }),
    { kind: PAPER, tex: blank },
  ];

  const u = {
    tA: { value: blank }, tB: { value: blank }, tC: { value: blank },
    cA: { value: new THREE.Vector4() }, cB: { value: new THREE.Vector4() }, cC: { value: new THREE.Vector4() },
    uKind: { value: new THREE.Vector3() }, uBez: { value: new THREE.Vector2() }, uLod: { value: new THREE.Vector3() },
    uV: { value: new THREE.Matrix3() }, uQ1: { value: new THREE.Matrix3() }, uQ2: { value: new THREE.Matrix3() },
    uHas: { value: new THREE.Vector2() }, uFill: { value: 1 }, uC: { value: new THREE.Vector2(0.5, 0.5) }, uBlur: { value: 0 },
    uPaper: { value: new THREE.Color() }, uShade: { value: 0 }, uTime: { value: 0 }, uPortrait: { value: 0 }, uAsp: { value: 1.6 }, uTaps: { value: 7 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    blending: THREE.NoBlending,
    depthTest: false,
    vertexShader: 'varying vec2 vS; void main(){ vS=vec2(uv.x,1.-uv.y); gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `
      uniform sampler2D tA,tB,tC; uniform vec4 cA,cB,cC; uniform vec3 uKind,uLod,uPaper; uniform vec2 uBez,uHas,uC;
      uniform mat3 uV,uQ1,uQ2; uniform int uTaps; uniform float uFill,uBlur,uShade,uTime,uPortrait,uAsp; varying vec2 vS;
      vec4 tx(sampler2D t,vec4 c,vec2 n,float lod,float kind){
        if(kind>1.5) return vec4(0.); if(kind>.5) return vec4(uPaper,1.);
        vec2 uv=c.xy+n*c.zw; return vec4(textureLod(t,vec2(uv.x,1.-uv.y),lod).rgb,1.); }
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      // x: dentro da janela, y: moldura, z: brilho em volta
      vec3 win(vec3 h,float bez,out vec2 n){ n=h.xy/h.z; vec2 q=abs(n-.5)-.5; float d=max(q.x,q.y); if(h.z<=0.) return vec3(0.);
        float w=max(fwidth(d),1e-5); w=min(w,.02);
        return vec3(1.-smoothstep(-w,0.,d),bez*(1.-smoothstep(.03-w,.03,d)),bez*exp(-max(d,0.)*7.)*step(-.001,d)); }
      vec4 look(vec2 s){
        vec3 ha=uV*vec3(s,1.); vec2 a=ha.xy/ha.z,b,c; vec4 col=tx(tA,cA,a,uLod.x,uKind.x);
        if(uHas.x>.5){ vec3 w=win(uQ1*vec3(a,1.),uBez.x,b);
          col.rgb+=vec3(.32,.42,.7)*w.z*.3; col=mix(col,vec4(.03,.032,.04,1.),w.y);
          if(w.x>0.){ vec4 B=tx(tB,cB,b,uLod.y,uKind.y);
            if(uHas.y>.5){ vec3 v=win(uQ2*vec3(b,1.),uBez.y,c); B.rgb=mix(B.rgb,vec3(.03,.032,.04),v.y); B=mix(B,tx(tC,cC,c,uLod.z,uKind.z),v.x); }
            col=mix(col,B,w.x*uFill); } }
        return col; }
      void main(){
        vec2 d=vS-uC; vec4 acc=vec4(0.);
        float j=hash(gl_FragCoord.xy+fract(uTime)*61.)-.5;
        // Parado não há borrão: uma leitura basta e o resultado é o mesmo
        int N=uBlur<.002?1:uTaps;
        for(int i=0;i<N;i++){ float k=(float(i)+j)/float(N)-.5; vec2 o=N==1?vec2(0.):d*k*uBlur;
          vec4 x=look(vS+o);
          acc.g+=x.g; acc.a+=x.a;
          acc.r+=x.r; acc.b+=x.b; }
        acc/=float(N);
        // Separação de cor nas bordas, só durante o movimento
        if(uBlur>.004){ float e=dot(d,d)*uBlur*.5; vec4 r=look(vS+d*e), b=look(vS-d*e); acc.r=mix(acc.r,r.r,.6); acc.b=mix(acc.b,b.b,.6); }
        float side=mix(smoothstep(.72,.0,vS.x),0.,uPortrait); float low=smoothstep(.45,1.05,vS.y);
        float sh=clamp(side*.72+low*mix(.34,.92,uPortrait)+smoothstep(.2,0.,vS.y)*.34+smoothstep(.7,1.,vS.x)*.3*(1.-uPortrait),0.,.86)*uShade*acc.a;
        acc.rgb*=1.-sh;
        acc.rgb+=(hash(gl_FragCoord.xy+uTime)-.5)*.022*acc.a;
        gl_FragColor=vec4(clamp(acc.rgb,0.,1.)*1.,acc.a);
      }`,
  });
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const cam = new THREE.Camera();

  let W = 1;
  let H = 1;
  let gate = [0.33, 0.33, 0.34, 0.34];
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  let scale = 1;
  const governor = createGovernor(RATIOS.length - 1, (v) => {
    scale = RATIOS[v];
    renderer.setPixelRatio(ratio * scale);
  });

  /** gateRect: janela da página [x, y, w, h] em fração da tela */
  function resize(w, h, gateRect) {
    W = w;
    H = h;
    gate = gateRect;
    renderer.setPixelRatio(ratio * scale);
    renderer.setSize(W, H, false);
    u.uAsp.value = W / H;
    u.uPortrait.value = W / H < 0.85 ? 1 : 0;
    u.uTaps.value = W / H < 0.85 ? 5 : 7;
    levels.forEach((lv) => {
      if (!lv.portal) return;
      const { size, base, quad } = lv.portal;
      const asp = W / H;
      // No celular a foto afasta um pouco e sobe: o que falta embaixo é espelhado, atrás do texto
      const tall = asp < 0.85;
      const cw = Math.min(base[2], base[3] * asp * (tall ? 1.25 : 1));
      const ch = cw / asp;
      const fx = quad.reduce((s, p) => s + p[0], 0) / 4;
      const fy = quad.reduce((s, p) => s + p[1], 0) / 4;
      const x = clamp(fx - cw / 2, base[0], base[0] + base[2] - cw);
      const y = tall ? fy - ch * 0.33 : clamp(fy - ch / 2, base[1], base[1] + base[3] - ch);
      lv.crop = [x / size[0], y / size[1], cw / size[0], ch / size[1]];
      lv.px = cw;
      lv.quad = quad.map(([a, b]) => [(a - x) / cw, (b - y) / ch]);
      lv.screen = lv.portal.screen;
    });
    const [gx, gy, gw, gh] = gate;
    levels[0].quad = [[gx, gy], [gx + gw, gy], [gx + gw, gy + gh], [gx, gy + gh]];
    levels.forEach((lv) => {
      if (!lv.quad) return;
      lv.ratio = Math.sqrt(area(lv.quad));
      lv.inv = toQuad(lv.quad).invert();
      // A inversa pode trocar o sinal: dentro da janela o divisor precisa ser positivo
      const c = [0, 1].map((a) => lv.quad.reduce((s, p) => s + p[a], 0) / 4);
      if (apply(lv.inv, ...c)[2] < 0) lv.inv.multiplyScalar(-1);
    });
  }

  const view = new THREE.Matrix3();
  /** pos: nível atual + progresso (ex.: 1.4 = 40% do caminho do projeto 1 para o 2) */
  function render({ pos, blur, shade, time, mx, my, paper }) {
    const k = Math.min(levels.length - 2, Math.max(0, Math.floor(pos)));
    const f = pos - k;
    const lv = levels[k];
    const e = (1 - Math.pow(lv.ratio, f)) / (1 - lv.ratio);
    const sway = (k === 0 ? 0 : (1 - e) * clamp(f / 0.05)) * 0.012;
    const quad = UNIT.map(([a, b], i) => [
      a + (lv.quad[i][0] - a) * e + (0.5 - a) * sway * 2 + mx * sway,
      b + (lv.quad[i][1] - b) * e + (0.5 - b) * sway * 2 + my * sway,
    ]);
    view.copy(toQuad(quad));
    const B = levels[k + 1];
    const C = levels[k + 2];
    u.uV.value.copy(view);
    u.uQ1.value.copy(lv.inv);
    if (B.inv) u.uQ2.value.copy(B.inv);
    [[u.tA, u.cA, lv], [u.tB, u.cB, B], [u.tC, u.cC, C]].forEach(([t, c, l]) => {
      t.value = l?.tex || blank;
      if (l?.crop) c.value.set(...l.crop);
    });
    u.uKind.value.set(lv.kind, B.kind, C ? C.kind : 0);
    u.uHas.value.set(1, C && C.kind !== PAPER ? 1 : 0);
    // A tela do último projeto só vira página quando a câmera chega perto
    const p = clamp((f - 0.14) / 0.4);
    u.uFill.value = B.kind === PAPER ? p * p * (3 - 2 * p) : 1;
    u.uBez.value.set(lv.screen ? 1 : 0, B.screen ? 1 : 0);
    const buf = W * renderer.getPixelRatio();
    const zoom = Math.pow(lv.ratio, f);
    const lod = (l, z) => (l?.px ? Math.max(0, Math.log2((l.px * z) / buf)) : 0);
    u.uLod.value.set(lod(lv, zoom), lod(B, zoom / lv.ratio), B.ratio ? lod(C, zoom / lv.ratio / B.ratio) : 0);

    const inv = view.clone().invert();
    const mid = [0, 1].map((a) => lv.quad.reduce((s, p) => s + p[a], 0) / 4);
    const [cx, cy] = apply(inv, ...mid);
    u.uC.value.set(cx, cy);
    u.uBlur.value = blur;
    u.uShade.value = shade;
    u.uTime.value = time % 100;
    u.uPaper.value.copy(paper);
    renderer.render(scene, cam);

    // Escala e deslocamento da página (nível 0) e posição da janela na tela
    const s = 1 / (quad[1][0] - quad[0][0]);
    const corner = apply(inv, ...lv.quad[0]);
    return { page: k === 0 ? { s, x: -quad[0][0] * s * W, y: -quad[0][1] * s * H } : null, corner: [corner[0] * W, corner[1] * H] };
  }

  /** Espera as fotos chegarem, compila o efeito e mede o aparelho antes de a página abrir */
  async function warm(step, paper) {
    const photos = levels.filter((l) => l.loading);
    let n = 0;
    await Promise.all(photos.map((l) => within(l.loading, 6000).then(() => step((++n / photos.length) * 0.8))));
    const draw = () => render({ pos: 1.6, blur: 0.12, shade: 1, time: 0, mx: 0, my: 0, paper });
    draw();
    await step(0.9);
    await calibrate({ governor, max: RATIOS.length - 1, budget: 9, gl: renderer.getContext(), draw, pause: () => step(0.95) });
  }

  return {
    resize,
    render,
    warm,
    measure: governor.sample,
    destroy() {
      gone = true;
      levels.forEach((l) => l.tex.dispose());
      mesh.geometry.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}
