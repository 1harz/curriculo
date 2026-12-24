import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AREAS } from './areas';
import { DIVE, HERO, STAGES } from './stages';
import { GLOW, buildMachine, texFrom } from './machine';
import { calibrate, createGovernor } from '../../lib/quality';
import { within } from '../../lib/warmup';
import { CARD_COUNT, CARD_PAD, atlas, cardTexture, drawScreen, screenLength, seeded } from './textures';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = THREE.MathUtils.lerp;
const damp = THREE.MathUtils.damp;
const rad = THREE.MathUtils.degToRad;
const smooth = (t) => t * t * (3 - 2 * t);
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const backOut = (t, s = 1.3) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
const outCubic = (t) => 1 - Math.pow(1 - t, 3);

// Janelas de código da capa: [x, y] em fração da tela, profundidade, escala, desfoque
const SLOTS = [
  [-0.4, -0.2, -0.6, 0.9, 0], [0.66, 0.56, -0.4, 0.9, 0], [-0.24, -0.82, 0.2, 0.85, 0], [0.8, -0.36, 0, 0.95, 0],
  [-0.34, 0.6, -3.5, 1.05, 5], [0.18, 0.5, -5, 1.1, 9], [0.92, 0.1, -3, 0.9, 5], [-0.92, -0.42, -2, 0.85, 3],
  [0.42, -0.8, -2.5, 0.95, 4], [-0.08, 0.1, -6, 1.2, 10], [0.96, -0.86, 1.8, 0.85, 7], [-0.96, 0.7, -4, 1, 8],
];

const GLYPHS = ['0', '1', '{', '}', '<', '>', '/', ';', '=', '(', ')', '[', ']', '$', '#', '&', '*', '+', 'fn', 'if', '=>', '&&', '</>', '::', '0x', 'ok', 'id', 'TS', 'py', '%', '!', '?'];

function makeRenderer(canvas, maxDpr) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0x000000, 0);
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  return r;
}

