import { createGovernor } from './quality';

const NOISE =
  'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
  'float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);' +
  'return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y);}';

const VS = 'attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}';

const ADVECT = [
  'precision highp float;',
  'uniform sampler2D uPrev;uniform vec2 uRes;uniform float uTime;uniform float uAspect;uniform float uDecay;',
  'uniform vec4 uMouse;uniform vec2 uMouseVel;uniform vec4 uDrops[4];uniform vec4 uDropVel[4];',
  'uniform sampler2D uTarget;uniform float uPull;uniform float uFlow;uniform float uTAsp;',
  NOISE,
  'float field(vec2 p){return noise(p*1.7+vec2(0.0,uTime*0.06))+0.5*noise(p*3.4-vec2(uTime*0.05,0.0));}',
  'vec2 curl(vec2 p){float e=0.02;float a=field(p+vec2(0.0,e)),b=field(p-vec2(0.0,e));float c=field(p+vec2(e,0.0)),d=field(p-vec2(e,0.0));return vec2(a-b,-(c-d))/(2.0*e);}',
  'void main(){',
  '  vec2 uv=gl_FragCoord.xy/uRes;vec2 p=vec2(uv.x*uAspect,uv.y);',
  '  vec2 vel=(curl(p*1.6)*0.0017+curl(p*4.2+7.0)*0.0005)*uFlow;float add=0.0;',
  '  vec2 d=(uv-uMouse.xy)*vec2(uAspect,1.0);float f=exp(-dot(d,d)/(uMouse.w*uMouse.w));',
  '  vel+=uMouseVel*f;add+=uMouse.z*f;',
  '  for(int i=0;i<4;i++){vec4 dr=uDrops[i];if(dr.z<=0.0)continue;vec2 dd=(uv-dr.xy)*vec2(uAspect,1.0);float ff=exp(-dot(dd,dd)/(dr.w*dr.w));vel+=uDropVel[i].xy*ff;add+=dr.z*ff;}',
  '  vec2 src=uv-vel;vec2 px=1.0/uRes;float c0=texture2D(uPrev,src).r;',
  '  float blur=(texture2D(uPrev,src+vec2(px.x,0.0)).r+texture2D(uPrev,src-vec2(px.x,0.0)).r+texture2D(uPrev,src+vec2(0.0,px.y)).r+texture2D(uPrev,src-vec2(0.0,px.y)).r)*0.25;',
  '  float ink=mix(c0,blur,0.012*uFlow);ink=ink*uDecay+add;',
  '  if(uPull>0.0){',
  '    float fall=smoothstep(0.52,0.16,length((uv-vec2(0.5,0.53))*vec2(1.0,1.12))+(noise(uv*2.4+uTime*0.04)-0.5)*0.3);',
  '    ink=mix(ink,fall*1.2,uPull*(0.08+4.0*blur));}',
  '  gl_FragColor=vec4(clamp(ink,0.0,2.0),0.0,0.0,1.0);',
  '}',
].join('\n');

