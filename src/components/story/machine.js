import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { AREAS } from './areas';
import {
  PCB, SCREEN_W, SCREEN_H, apiLayer, atlas, batteryTexture, dbLayer, dieTexture, emblemTexture, pcbTextures, seeded, uiLayer,
} from './textures';

export function texFrom(canvas, srgb = true) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Brilho somado ao fundo da página sem escurecer o que está atrás do canvas */
export const GLOW = {
  transparent: true,
  depthWrite: false,
  toneMapped: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
};

function roundRect(w, d, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + d - r);
  s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + d);
  s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

// Extrusão deitada: a forma fica no plano XZ e a espessura sobe em Y
function slab(shape, height, bevel = 0.0012) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: height - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 40,
  });
  g.translate(0, 0, bevel);
  g.rotateX(-Math.PI / 2);
  return g;
}

/* ---------- Teclado: linhas com a largura de cada tecla ---------- */
const ROWS = [
  [['esc', 1], ['F1', 1], ['F2', 1], ['F3', 1], ['F4', 1], ['F5', 1], ['F6', 1], ['F7', 1], ['F8', 1], ['F9', 1], ['F10', 1], ['F11', 1], ['F12', 1], ['prt', 1], ['del', 1]],
  [['`', 1], ...'1234567890-='.split('').map((k) => [k, 1]), ['back', 2]],
  [['tab', 1.5], ...'QWERTYUIOP[]'.split('').map((k) => [k, 1]), ['\\', 1.5]],
  [['caps', 1.75], ..."ASDFGHJKL;'".split('').map((k) => [k, 1]), ['enter', 2.25]],
  [['shift', 2.25], ...'ZXCVBNM,./'.split('').map((k) => [k, 1]), ['shift', 2.75]],
  [['fn', 1], ['ctrl', 1], ['alt', 1], ['cmd', 1.25], [' ', 6.25], ['cmd', 1.25], ['←', 1], ['↓', 1.125], ['→', 1.125]],
];
const UNIT = 0.187;

function buildKeys(mat) {
  const list = [];
  let z = -0.86;
  ROWS.forEach((row, r) => {
    const h = r ? 0.176 : 0.1;
    let x = -7.5 * UNIT;
    z += h / 2;
    row.forEach(([label, w]) => {
      list.push({ label, x: x + (w * UNIT) / 2, z, w: w * UNIT - 0.022, d: h - 0.02 });
      x += w * UNIT;
    });
    z += h / 2;
  });
  const caps = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.09), mat, list.length);
  caps.castShadow = true;
  caps.receiveShadow = true;
  const labels = [...new Set(list.map((k) => k.label))];
  const at = atlas(labels);
  const geo = new THREE.PlaneGeometry(0.13, 0.13).rotateX(-Math.PI / 2);
  const cell = new Float32Array(list.length * 2);
  list.forEach((k, i) => {
    const n = labels.indexOf(k.label);
    cell.set([n % at.cols, at.rows - 1 - Math.floor(n / at.cols)], i * 2);
  });
  geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(cell, 2));
  const glyphMat = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: texFrom(at.canvas) }, uGrid: { value: new THREE.Vector2(at.cols, at.rows) }, uAccent: { value: new THREE.Color() }, uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec2 aCell; uniform vec2 uGrid; varying vec2 vUv; varying float vX;
      void main(){ vUv=(uv+aCell)/uGrid; vec4 p=instanceMatrix*vec4(position,1.); vX=p.x+p.z*.6; gl_Position=projectionMatrix*modelViewMatrix*p; }`,
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uAccent; uniform float uTime; varying vec2 vUv; varying float vX;
      void main(){ float a=texture2D(uMap,vUv).a; float w=pow(.5+.5*sin(vX*2.2-uTime*1.6),6.);
        gl_FragColor=vec4(mix(vec3(.86,.88,.94),uAccent*1.15,w),a*(.62+w*.38)); }`,
  });
  const glyphs = new THREE.InstancedMesh(geo, glyphMat, list.length);
  glyphs.frustumCulled = false;
  caps.frustumCulled = false;
  return { list, caps, glyphs, glyphMat, press: new Float32Array(list.length) };
}

