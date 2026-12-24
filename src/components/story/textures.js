// Todas as texturas são desenhadas em canvas: nenhuma imagem externa.
const MONO = '"JetBrains Mono", ui-monospace, monospace';
const SANS = '"Uncut Sans", Arial, sans-serif';

const make = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

const CARDS = [
  ['server.ts', ["import { NestFactory } from '@nestjs/core'", '', 'async function bootstrap() {', '  const app = await NestFactory.create(App)', '  app.enableCors()', '  await app.listen(3000)', '}', 'bootstrap()']],
  ['docker-compose.yml', ['services:', '  api:', '    build: .', '    restart: always', '    depends_on: [db, redis]', '  db:', '    image: postgres:17', '  redis:', '    image: redis:8-alpine']],
  ['schema.prisma', ['model Shipment {', '  id        String   @id', '  cte       String   @unique', '  status    Status', '  driver    Driver?', '  createdAt DateTime', '}']],
  ['Dashboard.tsx', ['export function Dashboard() {', '  const { data } = useShipments()', '  return (', '    <Grid cols={3}>', '      <Metric label="Tracking" />', '      <Chart data={data} />', '    </Grid>', '  )', '}']],
  ['nfe.xml', ['<NFe xmlns="portalfiscal">', ' <infNFe versao="4.00">', '  <ide>', '   <mod>55</mod>', '   <natOp>VENDA</natOp>', '  </ide>', ' </infNFe>', '</NFe>']],
  ['report.py', ['def daily_report(rows):', '    total = sum(r.value for r in rows)', '    late = [r for r in rows if r.late]', '    return {', '        "total": total,', '        "late": len(late),', '    }']],
  ['zsh: deploy', ['$ git push origin main', '✓ build     38s', '✓ tests     passed', '✓ image     pushed', '✓ deploy    healthy', '$ docker ps', 'api     Up 2 minutes', 'redis   Up 14 days']],
  ['query.sql', ['SELECT c.name,', '       COUNT(s.id) AS total,', '       SUM(s.freight) AS value', 'FROM shipments s', 'JOIN clients c ON c.id = s.client', "WHERE s.status = 'DELIVERED'", 'GROUP BY c.name', 'ORDER BY value DESC;']],
  ['openapi.yaml', ['openapi: 3.1.0', 'paths:', '  /cte:', '    post:', '      summary: Emitir CT-e', '      responses:', "        '201':", '          description: Autorizado']],
  ['agent.py', ['while not task.done:', '    step = model.plan(task)', '    result = tools[step.tool](', '        **step.args', '    )', '    task.observe(result)']],
  ['nginx.conf', ['server {', '  listen 443 ssl http2;', '  location /api/ {', '    proxy_pass http://api:3000;', '  }', '  location /socket.io/ {', '    proxy_set_header Upgrade $h;', '  }', '}']],
  ['auth.guard.ts', ['@Injectable()', 'export class RolesGuard {', '  canActivate(ctx) {', '    const { user } = ctx.req', '    return user.roles.some(', '      (r) => allowed.has(r)', '    )', '  }', '}']],
];

const KEY = /\b(import|from|async|await|function|const|return|export|def|while|not|for|in|if|model|class|SELECT|FROM|JOIN|ON|WHERE|GROUP BY|ORDER BY|AS|COUNT|SUM|DESC|services|server|location)\b/g;