const DISPLAY = [
  'precision highp float;',
  'uniform sampler2D uInk;uniform vec2 uRes;uniform float uVig;uniform sampler2D uPhoto;uniform float uPortrait;uniform float uAsp;uniform float uPAsp;',
  'uniform float uDark;uniform float uTime;uniform float uPx;uniform float uFlow;',
  NOISE,
  'float den(vec2 t){return texture2D(uInk,t).r;}',
  'float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
  'float field(vec2 p){return noise(p*1.7+vec2(0.0,uTime*0.06))+0.5*noise(p*3.4-vec2(uTime*0.05,0.0));}',
  'vec2 curl(vec2 p){float e=0.02;float a=field(p+vec2(0.0,e)),b=field(p-vec2(0.0,e));float c=field(p+vec2(e,0.0)),d=field(p-vec2(e,0.0));return vec2(a-b,-(c-d))/(2.0*e);}',
  'const vec3 LH=vec3(-0.247,0.329,0.911);',
  'float glit(vec2 q,float seed,float dens,vec3 n){',
  '  vec2 gp=q*uRes/max(uPx*1.7,2.2);vec2 c=floor(gp)+seed;vec2 f=fract(gp)-0.5;',
  '  float r1=h1(c),r2=h1(c+17.31),r3=h1(c+43.7);',
  '  if(r1>dens)return 0.0;',
  '  vec2 o=(vec2(r2,r3)-0.5)*0.4;',
  '  float dm=1.0-smoothstep(0.1,0.42,length(f-o));',
  '  float tw=pow(0.5+0.5*sin(uTime*(1.1+r3*4.0)+r1*90.0),12.0);',
  '  vec3 fN=normalize(n+vec3((r2-0.5)*2.2,(r3-0.5)*2.2,0.0));',
  '  float hit=pow(max(dot(fN,LH),0.0),140.0);',
  '  return dm*(0.3+0.55*r2+tw*1.5+hit*2.6);',
  '}',
  'void main(){',
  '  vec2 uv=gl_FragCoord.xy/uRes;float d=den(uv);vec2 e=1.5/uRes;',
  '  float gx=den(uv+vec2(e.x,0.0))-den(uv-vec2(e.x,0.0));',
  '  float gy=den(uv+vec2(0.0,e.y))-den(uv-vec2(0.0,e.y));',
  '  float edge=clamp(length(vec2(gx,gy))*6.0,0.0,1.0);',
  '  float asp=uRes.x/uRes.y;',
  '  if(uDark>0.5){',
  '    vec3 night=vec3(0.059,0.059,0.067);',
  '    night+=0.016*(1.0-smoothstep(0.1,0.85,length(uv-0.5)*1.3))*uVig;',
  '    night+=(noise(uv*vec2(asp,1.0)*300.0)-0.5)*0.01*uVig;',
  '    vec2 p=vec2(uv.x*asp,uv.y);',
  '    vec2 vel=(curl(p*1.6)*0.0017+curl(p*4.2+7.0)*0.0005)*uFlow*36.0;',
  '    vec3 n=normalize(vec3(-gx*3.0,-gy*3.0,0.4));',
  '    float T=0.7;float ph=uTime/T;float pa=fract(ph),pb=fract(ph+0.5);',
  '    float wa=1.0-abs(2.0*pa-1.0),wb=1.0-wa;',
  '    float sa=mod(floor(ph),61.0)*7.13,sb=mod(floor(ph+0.5),61.0)*7.13+311.7;',
  '    vec2 qa=uv-vel*pa*T,qb=uv-vel*pb*T;',
  '    float cover=1.0-exp(-d*2.0);',
  '    vec3 tint=vec3(0.96,0.85,0.64);',
  '    float dens=cover*0.78;',
  '    float g=glit(qa,sa,dens,n)*wa+glit(qb,sb,dens,n)*wb;',
  '    vec3 col=night+tint*cover*0.075+tint*g;',
  '    if(uPortrait>0.5){float s=uAsp/uPAsp;vec2 t=uv;if(s<1.0)t.x=0.5+(t.x-0.5)*s;else t.y=0.5+(t.y-0.5)/s;',
  '      float l=dot(texture2D(uPhoto,t).rgb,vec3(0.299,0.587,0.114));l=smoothstep(0.06,0.92,l);',
  '      float dev=smoothstep(0.08,0.85,d);float pd=dev*(0.06+0.86*l);',
  '      float g2=glit(qa,sa,pd,n)*wa+glit(qb,sb,pd,n)*wb;',
  '      col=night+tint*l*dev*0.34+tint*g2*0.85;}',
  '    gl_FragColor=vec4(col,1.0);return;',
  '  }',
  '  vec3 milk=vec3(0.914,0.914,0.902);',
  '  milk-=0.025*smoothstep(0.35,1.0,length(uv-0.5)*1.3)*uVig;',
  '  milk+=(noise(uv*vec2(uRes.x/uRes.y,1.0)*300.0)-0.5)*0.012*uVig;',
  '  vec3 thin=vec3(0.36,0.40,0.50);vec3 thick=vec3(0.05,0.05,0.07);',
  '  float cover=1.0-exp(-d*2.3);vec3 ink=mix(thin,thick,smoothstep(0.15,0.9,d));',
  '  vec3 col=mix(milk,ink,cover);col-=edge*0.08*(1.0-cover*0.6);',
  '  if(uPortrait>0.5){float s=uAsp/uPAsp;vec2 t=uv;if(s<1.0)t.x=0.5+(t.x-0.5)*s;else t.y=0.5+(t.y-0.5)/s;',
  '    float l=dot(texture2D(uPhoto,t).rgb,vec3(0.299,0.587,0.114));l=smoothstep(0.06,0.92,l);',
  '    vec3 print=mix(vec3(0.07,0.075,0.1),milk,l);',
  '    float dev=smoothstep(0.08,0.85,d);',
  '    col=mix(milk,print,dev);',
  '    col-=vec3(0.16,0.15,0.12)*edge*(1.0-dev*0.7);}',
  '  gl_FragColor=vec4(col,1.0);',
  '}',
].join('\n');

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createInkSimulation(canvas, host, seeds, options = {}) {
  const opts = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  };
  let gl = canvas.getContext('webgl2', opts);
  const gl2 = !!gl;
  if (!gl) gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
  if (!gl) return null;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  function makeProgram(fs) {
    const v = compile(gl.VERTEX_SHADER, VS);
    const f = compile(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return null;
    const p = gl.createProgram();
    gl.attachShader(p, v);
    gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i);
      u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, info.name);
    }
    return { p, u };
  }

  const advect = makeProgram(ADVECT);
  const display = makeProgram(DISPLAY);
  if (!advect || !display) return null;

  let target = null;
  let tAsp = 1;
  const dummy = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, dummy);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));

  function setTarget(img) {
    if (!img || !img.naturalWidth) return;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      target = tex;
      tAsp = img.naturalWidth / img.naturalHeight;
    } catch {
      target = null;
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }

  let onImgLoad = null;
  if (options.targetImg) {
    if (options.targetImg.complete && options.targetImg.naturalWidth) {
      setTarget(options.targetImg);
    } else {
      onImgLoad = () => {
        setTarget(options.targetImg);
        draw();
      };
      options.targetImg.addEventListener('load', onImgLoad);
    }
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function makeTarget(w, h, f) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, f.internal, w, h, 0, f.format, f.type, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fb, ok };
  }

  const formats = [];
  if (gl2) {
    if (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) {
      formats.push({ internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT, decay: 0.9978 });
    }
    formats.push({ internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE, decay: 0.975 });
  } else {
    const hf = gl.getExtension('OES_texture_half_float');
    gl.getExtension('OES_texture_half_float_linear');
    if (hf) formats.push({ internal: gl.RGBA, format: gl.RGBA, type: hf.HALF_FLOAT_OES, decay: 0.9978 });
    formats.push({ internal: gl.RGBA, format: gl.RGBA, type: gl.UNSIGNED_BYTE, decay: 0.975 });
  }

  let fmt = null;
  for (const cand of formats) {
    const test = makeTarget(4, 4, cand);
    gl.deleteTexture(test.tex);
    gl.deleteFramebuffer(test.fb);
    if (test.ok) {
      fmt = cand;
      break;
    }
  }
  if (!fmt) return null;

  const SCALES = [1, 0.8, 0.65];
  const SIM = options.sim || 0.55;
  let A = null;
  let B = null;
  let W = 0;
  let H = 0;
  let simW = 0;
  let simH = 0;
  let dpr = 1;
  let scale = 1;

  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5) * scale;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }

  const governor = createGovernor(SCALES.length - 1, (v) => {
    scale = SCALES[v];
    sizeCanvas();
  });

  function build() {
    const r = host.getBoundingClientRect();
    W = Math.max(2, Math.round(r.width));
    H = Math.max(2, Math.round(r.height));
    sizeCanvas();
    simW = Math.max(2, Math.floor(W * SIM));
    simH = Math.max(2, Math.floor(H * SIM));
    [A, B].forEach((t) => {
      if (t) {
        gl.deleteTexture(t.tex);
        gl.deleteFramebuffer(t.fb);
      }
    });
    A = makeTarget(simW, simH, fmt);
    B = makeTarget(simW, simH, fmt);
  }
  build();

  let drops = [];
  const mouse = { x: -1, y: -1, px: -1, py: -1, inside: false, down: false };
  let lastTouch = -10;
  let nextDrop = 0;
  let simTime = 0;
  let motionOn = !document.documentElement.classList.contains('still');

  function drop(x, y, amt, vx, vy) {
    drops.push({
      x,
      y,
      amt,
      vx: vx == null ? rand(-0.004, 0.004) : vx,
      vy: vy == null ? rand(-0.006, -0.002) : vy,
      life: 1,
    });
    if (drops.length > 4) drops.shift();
  }

  const DV = new Float32Array(16);
  const DVEL = new Float32Array(16);

  function step(auto) {
    simTime += 1 / 60;
    const t = simTime;
    if (auto && options.auto !== false && t > nextDrop) {
      nextDrop = t + rand(2.2, 3.6);
      if (t - lastTouch > 2.5) drop(rand(0.15, 0.85), rand(0.2, 0.8), rand(0.5, 0.9));
    }
    let mvx = 0;
    let mvy = 0;
    let amount = 0;
    const radius = (mouse.down ? 0.035 : 0.016) * (options.radius || 1);
    if (mouse.inside && mouse.px >= 0) {
      mvx = (mouse.x - mouse.px) / W;
      mvy = -(mouse.y - mouse.py) / H;
      amount =
        (mouse.down ? 0.09 : 0.035 * Math.min(1, Math.hypot(mvx, mvy) * 40)) *
        (options.stir == null ? 1 : options.stir);
    }
    mouse.px = mouse.x;
    mouse.py = mouse.y;

    for (let i = 0; i < 4; i++) {
      const d = drops[i];
      if (d) {
        d.life -= 0.02;
        d.x += d.vx * 0.4;
        d.y += d.vy * 0.4;
        DV.set([d.x, d.y, Math.max(0, d.life) * d.amt * 0.16, 0.018 + (1 - d.life) * 0.022], i * 4);
        DVEL.set([d.vx, d.vy, 0, 0], i * 4);
      } else {
        DV.set([0, 0, 0, 0.01], i * 4);
        DVEL.set([0, 0, 0, 0], i * 4);
      }
    }
    drops = drops.filter((d) => d.life > 0);

    gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb);
    gl.viewport(0, 0, simW, simH);
    gl.useProgram(advect.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, A.tex);
    const u = advect.u;
    gl.uniform1i(u.uPrev, 0);
    gl.uniform2f(u.uRes, simW, simH);
    gl.uniform1f(u.uTime, t);
    gl.uniform1f(u.uAspect, W / H);
    gl.uniform1f(u.uDecay, options.decay || fmt.decay);
    gl.uniform1f(u.uFlow, options.flow == null ? 1 : options.flow);
    gl.uniform1f(u.uPull, target ? options.pull || 0.03 : 0);
    gl.uniform1f(u.uTAsp, tAsp);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, target || dummy);
    gl.uniform1i(u.uTarget, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform4f(u.uMouse, mouse.x / W, 1 - mouse.y / H, amount, radius);
    gl.uniform2f(
      u.uMouseVel,
      clamp(mvx, -0.03, 0.03) * (options.push || 0.8),
      clamp(mvy, -0.03, 0.03) * (options.push || 0.8)
    );
    gl.uniform4fv(u.uDrops, DV);
    gl.uniform4fv(u.uDropVel, DVEL);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const tmp = A;
    A = B;
    B = tmp;
  }

  function draw() {
    if (!A) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(display.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, A.tex);
    gl.uniform1i(display.u.uInk, 0);
    gl.uniform2f(display.u.uRes, canvas.width, canvas.height);
    gl.uniform1f(display.u.uVig, options.targetImg ? 0 : 1);
    gl.uniform1f(display.u.uPortrait, target ? 1 : 0);
    gl.uniform1f(display.u.uAsp, W / H);
    gl.uniform1f(display.u.uPAsp, tAsp);
    gl.uniform1f(display.u.uDark, document.documentElement.classList.contains('dark') ? 1 : 0);
    gl.uniform1f(display.u.uTime, simTime);
    gl.uniform1f(display.u.uPx, dpr);
    gl.uniform1f(display.u.uFlow, options.flow == null ? 1 : options.flow);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, target || dummy);
    gl.uniform1i(display.u.uPhoto, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function settle(n) {
    for (let i = 0; i < n; i++) step(false);
    draw();
  }

  let raf = 0;
  let last = 0;
  let acc = 0;
  let visible = false;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    governor.sample(now - last);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    acc += dt;
    let n = 0;
    while (acc >= 1 / 60 && n < 3) {
      step(true);
      acc -= 1 / 60;
      n++;
    }
    if (n) draw();
  }

  function start() {
    if (raf || !motionOn || !visible || document.hidden) return;
    last = performance.now();
    acc = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  seeds.forEach((s) => drop(s[0], s[1], s[2], s[3], s[4]));
  settle(motionOn ? options.settle || 20 : 150);

  const onVis = () => {
    if (document.hidden) stop();
    else start();
  };
  document.addEventListener('visibilitychange', onVis);

  // Sem memória o navegador descarta o desenho e deixaria um quadro branco: a página é avisada
  const onLost = (e) => {
    e.preventDefault();
    stop();
    motionOn = false;
    canvas.style.visibility = 'hidden';
    options.onLost?.();
  };
  const onRestored = () => {
    canvas.style.visibility = '';
    options.onRestored?.();
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) start();
      else stop();
    });
    io.observe(host);
  } else {
    visible = true;
    start();
  }

  let lastW = W;
  let lastH = H;
  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const r = host.getBoundingClientRect();
      if (Math.round(r.width) === lastW && Math.abs(r.height - lastH) < 140) return;
      build();
      lastW = W;
      lastH = H;
      drop(0.5, 0.5, 0.9, 0, 0);
      settle(motionOn ? 10 : 120);
    }, 150);
  };
  window.addEventListener('resize', onResize);

  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, r };
  };

  let hintNotified = false;
  const notifyInteract = () => {
    if (!hintNotified && options.onInteract) {
      hintNotified = true;
      options.onInteract();
    }
  };

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch' || !visible) return;
    const p = pos(e);
    mouse.inside = p.x > 0 && p.y > 0 && p.x < p.r.width && p.y < p.r.height;
    if (mouse.px < 0 || !mouse.inside) {
      mouse.px = p.x;
      mouse.py = p.y;
    }
    mouse.x = p.x;
    mouse.y = p.y;
    if (mouse.inside) {
      lastTouch = simTime;
      notifyInteract();
    }
  };

  const onPointerDown = (e) => {
    if (e.target && e.target.closest && e.target.closest('a,button,input,textarea')) return;
    const p = pos(e);
    lastTouch = simTime;
    notifyInteract();
    if (e.pointerType !== 'touch') mouse.down = true;
    const nx = p.x / W;
    const ny = 1 - p.y / H;
    drop(nx, ny, 1.2, 0, 0);
    if (options.onDrop) options.onDrop(nx, ny);
    if (!motionOn) settle(50);
  };

  const onPointerUp = () => {
    mouse.down = false;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  host.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    dropAt(px, py, amt = 1.1) {
      drop(px / W, 1 - py / H, amt, rand(-0.002, 0.002), rand(-0.002, 0.002));
      if (!motionOn) settle(40);
    },
    dropNormalized(nx, ny, amt = 1.0) {
      drop(clamp(nx, 0.02, 0.98), clamp(ny, 0.02, 0.98), amt, rand(-0.003, 0.003), rand(-0.003, 0.003));
      if (!motionOn) settle(35);
    },
    setMotion(on) {
      motionOn = on;
      if (on) start();
      else {
        stop();
        draw();
      }
    },
    repaint() {
      draw();
    },
    destroy() {
      stop();
      clearTimeout(resizeTimer);
      if (io) io.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      if (options.targetImg && onImgLoad) {
        options.targetImg.removeEventListener('load', onImgLoad);
      }
      [A, B].forEach((t) => {
        if (t) {
          gl.deleteTexture(t.tex);
          gl.deleteFramebuffer(t.fb);
        }
      });
      if (target) gl.deleteTexture(target);
      gl.deleteTexture(dummy);
      gl.deleteBuffer(buf);
    },
  };
}