/* ---------- Ventoinha ---------- */
function buildFan(mats) {
  const g = new THREE.Group();
  const R = 0.38;
  const plate = roundRect(0.9, 0.9, 0.12);
  plate.holes.push(new THREE.Path().absarc(0, 0, R, 0, Math.PI * 2, true));
  const shroud = new THREE.Mesh(slab(plate, 0.075, 0.008), mats.dark);
  g.add(shroud);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.012, 12, 80).rotateX(Math.PI / 2), mats.copper);
  ring.position.y = 0.076;
  g.add(ring);

  const rotor = new THREE.Group();
  rotor.position.y = 0.04;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.062, 40), mats.metal);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.066, 32), mats.dark);
  rotor.add(hub, cap);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.115, 0, 0), new THREE.Vector3(0.24, 0, 0.03), new THREE.Vector3(0.345, 0, 0.16));
  const N = 14;
  const pos = [];
  const idx = [];
  for (let i = 0; i <= N; i++) {
    const p = curve.getPoint(i / N);
    const lean = 0.014 + (i / N) * 0.02;
    pos.push(p.x, 0.024, p.z - lean, p.x, -0.024, p.z + lean);
    if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const blade = new THREE.BufferGeometry();
  blade.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  blade.setIndex(idx);
  blade.computeVertexNormals();
  const count = 29;
  const blades = new THREE.InstancedMesh(blade, mats.blade, count);
  const m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) blades.setMatrixAt(i, m.makeRotationY((i / count) * Math.PI * 2));
  blades.castShadow = true;
  rotor.add(blades);
  g.add(rotor);
  shroud.castShadow = shroud.receiveShadow = true;
  return { group: g, rotor };
}