function codeLine(ctx, line, x, y, dark) {
  const parts = line.split(/('[^']*'|"[^"]*"|✓)/g);
  for (const part of parts) {
    if (!part) continue;
    if (/^['"]/.test(part)) {
      ctx.fillStyle = dark ? '#e5c07b' : '#9a5b00';
      ctx.fillText(part, x, y);
      x += ctx.measureText(part).width;
    } else if (part === '✓') {
      ctx.fillStyle = dark ? '#7ee2a8' : '#0a7a46';
      ctx.fillText(part, x, y);
      x += ctx.measureText(part).width;
    } else {
      part.split(KEY).forEach((w, i) => {
        if (!w) return;
        ctx.fillStyle = i % 2 ? (dark ? '#9db1ff' : '#2c45c9') : dark ? '#d5d6dc' : '#33353d';
        ctx.fillText(w, x, y);
        x += ctx.measureText(w).width;
      });
    }
  }
}

export const CARD_COUNT = CARDS.length;
export const CARD_PAD = 48;

export function cardTexture(index, dark, blur = 0) {
  const [name, lines] = CARDS[index % CARDS.length];
  const W = 600;
  const H = 440;
  const base = make(W, H);
  const c = base.getContext('2d');
  c.fillStyle = dark ? '#1b1c22' : '#f7f8fb';
  c.beginPath();
  c.roundRect(0, 0, W, H, 18);
  c.fill();
  c.fillStyle = dark ? '#25262e' : '#e6e8ef';
  c.beginPath();
  c.roundRect(0, 0, W, 58, [18, 18, 0, 0]);
  c.fill();
  ['#ff6159', '#ffbd2e', '#28c941'].forEach((col, i) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(30 + i * 26, 29, 8, 0, 7);
    c.fill();
  });
  c.font = `500 22px ${MONO}`;
  c.fillStyle = dark ? '#a9abb5' : '#60636e';
  c.fillText(name, 118, 37);
  c.font = `400 23px ${MONO}`;
  lines.forEach((line, i) => {
    const y = 102 + i * 36;
    c.fillStyle = dark ? '#585a66' : '#a9acb8';
    c.fillText(String(i + 1), 22, y);
    codeLine(c, line, 62, y, dark);
  });
  const out = make(W + CARD_PAD * 2, H + CARD_PAD * 2);
  const o = out.getContext('2d');
  if (blur && 'filter' in o) o.filter = `blur(${blur}px)`;
  o.drawImage(base, CARD_PAD, CARD_PAD);
  return out;
}

/* ---------- Tela do notebook ---------- */
export const SCREEN_W = 1024;
export const SCREEN_H = 640;

const SCREENS = [
  { file: 'raul.ts', lines: ['const raul: Engineer = {', "  role: 'Full Stack Developer',", "  company: 'MH Gestão · Braslog',", "  degree: 'Computer Science',", "  stack: ['React', 'NestJS', 'Expo'],", "  focus: 'software + IA',", '};', '', 'export default raul;'] },
  { file: 'shipments.controller.ts', lines: ["@Controller('shipments')", 'export class ShipmentsController {', '  constructor(private readonly db: Prisma) {}', '', '  @Get()', '  async list(@Query() filter: Filter) {', '    return this.db.shipment.findMany({', '      where: filter,', '      include: { driver: true },', '    });', '  }', '}'] },
  { file: 'terminal', lines: ['$ docker compose up -d', '✓ Container redis        Started', '✓ Container postgres     Healthy', '✓ Container api          Started', '✓ Container prometheus   Started', '✓ Container grafana      Started', '', '$ curl -s localhost:3000/health', '{ "status": "ok" }'] },
  { file: 'POST /cte', lines: ['{', '  "documento": "CT-e",', '  "ambiente": "homologacao",', '  "status": 100,', '  "motivo": "Autorizado o uso",', '  "etapas": [', '    "xml gerado", "assinado",', '    "transmitido", "DACTE pronto"', '  ]', '}'] },
  { file: 'agent.py', lines: ['> objetivo: conferir notas do dia', '', 'agente  → planejando 3 passos', 'tool    → buscar_documentos()', 'tool    → validar_xml()', 'tool    → gerar_relatorio()', '', '✓ concluído sem pendências', '> _'] },
];

/** Quantas letras a página tem: a partir daí digitar mais não muda o desenho */
export const screenLength = (index) => (SCREENS[index] || SCREENS[0]).lines.reduce((n, line) => n + line.length + 1, 0);

export function drawScreen(ctx, index, chars, blink) {
  const s = SCREENS[index] || SCREENS[0];
  ctx.fillStyle = '#0d0f15';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.fillStyle = '#181b23';
  ctx.fillRect(0, 0, SCREEN_W, 64);
  ctx.fillRect(0, 64, 190, SCREEN_H - 64);
  ['#ff6159', '#ffbd2e', '#28c941'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(34 + i * 30, 32, 9, 0, 7);
    ctx.fill();
  });
  ctx.fillStyle = '#c8cbd6';
  ctx.font = `500 24px ${MONO}`;
  ctx.fillText(s.file, 214, 41);
  ctx.font = `400 19px ${SANS}`;
  ['src', '  app', '  modules', '  lib', 'docker', 'prisma', 'README.md'].forEach((t, i) => {
    ctx.fillStyle = i === 2 ? '#fff' : '#6b7081';
    ctx.fillText(t, 26, 110 + i * 38);
  });
  ctx.font = `400 26px ${MONO}`;
  let left = chars;
  let cx = 270;
  let cy = 116;
  for (let i = 0; i < s.lines.length && left >= 0; i++) {
    const text = s.lines[i].slice(0, left);
    const y = 116 + i * 42;
    ctx.fillStyle = '#4b5061';
    ctx.fillText(String(i + 1).padStart(2, ' '), 212, y);
    codeLine(ctx, text, 270, y, true);
    cx = 270 + ctx.measureText(text).width;
    cy = y;
    left -= s.lines[i].length + 1;
  }
  if (blink) {
    ctx.fillStyle = '#e9e9e6';
    ctx.fillRect(cx + 3, cy - 22, 13, 28);
  }
}