/** Símbolos de código flutuando em volta do computador, ou correndo em túnel no mergulho */
function buildGlyphs(count, tunnel, map, grid) {
  const rand = seeded(tunnel ? 3 : 8);
  const pos = new Float32Array(count * 3);
  const info = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    if (tunnel) {
      const r = 0.32 + Math.pow(rand(), 0.6) * 1.5;
      pos.set([Math.cos(a) * r, Math.sin(a) * r, rand() * 14], i * 3);
    } else {
      const r = 1.6 + rand() * 3.6;
      pos.set([Math.cos(a) * r, -1.5 + rand() * 5, Math.sin(a) * r], i * 3);
    }
    info.set([Math.floor(rand() * GLYPHS.length), rand(), rand()], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aInfo', new THREE.BufferAttribute(info, 3));
  const u = {
    uMap: { value: map }, uGrid: { value: grid }, uTime: { value: 0 }, uTravel: { value: 0 }, uShow: { value: 0 }, uPx: { value: 1 },
    uColor: { value: new THREE.Color('#ffffff') }, uSize: { value: tunnel ? 0.15 : 0.085 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    ...GLOW,
    vertexShader: `attribute vec3 aInfo; uniform float uTime,uTravel,uShow,uPx,uSize; varying float vA; varying float vCell; varying float vHot;
      void main(){ vec3 p=position; vCell=aInfo.x; vHot=step(.86,aInfo.z);
        ${tunnel
          ? 'float a=p.z*.12+uTravel*.05; p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xy; float z=mod(p.z-uTravel*(.8+aInfo.y*.5),14.); vA=smoothstep(14.,9.,z)*smoothstep(0.,.8,z); p.z=-z-.15;'
          : 'p.y+=sin(uTime*.3+aInfo.y*20.)*.25; float a=uTime*(.03+aInfo.z*.04); p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; vA=.35+.65*pow(.5+.5*sin(uTime*(.5+aInfo.y)+aInfo.z*30.),3.);'}
        vA*=uShow; vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=min(uSize*(.6+aInfo.y*.8)*uPx/-mv.z,220.); }`,
    fragmentShader: `uniform sampler2D uMap; uniform vec2 uGrid; uniform vec3 uColor; varying float vA; varying float vCell; varying float vHot;
      void main(){ vec2 c=vec2(mod(vCell,uGrid.x),uGrid.y-1.-floor(vCell/uGrid.x)); vec2 uv=(vec2(gl_PointCoord.x,1.-gl_PointCoord.y)+c)/uGrid;
        float a=texture2D(uMap,uv).a*vA; if(a<.01) discard; gl_FragColor=vec4(mix(uColor,vec3(1.),vHot*.8),a); }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, u };
}

/** Ar quente saindo das ventoinhas */
function buildAir() {
  const N = 260;
  const rand = seeded(21);
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) pos.set([rand(), rand(), rand()], i * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const u = { uTime: { value: 0 }, uShow: { value: 0 }, uPx: { value: 1 }, uColor: { value: new THREE.Color('#8ef0d4') } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    ...GLOW,
    vertexShader: `uniform float uTime,uPx,uShow; varying float vA;
      void main(){ float k=fract(position.x+uTime*(.18+position.y*.16)); float a=position.z*6.2832+k*5.; float r=.14+position.y*.2+k*k*.34;
        float side=step(.5,fract(position.y*7.))*2.-1.;
        vec3 p=vec3(side*.98+cos(a)*r, k*1.15, -.52+sin(a)*r); vA=sin(k*3.1416)*uShow*.8;
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=(.012+position.y*.022)*uPx/-mv.z; }`,
    fragmentShader: `uniform vec3 uColor; varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(uColor,smoothstep(1.,.1,r)*vA); }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, u };
}

/** Resolução em cada nível de qualidade; a partir do segundo a sombra também sai */
const RATIOS = [1, 0.85, 0.7, 0.55];
// Acima disto por quadro o aparelho não chega a 60 quadros por segundo com folga
const BUDGET = 12;

/** step(0..1) informa o avanço da montagem e devolve a tela ao navegador entre os pedaços */
export async function createStoryScene({ backCanvas, frontCanvas, dark = false, step = async () => {} }) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 640;
  const pinned = new URLSearchParams(window.location.search).get('quality') === 'high';
  await step(0.02);
  const back = makeRenderer(backCanvas, 1.25);
  const front = makeRenderer(frontCanvas, small ? 1.5 : 1.75);
  front.toneMapping = THREE.ACESFilmicToneMapping;
  front.toneMappingExposure = 1.12;
  front.shadowMap.enabled = !small;
  front.shadowMap.type = THREE.PCFSoftShadowMap;

  const backScene = new THREE.Scene();
  const backCam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  backCam.position.z = 10;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  scene.add(camera);

  const pmrem = new THREE.PMREMGenerator(front);
  let env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  await step(0.08);
  const machine = await buildMachine(env, small, (p) => step(0.08 + p * 0.42));
  scene.add(machine.root);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x202028, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.castShadow = !small;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.012;
  key.shadow.radius = 5;
  scene.add(key, key.target);
  const rimA = new THREE.PointLight(0xffffff, 0, 0, 1.4);
  const rimB = new THREE.PointLight(0xffffff, 0, 0, 1.4);
  scene.add(rimA, rimB);

  const at = atlas(GLYPHS);
  const glyphMap = texFrom(at.canvas);
  const grid = new THREE.Vector2(at.cols, at.rows);
  const dust = buildGlyphs(small ? 160 : 380, false, glyphMap, grid);
  scene.add(dust.points);
  const tunnel = buildGlyphs(small ? 900 : 2200, true, glyphMap, grid);
  tunnel.points.material.depthTest = false;
  tunnel.points.renderOrder = 50;
  camera.add(tunnel.points);
  const air = buildAir();
  machine.layers[3].add(air.points);

  /* Janelas de código atrás do título */
  const cardGeo = new THREE.PlaneGeometry(1, (440 + CARD_PAD * 2) / (600 + CARD_PAD * 2), 20, 8);
  const cards = SLOTS.map((slot, i) => {
    const uniforms = { uTime: { value: 0 }, uBend: { value: 0.05 }, uPhase: { value: i * 2.1 } };
    const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = 'uniform float uTime,uBend,uPhase;\n' + s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n transformed.z += sin(position.x*3.4 + uTime*1.1 + uPhase)*uBend;'
      );
    };
    const mesh = new THREE.Mesh(cardGeo, mat);
    mesh.renderOrder = Math.round(slot[2] * 10);
    backScene.add(mesh);
    return {
      mesh, uniforms, slot, index: i,
      off: new THREE.Vector2(), vel: new THREE.Vector2(),
      rot: new THREE.Euler(-0.12 + ((i * 37) % 10) / 34, ((i % 2 ? -1 : 1) * (0.25 + ((i * 13) % 7) / 20)), ((i * 29) % 11 - 5) / 22),
    };
  });

  let isDark = dark;
  function paintCard(c) {
    c.mesh.material.map?.dispose();
    c.mesh.material.map = texFrom(cardTexture(c.index % CARD_COUNT, isDark, c.slot[4]));
    c.mesh.material.needsUpdate = true;
  }
  const paint = () => cards.forEach(paintCard);
  for (const c of cards) {
    paintCard(c);
    back.initTexture(c.mesh.material.map);
    await step(0.5 + (c.index / cards.length) * 0.12);
  }

  let W = 1;
  let H = 1;
  let vw = 1;
  let vh = 1;
  let aspect = 1;
  let narrow = false;
  function resize(w, h) {
    W = w;
    H = h;
    [back, front].forEach((r) => r.setSize(W, H, false));
    aspect = W / H;
    narrow = aspect < 0.85;
    backCam.aspect = camera.aspect = aspect;
    backCam.updateProjectionMatrix();
    vh = 2 * backCam.position.z * Math.tan(rad(backCam.fov / 2));
    vw = vh * aspect;
  }

  /* Qualidade adaptativa: se a máquina não acompanha, reduz sombra e resolução */
  const ratios = [back, front].map((r) => r.getPixelRatio());
  const governor = createGovernor(RATIOS.length - 1, (v) => {
    key.castShadow = !small && v === 0;
    [back, front].forEach((r, i) => r.setPixelRatio(Math.min(ratios[i], Math.max(0.8, ratios[i] * RATIOS[v]))));
  });
  if (pinned) governor.lock();

  const pointer = new THREE.Vector2(9, 9);
  const eased = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane();
  const hit = new THREE.Vector3();
  const v3 = new THREE.Vector3();
  const mtx = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);
  const target = new THREE.Vector3();
  const accent = new THREE.Color('#aab6ff');
  const accentTo = new THREE.Color();
  let drag = 0;
  let dragVel = 0;
  let dragging = false;
  let intro = 0;
  let time = 0;
  let chars = 0;
  let screenArea = -1;
  let lastDraw = 0;
  let drawn = '';
  let nextKey = 0;
  let wave = 99;
  let travel = 0;
  const anchorsOut = machine.anchors.map(() => ({ x: 0, y: 0 }));
  /** Só redesenha e reenvia a tela do notebook quando algo nela mudou */
  function showScreen(page, count, blink) {
    const id = `${page}|${Math.min(count, screenLength(page))}|${blink}`;
    if (id === drawn) return;
    drawn = id;
    drawScreen(machine.screenCanvas.getContext('2d'), page, count, blink);
    machine.screenTex.needsUpdate = true;
  }
  // A tela já nasce desenhada: enquanto as peças chegam ela não fica apagada
  showScreen(0, 0, true);

  function push(nx, ny, power = 1) {
    cards.forEach((c) => {
      const p = c.mesh.position.clone().project(backCam);
      const dx = (p.x - nx) * aspect;
      const dy = p.y - ny;
      const d = Math.hypot(dx, dy);
      if (d > 0.9) return;
      const k = (1 - d / 0.9) * power * 3.2;
      c.vel.x += (dx / (d + 0.001)) * k;
      c.vel.y += (dy / (d + 0.001)) * k;
    });
    if (power > 0.6) wave = 0;
  }

  const cam = {};
  const FIELDS = ['az', 'el', 'fov', 'lid', 'layers'];
  function pose(t, dive) {
    FIELDS.forEach((f) => (cam[f] = HERO[f]));
    cam.logd = Math.log(HERO.dist * fitOf(HERO));
    cam.t = [...HERO.target];
    cam.s = [...(narrow ? HERO.mShift : HERO.shift)];
    cam.lift = [...HERO.lift];
    cam.spin = 0;
    const mix = (k, e) => {
      if (e <= 0) return;
      FIELDS.forEach((f) => (cam[f] = lerp(cam[f], k[f], e)));
      cam.logd = lerp(cam.logd, Math.log(k.dist * fitOf(k)), e);
      cam.t = cam.t.map((v, i) => lerp(v, k.target[i], e));
      cam.s = cam.s.map((v, i) => lerp(v, (narrow ? k.mShift : k.shift)[i], e));
      cam.lift = cam.lift.map((v, i) => lerp(v, k.lift[i], e));
      if (k.spin) cam.spin += k.spin * Math.PI * 2 * e;
    };
    STAGES.forEach((k, i) => mix(k, smoother(t[i])));
    mix(DIVE, Math.pow(dive, 1.7));
  }
  function fitOf(k) {
    return aspect < 1.6 ? Math.min(2.2, Math.pow(1.6 / aspect, k.dist > 6 ? 0.62 : 0.34)) : 1;
  }

  function drawCards(dt, first) {
    if (first >= 0.97) {
      backCanvas.style.visibility = 'hidden';
      return;
    }
    backCanvas.style.visibility = 'visible';
    const spread = lerp(1.9, 1, backOut(clamp(intro * 1.15), 1.1));
    const count = narrow ? 8 : cards.length;
    const fly = first * first * 13 + first * 2.2;
    cards.forEach((c, i) => {
      const [sx, sy, z0, sc] = c.slot;
      // Na rolagem as janelas passam pela câmera em vez de subir
      const z = z0 + fly;
      c.mesh.visible = i < count && z < 9.4;
      c.vel.x += (-c.off.x * 6 - c.vel.x * 2.4) * dt;
      c.vel.y += (-c.off.y * 6 - c.vel.y * 2.4) * dt;
      c.off.addScaledVector(c.vel, dt);
      const k = (backCam.position.z - z0) / backCam.position.z;
      const depth = 1 / (1 + Math.max(0, -z0) * 0.35);
      const drift = Math.sin(time * 0.55 + i * 1.9) * 0.07;
      c.mesh.position.set(
        (sx * (narrow ? 0.92 : 1) * vw * 0.5 * spread - eased.x * 0.22 * depth) * k + c.off.x,
        (sy * vh * 0.5 * spread - eased.y * 0.16 * depth) * k + drift + c.off.y,
        z
      );
      const base = narrow ? vw * 0.46 : Math.min(vw * 0.215, vh * 0.42);
      c.mesh.scale.setScalar(Math.max(0.001, base * sc * k * clamp(intro * 1.6)));
      c.mesh.rotation.set(
        c.rot.x + Math.sin(time * 0.4 + i) * 0.08 - c.vel.y * 0.12,
        c.rot.y + c.vel.x * 0.16 + eased.x * 0.08,
        c.rot.z + Math.cos(time * 0.3 + i) * 0.04 + first * (i % 2 ? 0.8 : -0.8)
      );
      c.mesh.material.opacity = (z0 < -3 ? 0.62 : z0 < -1 ? 0.85 : 1) * clamp(intro * 2) * clamp((9.4 - z) / 2.2);
      c.uniforms.uTime.value = time;
      c.uniforms.uBend.value = 0.035 + Math.min(0.12, c.vel.length() * 0.05);
    });
    back.render(backScene, backCam);
  }

  function drawKeys(dt, over, typing) {
    const { list, caps, glyphs, press } = machine.keys;
    wave += dt * 3.4;
    let px = 99;
    let pz = 99;
    if (pointer.x < 2) {
      ray.setFromCamera(pointer, camera);
      machine.layers[4].updateWorldMatrix(true, false);
      plane.setFromNormalAndCoplanarPoint(up, v3.set(0, 0.08, 0).applyMatrix4(machine.layers[4].matrixWorld));
      if (ray.ray.intersectPlane(plane, hit)) {
        machine.layers[4].worldToLocal(hit);
        px = hit.x;
        pz = hit.z;
      }
    }
    if (typing && time > nextKey) {
      nextKey = time + 0.06 + ((time * 7919) % 1) * 0.12;
      press[15 + Math.floor(((time * 104729) % 1) * (list.length - 15))] = 1;
    }
    list.forEach((k, i) => {
      const near = Math.exp(-((k.x - px) ** 2 + (k.z - pz) ** 2) * 16);
      const ring = Math.exp(-((Math.hypot(k.x, k.z + 0.3) - wave) ** 2) * 18) * (wave < 3 ? 1 : 0);
      press[i] = Math.max(near, damp(press[i], 0, 9, dt));
      // As teclas só aparecem e caem depois que a tampa abriu, para não cruzar com ela
      const inn = clamp(intro * 5 - 3.1 - (i / list.length) * 0.7);
      const has = inn > 0 ? 1 : 0;
      const y = 0.071 - press[i] * 0.013 + ring * 0.09 + (1 - outCubic(inn)) * 2.6
        + over * (0.16 + 0.11 * Math.sin(k.x * 2.6 + k.z * 3 - time * 1.4));
      caps.setMatrixAt(i, mtx.makeScale(k.w * has, 0.03 * has, k.d * has).setPosition(k.x, y, k.z));
      glyphs.setMatrixAt(i, mtx.makeScale((k.d < 0.1 ? 0.62 : 1) * has, has, (k.d < 0.1 ? 0.62 : 1) * has).setPosition(k.x, y + 0.0158, k.z));
    });
    caps.instanceMatrix.needsUpdate = true;
    glyphs.instanceMatrix.needsUpdate = true;
  }

  /** t: progresso 0..1 de cada etapa; dive: mergulho no chip 0..1 */
  function frame(dt, { ready, t, dive, elapsed = dt }) {
    time += dt;
    // A montagem segue o relógio, não a contagem de quadros: numa máquina lenta ela não se arrasta
    if (ready) intro = Math.min(1, intro + Math.min(elapsed, 0.25) / 2.7);
    eased.x = damp(eased.x, clamp(pointer.x, -1, 1) * (pointer.x > 2 ? 0 : 1), 3.5, dt);
    eased.y = damp(eased.y, clamp(pointer.y, -1, 1) * (pointer.x > 2 ? 0 : 1), 3.5, dt);
    drawCards(dt, t[0]);
    pose(t, dive);

    let idx = 0;
    t.forEach((v) => (idx += v > 0.5 ? 1 : 0));
    const moving = Math.max(...t.map((v) => Math.sin(Math.PI * v)));
    const on = (i) => smooth(t[i]) * (1 - smooth(t[i + 1] || 0));

    /* cor da etapa */
    accentTo.set(idx === 0 ? '#aab6ff' : idx === 1 ? STAGES[0].accent : AREAS[idx - 2].accent);
    accent.lerp(accentTo, dt ? 1 - Math.exp(-dt * 4) : 1);
    machine.glowU.uAccent.value.copy(accent);
    machine.keys.glyphMat.uniforms.uAccent.value.copy(accent);
    [machine.glowU, machine.keys.glyphMat.uniforms, machine.board.flow, machine.net.u, dust.u, air.u].forEach((u) => (u.uTime.value = time));

    /* câmera */
    if (!dragging) {
      drag += dragVel * dt;
      dragVel = damp(dragVel, 0, 3, dt);
      drag = damp(drag, Math.round(drag / (Math.PI * 2)) * Math.PI * 2, 1.6, dt);
    }
    const macro = smooth(t[2]);
    const dist = Math.exp(cam.logd) * (1 + moving * 0.09) * lerp(1.45, 1, outCubic(clamp(intro * 1.1)));
    const calm = 1 - dive;
    const az = rad(cam.az + eased.x * lerp(9, 13, macro) * calm + Math.sin(time * 0.23) * 2.2 * calm);
    const el = rad(clamp(cam.el - eased.y * lerp(5, 7, macro) * calm + Math.sin(time * 0.31) * 1.1 * calm, -20, 89));
    target.set(...cam.t);
    camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(target);
    camera.up.set(Math.sin(moving * 0.05), 1, 0).normalize();
    camera.lookAt(target);
    if (dive > 0) camera.rotateZ(dive * dive * 1.5);
    camera.fov = cam.fov;
    camera.near = Math.max(0.002, Math.min(0.2, dist * 0.06));
    camera.setViewOffset(W, H, -cam.s[0] * W, -cam.s[1] * H, W, H);

    /* peças */
    machine.root.rotation.y = cam.spin + drag * lerp(1, 0.12, macro);
    machine.root.position.y = Math.sin(time * 0.8) * 0.03 * (1 - macro);
    // Montagem: cada peça desce de cima e pousa sobre a anterior. Como a de cima está sempre
    // mais atrasada (e sem passar do ponto), ela nunca atravessa a de baixo. Só gira na horizontal.
    machine.layers.forEach((g, i) => {
      const p = clamp(intro * 1.9 - 0.12 * (i + 1));
      const rest = 1 - outCubic(p);
      const side = rest * rest * (i % 2 ? -1 : 1);
      g.position.set(side * 3.4, cam.lift[i] + rest * 5, side * 1.2);
      g.rotation.set(0, side * 1.6, 0);
      g.visible = p > 0.01 && cam.lift[i] > -2.3 && (i < 3 || cam.lift[i] < (i === 4 ? 3.55 : 3.15));
    });
    machine.lid.rotation.x = lerp(rad(90), rad(90 - cam.lid), smoother(clamp((intro - 0.36) / 0.32)));
    if (machine.layers[4].visible) drawKeys(dt, on(0), idx === 0 || idx === 2);

    /* camadas que saem da tela */
    const out = cam.layers * (t[1] > 0 ? 1 : 0);
    machine.sheets.forEach((o, i) => {
      const k = outCubic(clamp(out * 1.5 - i * 0.2));
      o.visible = k > 0.01;
      o.material.opacity = k * (0.97 - i * 0.03);
      o.position.set((i + 1) * 0.1 * k, 1.09 + Math.sin(time * 0.9 + i * 1.4) * 0.025 * k, 0.02 + (i + 1) * 0.62 * k);
      o.scale.setScalar(lerp(1, 0.94 - i * 0.05, k));
    });

    /* ventoinhas, trilhas, rede e chip */
    const spinning = 2.5 + on(2) * 20;
    machine.fans.forEach((f, i) => (f.rotor.rotation.y += dt * spinning * (i ? 1 : -1)));
    air.u.uShow.value = on(2);
    air.points.visible = air.u.uShow.value > 0.01;
    machine.board.flow.uPulse.value = 0.12 + on(3) * 1.0 + on(4) * 0.45;
    machine.board.flow.uAccent.value.copy(accent);
    const brain = smooth(clamp(t[4] * 1.6 - 0.6)) * (1 - smooth(clamp(dive * 2.4)));
    machine.net.group.visible = brain > 0.01;
    machine.net.u.uShow.value = brain;
    machine.net.lineMat.opacity = brain * 0.26;
    machine.net.group.scale.set(1, Math.max(0.01, brain), 1);
    machine.net.group.rotation.y = time * 0.25;
    machine.board.face.material.emissiveIntensity = 0.35 + on(4) * 0.55 + dive * 2.2 + Math.sin(time * 2.4) * 0.1;

    /* luzes seguem o alvo para a sombra continuar nítida de perto */
    key.target.position.copy(target);
    key.position.copy(target).add(v3.set(2.4, 5.2, 3.2).multiplyScalar(clamp(dist / 8, 0.32, 1.3)));
    const half = clamp(dist * 0.46, 0.8, 4.4);
    const sc = key.shadow.camera;
    sc.left = sc.bottom = -half;
    sc.right = sc.top = half;
    sc.near = 0.1;
    sc.far = 16;
    sc.updateProjectionMatrix();
    const ls = clamp(dist * 0.42, 0.35, 3.4);
    rimA.color.copy(accent);
    rimB.color.copy(accent);
    rimA.position.copy(target).add(v3.set(-1.3, 0.5, 0.5).multiplyScalar(ls));
    rimB.position.copy(target).add(v3.set(1.2, 0.35, -1.1).multiplyScalar(ls));
    rimA.intensity = rimB.intensity = 7 * Math.pow(ls, 1.4) * calm;

    /* símbolos e túnel */
    dust.u.uShow.value = clamp(t[0] * 1.5 - 0.3) * (1 - macro * 0.55) * calm;
    dust.u.uColor.value.copy(accent);
    dust.points.visible = dust.u.uShow.value > 0.01;
    const tun = smooth(clamp((dive - 0.5) / 0.3));
    travel += dt * (1.5 + dive * 7);
    tunnel.points.visible = tun > 0.01;
    tunnel.u.uShow.value = tun;
    tunnel.u.uTravel.value = travel + dive * 9;
    tunnel.u.uColor.value.copy(accent);
    const pxScale = (front.domElement.height * 0.5) / Math.tan(rad(camera.fov / 2));
    [dust.u, tunnel.u, air.u, machine.net.u].forEach((u) => (u.uPx.value = pxScale));

    /* tela */
    if (idx !== screenArea) {
      screenArea = idx;
      chars = 0;
      lastDraw = 0;
    }
    if (idx <= 2) {
      const page = idx === 2 ? 1 : 0;
      if (dt === 0) {
        showScreen(page, Infinity, false);
      } else if (intro > 0.72) {
        chars += dt * 75;
        if (time - lastDraw > 0.07) {
          lastDraw = time;
          showScreen(page, idx === 1 ? Infinity : Math.floor(chars), Math.floor(time * 2) % 2 === 0);
        }
      }
    }

    front.render(scene, camera);

    if (on(0) > 0.01)
      machine.anchors.forEach(([obj, p], i) => {
        v3.set(...p).applyMatrix4(obj.matrixWorld).project(camera);
        anchorsOut[i].x = ((v3.x + 1) / 2) * W;
        anchorsOut[i].y = ((1 - v3.y) / 2) * H;
      });
    return anchorsOut;
  }

  /* O navegador pode descartar a cena quando falta memória; ao voltar, o reflexo precisa ser refeito */
  const onRestored = () => {
    env = new THREE.PMREMGenerator(front).fromScene(new RoomEnvironment(), 0.04).texture;
    scene.traverse((o) => {
      if (o.material?.envMap) o.material.envMap = env;
    });
  };
  frontCanvas.addEventListener('webglcontextrestored', onRestored);

  /**
   * Aquecimento, antes de a página abrir: compila todos os efeitos, envia as texturas para a
   * placa de vídeo passando por cada etapa do roteiro e escolhe a qualidade que o aparelho aguenta.
   */
  async function warm() {
    const at = (n, dive = 0) => ({ ready: false, t: STAGES.map((_, i) => (i < n ? 1 : 0)), dive });
    const compile = async (renderer, sc, cam3) => {
      const off = [];
      sc.traverse((o) => {
        if (!o.visible) off.push(o);
      });
      off.forEach((o) => (o.visible = true));
      const wait = renderer.compileAsync(sc, cam3);
      off.forEach((o) => (o.visible = false));
      await within(wait, 6000);
    };
    [backCanvas, frontCanvas].forEach((c) => (c.style.opacity = '0'));
    intro = 1;
    frame(0, at(0));
    await step(0.66);
    await compile(back, backScene, backCam);
    await compile(front, scene, camera);
    await step(0.76);
    if (key.castShadow) {
      // A versão sem sombra também fica pronta, para a troca de qualidade não travar no meio da rolagem
      key.castShadow = false;
      await compile(front, scene, camera);
      frame(0, at(2));
      key.castShadow = true;
    }
    const stops = [at(1), at(2), at(3), at(4), at(5), at(5, 0.4), at(5, 0.75)];
    for (let i = 0; i < stops.length; i++) {
      frame(0, stops[i]);
      await step(0.8 + (i / stops.length) * 0.12);
    }
    if (!pinned) {
      await calibrate({
        governor, max: RATIOS.length - 1, budget: BUDGET, gl: front.getContext(),
        draw: () => frame(0, stops[2]),
        pause: () => step(0.95),
      });
    }
    intro = 0;
    screenArea = -1;
    frame(0, at(0));
    showScreen(0, 0, true);
    [backCanvas, frontCanvas].forEach((c) => (c.style.opacity = ''));
    await step(1);
  }

  return {
    resize,
    frame,
    warm,
    measure: governor.sample,
    push,
    focus: (i) => (narrow ? (STAGES[i] || DIVE).mShift : (STAGES[i] || DIVE).shift),
    skipIntro() {
      intro = 1;
    },
    setDark(v) {
      if (v === isDark) return;
      isDark = v;
      paint();
    },
    setPointer(nx, ny) {
      const d = Math.hypot(nx - pointer.x, ny - pointer.y);
      if (pointer.x < 2 && d > 0.004) push(nx, ny, Math.min(0.22, d * 2));
      pointer.set(nx, ny);
    },
    clearPointer() {
      pointer.set(9, 9);
    },
    dragStart() {
      dragging = true;
      dragVel = 0;
    },
    dragMove(dx) {
      if (!dragging) return;
      drag += dx * 0.008;
      dragVel = dx * 0.35;
    },
    dragEnd() {
      dragging = false;
    },
    destroy() {
      frontCanvas.removeEventListener('webglcontextrestored', onRestored);
      [backScene, scene].forEach((s) =>
        s.traverse((o) => {
          o.geometry?.dispose();
          const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
          mats.forEach((m) => {
            m.map?.dispose();
            m.dispose();
          });
        })
      );
      machine.board.flow.uFlow.value.dispose();
      glyphMap.dispose();
      env.dispose();
      pmrem.dispose();
      back.dispose();
      front.dispose();
    },
  };
}