/* ---------- Placa-mãe ---------- */
function buildBoard(mats, env, low) {
  const g = new THREE.Group();
  const outline = new THREE.Shape();
  outline.moveTo(PCB.x0, -PCB.z1);
  outline.lineTo(PCB.x1, -PCB.z1);
  outline.lineTo(PCB.x1, -PCB.z0);
  outline.lineTo(PCB.x0, -PCB.z0);
  [-0.98, 0.98].forEach((x) => outline.holes.push(new THREE.Path().absarc(x, 0.52, 0.36, 0, Math.PI * 2, true)));
  const geo = slab(outline, 0.022);
  const p = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - PCB.x0) / (PCB.x1 - PCB.x0), 1 - (p.getZ(i) - PCB.z0) / (PCB.z1 - PCB.z0));

  const maps = pcbTextures(low ? 1024 : 2048);
  const flow = { uFlow: { value: texFrom(maps.flow, false) }, uTime: { value: 0 }, uPulse: { value: 0 }, uAccent: { value: new THREE.Color('#ffb27a') } };
  const mat = new THREE.MeshStandardMaterial({ map: texFrom(maps.color), metalness: 0.35, roughness: 0.48, envMap: env });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, flow);
    s.fragmentShader = 'uniform sampler2D uFlow; uniform float uTime,uPulse; uniform vec3 uAccent;\n' + s.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       vec3 fl=texture2D(uFlow,vMapUv).rgb;
       float run=fract(fl.r*1.15-uTime*(.32+fl.b*.35)+fl.b*7.);
       float pulse=smoothstep(.72,.98,run)*(1.-smoothstep(.985,1.,run));
       totalEmissiveRadiance+=uAccent*fl.g*(pulse*3.4+.16)*uPulse;`
    );
  };
  const pcb = new THREE.Mesh(geo, mat);
  pcb.receiveShadow = pcb.castShadow = true;
  g.add(pcb);

  const top = 0.022;
  const rand = seeded(5);
  const free = (x, z, r) =>
    Math.hypot(Math.abs(x) - 0.98, z + 0.52) > 0.4 + r &&
    !(Math.abs(x) < 0.5 + r && Math.abs(z - PCB.chipZ) < 0.34 + r) &&
    !(Math.abs(x) > 0.34 && z > 0.08) &&
    x > PCB.x0 + r && x < PCB.x1 - r && z > PCB.z0 + r && z < PCB.z1 - r;
  const scatter = (count, geom, material, size, up = 0.5) => {
    const mesh = new THREE.InstancedMesh(geom, material, count);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const Y = new THREE.Vector3(0, 1, 0);
    let n = 0;
    for (let tries = 0; n < count && tries < count * 40; tries++) {
      const x = PCB.x0 + rand() * 2.9;
      const z = PCB.z0 + rand() * 1.42;
      const [w, h, d] = size();
      if (!free(x, z, Math.max(w, d) / 2 + 0.01)) continue;
      q.setFromAxisAngle(Y, rand() > 0.5 ? Math.PI / 2 : 0);
      mesh.setMatrixAt(n++, m.compose(new THREE.Vector3(x, top + h * up, z), q, new THREE.Vector3(w, h, d)));
    }
    mesh.count = n;
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  };
  const box = new THREE.BoxGeometry(1, 1, 1);
  scatter(26, box, mats.chip, () => [0.07 + rand() * 0.09, 0.022, 0.05 + rand() * 0.06]);
  scatter(240, box, mats.cap, () => [0.024, 0.014, 0.012]);
  scatter(70, box, mats.metal, () => [0.03, 0.016, 0.016]);
  scatter(18, new THREE.CylinderGeometry(0.5, 0.5, 1, 24), mats.metal, () => [0.052, 0.05, 0.052]);

  const add = (geom, material, x, y, z) => {
    const o = new THREE.Mesh(geom, material);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  };
  // Bobinas em linha, ao lado do processador
  [-1, 1].forEach((d) => {
    for (let i = 0; i < 5; i++) add(new RoundedBoxGeometry(0.07, 0.045, 0.07, 2, 0.01), mats.coil, d * 0.52, top + 0.022, -0.78 + i * 0.1);
  });
  // Memória, SSD e conectores
  [-1, 1].forEach((d) => {
    [-0.6, -0.33].forEach((z) => add(new RoundedBoxGeometry(0.13, 0.026, 0.2, 2, 0.006), mats.chip, d * 0.385, top + 0.013, z));
  });
  add(new RoundedBoxGeometry(0.86, 0.014, 0.26, 2, 0.005), mats.board2, 0.86, top + 0.03, 0.25);
  [0.6, 0.86, 1.12].forEach((x) => add(new RoundedBoxGeometry(0.2, 0.026, 0.2, 2, 0.006), mats.chip, x, top + 0.05, 0.25));
  [0.16, 0.3].forEach((z) => {
    add(new RoundedBoxGeometry(0.9, 0.014, 0.11, 2, 0.004), mats.board2, -0.86, top + 0.03, z);
    for (let i = 0; i < 6; i++) add(new RoundedBoxGeometry(0.1, 0.022, 0.08, 2, 0.004), mats.chip, -1.21 + i * 0.14, top + 0.046, z);
  });
  for (let i = 0; i < 4; i++) add(new RoundedBoxGeometry(0.15, 0.05, 0.09, 2, 0.01), mats.metal, -0.36 + i * 0.24, top + 0.025, -0.945);

  /* Processador */
  const chip = new THREE.Group();
  chip.position.set(0, top, PCB.chipZ);
  g.add(chip);
  const part = (geom, material, y) => {
    const o = new THREE.Mesh(geom, material);
    o.position.y = y;
    o.castShadow = o.receiveShadow = true;
    chip.add(o);
    return o;
  };
  part(new RoundedBoxGeometry(0.54, 0.02, 0.54, 2, 0.008), mats.substrate, 0.01);
  const frame = roundRect(0.52, 0.52, 0.03);
  const hole = roundRect(0.4, 0.4, 0.02);
  frame.holes.push(new THREE.Path(hole.getPoints(8).reverse()));
  part(slab(frame, 0.016, 0.003), mats.metal, 0.02);
  const caps = new THREE.InstancedMesh(box, mats.cap, 44);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 44; i++) {
    const side = i % 4;
    const o = (Math.floor(i / 4) / 10 - 0.5) * 0.3;
    const e = 0.168;
    const x = side === 0 ? -e : side === 1 ? e : o;
    const z = side === 2 ? -e : side === 3 ? e : o;
    caps.setMatrixAt(i, m.makeScale(0.014, 0.012, 0.014).setPosition(x, 0.026, z));
  }
  chip.add(caps);
  const dieTex = texFrom(dieTexture(low ? 512 : 1024));
  const die = part(new RoundedBoxGeometry(0.27, 0.016, 0.27, 2, 0.003), mats.dark, 0.028);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.262, 0.262).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: dieTex, emissiveMap: dieTex, emissive: 0xffffff, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.22, envMap: env })
  );
  face.position.y = 0.0368;
  chip.add(face);
  die.receiveShadow = false;

  return { group: g, flow, chip, face };
}

/* ---------- Rede neural que sobe do chip ---------- */
function buildNet() {
  const g = new THREE.Group();
  const layers = [4, 7, 9, 7, 3];
  const rand = seeded(12);
  const nodes = layers.map((n, l) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + l * 0.7;
      const r = n === 3 ? 0.06 : 0.07 + n * 0.017 + (rand() - 0.5) * 0.02;
      return new THREE.Vector3(Math.cos(a) * r, 0.1 + l * 0.095, Math.sin(a) * r);
    })
  );
  const edges = [];
  for (let l = 0; l < nodes.length - 1; l++) nodes[l].forEach((a) => nodes[l + 1].forEach((b) => a.distanceTo(b) < 0.27 && edges.push([a, b])));
  const lineGeo = new THREE.BufferGeometry().setFromPoints(edges.flat());
  const lineMat = new THREE.LineBasicMaterial({ color: '#b48cff', opacity: 0.3, ...GLOW });
  g.add(new THREE.LineSegments(lineGeo, lineMat));

  const pts = nodes.flat();
  const nodeGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const pulseGeo = new THREE.BufferGeometry();
  const P = 70;
  const from = new Float32Array(P * 3);
  const to = new Float32Array(P * 3);
  const ph = new Float32Array(P);
  for (let i = 0; i < P; i++) {
    const [a, b] = edges[Math.floor(rand() * edges.length)];
    from.set(a.toArray(), i * 3);
    to.set(b.toArray(), i * 3);
    ph[i] = rand();
  }
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(from, 3));
  pulseGeo.setAttribute('aTo', new THREE.BufferAttribute(to, 3));
  pulseGeo.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const u = { uTime: { value: 0 }, uShow: { value: 0 }, uPx: { value: 1 }, uColor: { value: new THREE.Color('#d9c2ff') } };
  const dots = (moving) =>
    new THREE.ShaderMaterial({
      uniforms: u,
      ...GLOW,
      vertexShader: `${moving ? 'attribute vec3 aTo; attribute float aPh;' : ''} uniform float uTime,uPx,uShow; varying float vA;
        void main(){ vec3 p=position; vA=uShow; float s=.03;
          ${moving ? 'float k=fract(uTime*.6+aPh); p=mix(position,aTo,k); vA*=sin(k*3.1416); s=.02;' : ''}
          vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=s*uPx/-mv.z; }`,
      fragmentShader: `uniform vec3 uColor; varying float vA;
        void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,0.,r); a=a*a*.8+smoothstep(.42,.3,r); gl_FragColor=vec4(uColor,a*vA); }`,
    });
  g.add(new THREE.Points(nodeGeo, dots(false)), new THREE.Points(pulseGeo, dots(true)));
  g.children.forEach((o) => (o.frustumCulled = false));
  return { group: g, u, lineMat };
}

/** Monta o computador inteiro. Cada camada é um grupo que se move sozinho. */
export async function buildMachine(env, low, step) {
  const std = (color, metalness, roughness, extra) => new THREE.MeshStandardMaterial({ color, metalness, roughness, envMap: env, ...extra });
  const mats = {
    alu: std(0xb9bdc6, 0.9, 0.32),
    dark: std(0x16181d, 0.55, 0.42),
    metal: std(0xc9ced8, 0.95, 0.24),
    copper: std(0xd98a5b, 1, 0.26),
    blade: std(0x3b4150, 0.6, 0.36, { side: THREE.DoubleSide }),
    chip: std(0x121419, 0.35, 0.38),
    cap: std(0xb08a62, 0.5, 0.4),
    coil: std(0x3a3d46, 0.7, 0.5),
    substrate: std(0x113a30, 0.3, 0.45),
    board2: std(0x0c2a4a, 0.4, 0.4),
    key: std(0x0e0f13, 0.15, 0.55, { envMapIntensity: 0.55 }),
  };
  const root = new THREE.Group();
  const layer = () => {
    const g = new THREE.Group();
    root.add(g);
    return g;
  };
  const put = (g, geom, material, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geom, material);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  };

  /* base */
  const base = layer();
  put(base, slab(roundRect(3.2, 2.2, 0.14), 0.02, 0.006), mats.alu, 0, -0.075, 0);
  const wall = roundRect(3.2, 2.2, 0.14);
  wall.holes.push(new THREE.Path(roundRect(3.1, 2.1, 0.1).getPoints(12).reverse()));
  put(base, slab(wall, 0.075), mats.alu, 0, -0.06, 0);
  for (let i = 0; i < 26; i++) put(base, new RoundedBoxGeometry(0.045, 0.004, 0.42, 1, 0.002), mats.dark, -1.2 + i * 0.096, -0.054, -0.5);
  [[-1.4, -0.9], [1.4, -0.9], [-1.4, 0.9], [1.4, 0.9]].forEach(([x, z]) => put(base, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 24), mats.dark, x, -0.04, z));

  await step(0.1);

  /* energia */
  const power = layer();
  const batTex = texFrom(batteryTexture());
  [-0.92, 0, 0.92].forEach((x, i) => {
    put(power, new RoundedBoxGeometry(0.86, 0.05, 0.5, 3, 0.02), mats.dark, x, -0.03, 0.74);
    if (i !== 1) return;
    const label = put(power, new THREE.PlaneGeometry(0.8, 0.4).rotateX(-Math.PI / 2), std(0xffffff, 0.1, 0.6, { map: batTex }), x, -0.0045, 0.74);
    label.castShadow = false;
  });
  [-1.42, 1.42].forEach((x) => put(power, new RoundedBoxGeometry(0.12, 0.05, 0.6, 3, 0.02), mats.metal, x, -0.03, 0.7));

  await step(0.15);

  /* placa */
  const boardLayer = layer();
  const board = buildBoard(mats, env, low);
  board.group.position.y = -0.05;
  boardLayer.add(board.group);
  const net = buildNet();
  net.group.position.set(0, -0.02, PCB.chipZ);
  boardLayer.add(net.group);

  await step(0.55);

  /* refrigeração */
  const cooling = layer();
  const fans = [-0.98, 0.98].map((x) => {
    const f = buildFan(mats);
    f.group.position.set(x, -0.045, -0.52);
    f.group.scale.setScalar(0.98);
    cooling.add(f.group);
    return f;
  });
  put(cooling, new RoundedBoxGeometry(0.5, 0.03, 0.5, 3, 0.012), mats.copper, 0, -0.005, PCB.chipZ);
  put(cooling, new RoundedBoxGeometry(0.3, 0.016, 0.3, 3, 0.006), mats.metal, 0, 0.016, PCB.chipZ);
  [[-0.12, -0.84], [0.0, -0.9], [0.12, -0.2]].forEach(([dz, end], i) => {
    [-1, 1].forEach((d) => {
      const path = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.012, PCB.chipZ + dz), new THREE.Vector3(d * 0.32, 0.012, PCB.chipZ + dz),
        new THREE.Vector3(d * 0.56, 0.026, (PCB.chipZ + dz + end) / 2), new THREE.Vector3(d * 0.76, 0.045, end - (i === 2 ? -0.12 : 0)), new THREE.Vector3(d * 1.38, 0.045, end - (i === 2 ? -0.12 : 0)),
      ]);
      put(cooling, new THREE.TubeGeometry(path, 60, 0.026, 12).scale(1, 0.75, 1), mats.copper);
    });
  });
  const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.006, 0.07, 0.13), mats.metal, 88);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 88; i++) fins.setMatrixAt(i, m.makeTranslation((i < 44 ? -1.4 : 0.56) + (i % 44) * 0.0195, 0.0, -1.0));
  fins.castShadow = true;
  cooling.add(fins);

  await step(0.7);

  /* teclado + tela */
  const upper = layer();
  put(upper, slab(roundRect(3.2, 2.2, 0.14), 0.036, 0.008), mats.alu, 0, 0.018, 0);
  put(upper, slab(roundRect(2.88, 1.04, 0.05), 0.004), mats.dark, 0, 0.0525, -0.36);
  put(upper, slab(roundRect(1.2, 0.72, 0.05), 0.003), std(0xa4a9b4, 0.85, 0.24), 0, 0.053, 0.62);
  const glowU = { uTime: { value: 0 }, uAccent: { value: new THREE.Color('#9fb4ff') } };
  const under = new THREE.Mesh(
    new THREE.PlaneGeometry(2.84, 1.0).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: glowU,
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uTime; uniform vec3 uAccent; varying vec2 vUv;
        void main(){ float w=pow(.5+.5*sin(vUv.x*6.5-vUv.y*2.-uTime*1.6),4.); gl_FragColor=vec4(uAccent*(.1+w*.95),1.); }`,
    })
  );
  under.position.set(0, 0.0575, -0.36);
  upper.add(under);
  const keys = buildKeys(mats.key);
  upper.add(keys.caps, keys.glyphs);
  const hinge = put(upper, new THREE.CylinderGeometry(0.04, 0.04, 2.6, 24).rotateZ(Math.PI / 2), mats.dark, 0, 0.055, -1.07);
  hinge.castShadow = false;

  await step(0.8);

  const lid = new THREE.Group();
  lid.position.set(0, 0.07, -1.07);
  upper.add(lid);
  const shellShape = roundRect(3.2, 2.12, 0.12);
  const shell = put(lid, new THREE.ExtrudeGeometry(shellShape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 24 }), mats.alu, 0, 1.07, -0.05);
  shell.receiveShadow = false;
  const glass = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(3.14, 2.06, 0.1), 24), new THREE.MeshStandardMaterial({ color: 0x050608, metalness: 0.2, roughness: 0.12, envMap: env }));
  glass.position.set(0, 1.07, -0.0105);
  lid.add(glass);
  const canvas = document.createElement('canvas');
  // No celular a tela do notebook aparece pequena: menos pixels para reenviar enquanto o código é digitado
  const screenScale = low ? 0.625 : 1;
  canvas.width = SCREEN_W * screenScale;
  canvas.height = SCREEN_H * screenScale;
  canvas.getContext('2d').scale(screenScale, screenScale);
  const screenTex = texFrom(canvas);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.875), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.set(0, 1.09, -0.007);
  lid.add(screen);
  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.014, 20), new THREE.MeshBasicMaterial({ color: 0x26324a }));
  cam.position.set(0, 2.063, -0.006);
  lid.add(cam);
  const emblem = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: texFrom(emblemTexture()), transparent: true, toneMapped: false }));
  emblem.rotation.y = Math.PI;
  emblem.position.set(0, 1.07, -0.06);
  lid.add(emblem);

  await step(0.9);

  const accent = AREAS[0].accent;
  const sheets = [dbLayer(accent), apiLayer(accent), uiLayer(accent)].map((c, i) => {
    const o = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, 1.6875),
      new THREE.MeshBasicMaterial({ map: texFrom(c), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })
    );
    o.renderOrder = 10 + i;
    lid.add(o);
    return o;
  });

  return {
    root, mats, layers: [base, power, boardLayer, cooling, upper], lid, screenCanvas: canvas, screenTex, sheets, keys, glowU, fans, board, net,
    // Pontos de onde saem as linhas da vista explodida, na ordem de OVERVIEW.parts
    anchors: [[lid, [1.6, 1.3, 0]], [upper, [1.6, 0.04, 0.5]], [cooling, [1.42, 0, -0.3]], [boardLayer, [1.45, -0.03, 0.2]], [power, [1.46, -0.03, 0.7]], [base, [1.6, -0.04, 0.6]]],
  };
}