/* ---------- Gerador fixo: o desenho sai igual em toda visita ---------- */
export function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Camadas que saem da tela (interface, API, banco) ---------- */
function windowBase(title, accent) {
  const c = make(1024, 640);
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(12,14,24,0.9)';
  g.beginPath();
  g.roundRect(4, 4, 1016, 632, 30);
  g.fill();
  g.strokeStyle = accent;
  g.globalAlpha = 0.75;
  g.lineWidth = 3;
  g.stroke();
  g.globalAlpha = 1;
  g.fillStyle = accent;
  g.font = `500 24px ${MONO}`;
  g.fillText(title, 44, 56);
  g.globalAlpha = 0.25;
  g.fillRect(44, 80, 936, 2);
  g.globalAlpha = 1;
  return [c, g];
}

export function uiLayer(accent) {
  const [c, g] = windowBase('ui / Dashboard.tsx', accent);
  const rand = seeded(7);
  [['Tracking', '128'], ['Delivered', '2.417'], ['CT-e', '986']].forEach(([label, value], i) => {
    const x = 44 + i * 318;
    g.fillStyle = 'rgba(255,255,255,0.07)';
    g.beginPath();
    g.roundRect(x, 106, 300, 118, 16);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `400 21px ${SANS}`;
    g.fillText(label, x + 22, 142);
    g.fillStyle = '#fff';
    g.font = `500 48px ${SANS}`;
    g.fillText(value, x + 22, 200);
  });
  g.fillStyle = 'rgba(255,255,255,0.05)';
  g.beginPath();
  g.roundRect(44, 246, 610, 350, 16);
  g.fill();
  const pts = Array.from({ length: 13 }, (_, i) => [70 + i * 46, 540 - i * 14 - rand() * 90]);
  const grad = g.createLinearGradient(0, 300, 0, 580);
  grad.addColorStop(0, accent);
  grad.addColorStop(1, 'transparent');
  g.beginPath();
  g.moveTo(70, 576);
  pts.forEach((p) => g.lineTo(...p));
  g.lineTo(622, 576);
  g.fillStyle = grad;
  g.globalAlpha = 0.45;
  g.fill();
  g.globalAlpha = 1;
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.strokeStyle = accent;
  g.lineWidth = 6;
  g.lineJoin = 'round';
  g.stroke();
  for (let i = 0; i < 6; i++) {
    const y = 262 + i * 56;
    g.fillStyle = 'rgba(255,255,255,0.07)';
    g.beginPath();
    g.roundRect(676, y - 16, 304, 46, 10);
    g.fill();
    g.fillStyle = i % 3 === 1 ? '#ffd27a' : '#7ee2a8';
    g.beginPath();
    g.arc(702, y + 7, 7, 0, 7);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillRect(724, y + 1, 90 + rand() * 110, 11);
  }
  return c;
}

export function apiLayer(accent) {
  const [c, g] = windowBase('api / swagger', accent);
  [['GET', '/shipments', '#6fb1ff'], ['POST', '/cte', '#7ee2a8'], ['GET', '/cte/{chave}/status', '#6fb1ff'], ['PUT', '/drivers/{id}', '#ffd27a'], ['POST', '/auth/login', '#7ee2a8'], ['DELETE', '/sessions/{id}', '#ff9a94']].forEach(([m, p, col], i) => {
    const y = 108 + i * 82;
    g.globalAlpha = 0.13;
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(44, y, 936, 66, 12);
    g.fill();
    g.globalAlpha = 1;
    g.beginPath();
    g.roundRect(56, y + 11, 132, 44, 8);
    g.fill();
    g.fillStyle = '#0c0e18';
    g.font = `500 22px ${MONO}`;
    g.textAlign = 'center';
    g.fillText(m, 122, y + 41);
    g.textAlign = 'left';
    g.fillStyle = '#fff';
    g.font = `400 26px ${MONO}`;
    g.fillText(p, 216, y + 42);
  });
  return c;
}

export function dbLayer(accent) {
  const [c, g] = windowBase('db / postgres', accent);
  const T = [['shipments', 60, 130, ['id', 'cte_key', 'status', 'driver_id', 'client_id']], ['drivers', 420, 110, ['id', 'name', 'cnh']], ['clients', 420, 380, ['id', 'cnpj', 'city']], ['events', 760, 220, ['id', 'shipment_id', 'type', 'created_at']]];
  g.strokeStyle = accent;
  g.lineWidth = 4;
  [[300, 290, 420, 190], [300, 335, 420, 460], [300, 210, 760, 300]].forEach(([a, b, x, y]) => {
    g.beginPath();
    g.moveTo(a, b);
    g.bezierCurveTo((a + x) / 2, b, (a + x) / 2, y, x, y);
    g.stroke();
  });
  T.forEach(([name, x, y, cols]) => {
    g.fillStyle = '#1a1e30';
    g.beginPath();
    g.roundRect(x, y, 226, 60 + cols.length * 40, 14);
    g.fill();
    g.fillStyle = accent;
    g.beginPath();
    g.roundRect(x, y, 226, 48, [14, 14, 0, 0]);
    g.fill();
    g.fillStyle = '#0c0e18';
    g.font = `500 23px ${MONO}`;
    g.fillText(name, x + 16, y + 32);
    g.font = `400 21px ${MONO}`;
    cols.forEach((col, i) => {
      g.fillStyle = i ? 'rgba(255,255,255,0.75)' : '#ffd27a';
      g.fillText(col, x + 16, y + 82 + i * 40);
    });
  });
  return c;
}

/* ---------- Placa-mãe ----------
   Devolve duas imagens: a cor e o mapa das trilhas. No mapa, R guarda a posição ao longo
   da trilha, G marca onde existe trilha e B sorteia o ritmo de cada pulso. */
export const PCB = { x0: -1.45, x1: 1.45, z0: -1.0, z1: 0.42, chipZ: -0.46, chip: 0.27 };

export function pcbTextures(size = 2048) {
  const W = size;
  const S = W / (PCB.x1 - PCB.x0);
  const H = Math.round((PCB.z1 - PCB.z0) * S);
  const col = make(W, H);
  const map = make(W, H);
  const c = col.getContext('2d');
  const m = map.getContext('2d');
  const rand = seeded(42);
  const px = (x) => (x - PCB.x0) * S;
  const pz = (z) => (z - PCB.z0) * S;
  c.fillStyle = '#0b0e14';
  c.fillRect(0, 0, W, H);
  m.fillStyle = '#000';
  m.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = `rgba(${90 + rand() * 60},${110 + rand() * 40},150,${0.02 + rand() * 0.035})`;
    c.fillRect(rand() * W, rand() * H, 40 + rand() * 260, 20 + rand() * 160);
  }

  const trace = (pts, width) => {
    const P = pts.map(([x, z]) => [px(x), pz(z)]);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = '#8a5a34';
    c.lineWidth = width * S;
    c.beginPath();
    P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.stroke();
    const total = P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
    const b = Math.floor(rand() * 255);
    let done = 0;
    m.lineWidth = width * S * 1.15;
    m.lineCap = 'round';
    P.slice(1).forEach((p, i) => {
      const a = P[i];
      const len = Math.hypot(p[0] - a[0], p[1] - a[1]);
      const g = m.createLinearGradient(a[0], a[1], p[0], p[1]);
      g.addColorStop(0, `rgb(${Math.round((done / total) * 255)},255,${b})`);
      g.addColorStop(1, `rgb(${Math.round(((done + len) / total) * 255)},255,${b})`);
      m.strokeStyle = g;
      m.beginPath();
      m.moveTo(...a);
      m.lineTo(...p);
      m.stroke();
      done += len;
    });
    const e = P[P.length - 1];
    c.fillStyle = '#d9a066';
    c.beginPath();
    c.arc(e[0], e[1], width * S * 1.5, 0, 7);
    c.fill();
    c.fillStyle = '#0b0e14';
    c.beginPath();
    c.arc(e[0], e[1], width * S * 0.6, 0, 7);
    c.fill();
  };

  // Barramentos saindo do processador, com a dobra de 45° típica de placa
  const R = PCB.chip;
  const cz = PCB.chipZ;
  const N = 22;
  for (let i = 0; i < N; i++) {
    const o = (i / (N - 1) - 0.5) * 2;
    const s = Math.sign(o) || 1;
    const q = Math.abs(o);
    const bend = 0.05 + (1 - q) * 0.2;
    const spread = 0.12 + q * 0.26;
    [-1, 1].forEach((d) => {
      const z = cz + o * R * 0.94;
      const end = 0.5 + rand() * 0.62;
      trace([[d * R, z], [d * (R + bend), z], [d * (R + bend + spread), z + s * spread], [d * (R + bend + spread + end * 0.6), z + s * spread]], 0.0055);
    });
    const x = o * R * 0.94;
    const down = 0.12 + rand() * 0.26;
    trace([[x, cz + R], [x, cz + R + bend], [x + s * spread * 1.5, cz + R + bend + spread * 0.9], [x + s * spread * 1.5 + s * down * 2, cz + R + bend + spread * 0.9]], 0.0055);
    if (i % 2) trace([[x, cz - R], [x, cz - R - 0.05 - (1 - q) * 0.08], [x + s * 0.1, cz - R - 0.15 - (1 - q) * 0.08]], 0.0055);
  }
  for (let i = 0; i < 70; i++) {
    let x = PCB.x0 + rand() * 2.9;
    let z = 0.02 + rand() * 0.38;
    const pts = [[x, z]];
    for (let k = 0; k < 3; k++) {
      const l = 0.05 + rand() * 0.3;
      if (k % 2) {
        z += l * 0.4 * (rand() > 0.5 ? 1 : -1);
        x += l * 0.4;
      } else x += l;
      pts.push([x, z]);
    }
    trace(pts, 0.0042);
  }
  for (let i = 0; i < 520; i++) {
    const x = rand() * W;
    const y = rand() * H;
    c.fillStyle = rand() > 0.5 ? '#c08a55' : '#59637a';
    c.fillRect(x, y, 3 + rand() * 4, 3 + rand() * 4);
  }
  c.fillStyle = 'rgba(225,230,240,0.75)';
  c.font = `500 ${Math.round(S * 0.032)}px ${MONO}`;
  [['RF-04 REV 4.0', -0.62, 0.38], ['U12', 0.42, -0.86], ['PWR', -0.5, -0.92], ['J3 / API', 0.5, 0.08], ['TP1', -0.42, 0.04]].forEach(([t, x, z]) => c.fillText(t, px(x), pz(z)));
  return { color: col, flow: map };
}

/* ---------- Núcleo do processador ---------- */
export function dieTexture(size = 1024) {
  const c = make(size, size);
  const g = c.getContext('2d');
  const rand = seeded(99);
  g.fillStyle = '#120b22';
  g.fillRect(0, 0, size, size);
  const split = (x, y, w, h, d) => {
    if (d === 0 || w < 26 || h < 26 || (d < 4 && rand() < 0.12)) {
      const hue = 215 + rand() * 110;
      g.fillStyle = `hsl(${hue},${45 + rand() * 40}%,${16 + rand() * 30}%)`;
      g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
      g.strokeStyle = `hsla(${hue + 30},90%,75%,0.35)`;
      g.lineWidth = 1;
      const st = 4 + Math.floor(rand() * 7);
      g.beginPath();
      if (rand() > 0.5) for (let i = st; i < w - 3; i += st) { g.moveTo(x + i, y + 3); g.lineTo(x + i, y + h - 3); }
      else for (let i = st; i < h - 3; i += st) { g.moveTo(x + 3, y + i); g.lineTo(x + w - 3, y + i); }
      g.stroke();
      return;
    }
    const k = 0.3 + rand() * 0.4;
    if (w > h) {
      split(x, y, w * k, h, d - 1);
      split(x + w * k, y, w * (1 - k), h, d - 1);
    } else {
      split(x, y, w, h * k, d - 1);
      split(x, y + h * k, w, h * (1 - k), d - 1);
    }
  };
  split(10, 10, size - 20, size - 20, 8);
  // Matriz neural no centro, onde a câmera entra
  const q = size * 0.3;
  const o = (size - q) / 2;
  const n = 12;
  g.fillStyle = '#0d0618';
  g.fillRect(o - 10, o - 10, q + 20, q + 20);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const d = Math.hypot(i - n / 2 + 0.5, j - n / 2 + 0.5) / n;
      g.fillStyle = `hsl(${268 - d * 60},95%,${88 - d * 75}%)`;
      g.fillRect(o + (i * q) / n + 2, o + (j * q) / n + 2, q / n - 4, q / n - 4);
    }
  return c;
}

export function batteryTexture() {
  const c = make(512, 256);
  const g = c.getContext('2d');
  g.fillStyle = '#17181c';
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(255,255,255,0.8)';
  g.font = `500 34px ${MONO}`;
  g.fillText('PostgreSQL + Redis', 34, 66);
  g.font = `400 20px ${MONO}`;
  g.fillStyle = 'rgba(255,255,255,0.45)';
  ['persistencia 24/7', 'backup diario', 'replicas: 2'].forEach((t, i) => g.fillText(t, 34, 116 + i * 32));
  g.strokeStyle = 'rgba(255,255,255,0.3)';
  g.lineWidth = 3;
  g.strokeRect(12, 12, 488, 232);
  return c;
}

/* ---------- Letras das teclas e símbolos flutuantes ---------- */
export function atlas(chars, cell = 64, cols = 16, font = `500 34px ${MONO}`) {
  const rows = Math.ceil(chars.length / cols);
  const c = make(cols * cell, rows * cell);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  chars.forEach((ch, i) => {
    g.font = ch.length > 2 ? font.replace(/\d+px/, '17px') : font;
    g.fillText(ch, (i % cols) * cell + cell / 2, Math.floor(i / cols) * cell + cell / 2 + 2);
  });
  return { canvas: c, cols, rows };
}

export function emblemTexture() {
  const c = make(256, 256);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `500 112px ${MONO}`;
  g.fillText('</>', 128, 128);
  return c;
}
