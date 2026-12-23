import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import express from 'express';
import { Server } from 'socket.io';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DATA_DIR = path.resolve(ROOT_DIR, process.env.DATA_DIR || './data');
const PORT = Number(process.env.PORT || 3001);

fs.mkdirSync(DATA_DIR, { recursive: true });

const dbPath = path.join(DATA_DIR, 'curriculo.sqlite');
const db = new DatabaseSync(dbPath);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS visits (
    session_hash TEXT PRIMARY KEY,
    first_seen TEXT NOT NULL,
    last_seen TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS ink_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    created_at TEXT NOT NULL,
    delivered_smtp INTEGER NOT NULL DEFAULT 0
  );
`);

// Seed two authentic starter ink notes only if the wall is empty
const WELCOME_NOTE = 'Que bom ter você aqui! Este mural é seu: deixe um oi, um feedback ou uma ideia de projeto.';
// Atualiza o recado antigo em bancos que já existem
db.prepare("UPDATE ink_notes SET message = ? WHERE author = 'Raul Falluh' AND message LIKE 'Bem-vindo ao meu portf%'").run(WELCOME_NOTE);

const noteCountRow = db.prepare('SELECT COUNT(*) AS cnt FROM ink_notes').get();
if (noteCountRow && noteCountRow.cnt === 0) {
  const seed = db.prepare(
    'INSERT INTO ink_notes (author, role, message, created_at) VALUES (?, ?, ?, ?)'
  );
  seed.run(
    'Raul Falluh',
    'HRZ Studio · Brasília',
    WELCOME_NOTE,
    new Date().toISOString()
  );
}

const defaultOrigins = [
  'https://1harz.com',
  'http://1harz.com',
  'https://www.1harz.com',
  'https://1harz.github.io',
  'http://localhost',
  'http://127.0.0.1',
];

const extraOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const ALLOWED_ORIGINS = Array.from(new Set([...defaultOrigins, ...extraOrigins]));

function isOriginAllowed(origin) {
  if (!origin) return true;
  return ALLOWED_ORIGINS.some((o) => origin.startsWith(o));
}

// Simple in-memory rate limiter by IP
const rateBuckets = new Map();
function checkRateLimit(key, limit, windowMs) {
  const now = Date.now();
  const bucket = rateBuckets.get(key) || [];
  const fresh = bucket.filter((ts) => now - ts < windowMs);
  if (fresh.length >= limit) {
    rateBuckets.set(key, fresh);
    return false;
  }
  fresh.push(now);
  rateBuckets.set(key, fresh);
  return true;
}

function cleanText(val, maxLen) {
  return String(val || '')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function hashSession(id) {
  return createHash('sha256').update(String(id || 'anon')).digest('hex').slice(0, 32);
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function getTotalVisits() {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM visits').get();
  return row ? Number(row.cnt) : 0;
}

function recordVisit(sessionId) {
  const h = hashSession(sessionId);
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO visits (session_hash, first_seen, last_seen)
     VALUES (?, ?, ?)
     ON CONFLICT(session_hash) DO UPDATE SET last_seen = excluded.last_seen`
  ).run(h, now, now);
  return getTotalVisits();
}

function getRecentNotes(limit = 18) {
  return db
    .prepare('SELECT id, author, role, message, created_at FROM ink_notes ORDER BY id DESC LIMIT ?')
    .all(limit);
}

function getMailer() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && isOriginAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: (origin, cb) => {
      if (isOriginAllowed(origin)) return cb(null, true);
      return cb(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
});

// Active sessions map (socketId -> visitor state)
const activeVisitors = new Map();

function getOnlineCount() {
  const uniqueSessions = new Set();
  for (const v of activeVisitors.values()) uniqueSessions.add(v.sessionId);
  return uniqueSessions.size;
}

function getStatsPayload() {
  const list = [];
  const seen = new Set();
  for (const v of activeVisitors.values()) {
    if (seen.has(v.sessionId)) continue;
    seen.add(v.sessionId);
    list.push({
      id: v.sessionId,
      name: v.name,
      section: v.section,
      device: v.device,
    });
  }
  return {
    online: list.length,
    totalVisits: getTotalVisits(),
    visitors: list.slice(0, 24),
  };
}

function broadcastStats() {
  io.emit('presence:stats', getStatsPayload());
}

// REST Endpoints
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    online: getOnlineCount(),
    totalVisits: getTotalVisits(),
    uptime: Math.floor(process.uptime()),
  });
});

app.get('/api/stats', (_req, res) => {
  res.json(getStatsPayload());
});

app.get('/api/notes', (_req, res) => {
  res.json({ notes: getRecentNotes(20) });
});

app.post('/api/notes', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`note:${ip}`, 6, 60_000)) {
    return res.status(429).json({ error: 'Muitas mensagens em sequência. Aguarde um momento.' });
  }
  const author = cleanText(req.body?.author, 42);
  const role = cleanText(req.body?.role, 56);
  const message = cleanText(req.body?.message, 220);

  if (author.length < 2 || message.length < 3) {
    return res.status(400).json({ error: 'Informe seu nome e uma mensagem (mín. 3 caracteres).' });
  }

  const createdAt = new Date().toISOString();
  const result = db
    .prepare('INSERT INTO ink_notes (author, role, message, created_at) VALUES (?, ?, ?, ?)')
    .run(author, role, message, createdAt);

  const note = {
    id: Number(result.lastInsertRowid),
    author,
    role,
    message,
    created_at: createdAt,
  };

  io.emit('notes:new', note);
  return res.status(201).json({ note });
});

app.post('/api/contact', async (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`contact:${ip}`, 5, 120_000)) {
    return res.status(429).json({ error: 'Limite de envios atingido. Tente novamente em instantes.' });
  }

  const name = cleanText(req.body?.name, 80);
  const email = cleanText(req.body?.email, 120);
  const subject = cleanText(req.body?.subject, 100);
  const message = cleanText(req.body?.message, 1500);

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
    return res.status(400).json({ error: 'Preencha nome, e-mail válido e mensagem.' });
  }

  let deliveredSmtp = 0;
  const mailer = getMailer();
  if (mailer) {
    try {
      await mailer.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.CONTACT_TO || 'raulfalluh@gmail.com',
        replyTo: email,
        subject: `[Currículo] ${subject || 'Novo contato'} | ${name}`,
        text: `Nome: ${name}\nEmail: ${email}\nAssunto: ${subject || '-'}\n\n${message}`,
      });
      deliveredSmtp = 1;
    } catch (err) {
      console.warn('[SMTP] Falha ao enviar e-mail, mensagem salva no SQLite:', err.message);
    }
  }

  const createdAt = new Date().toISOString();
  db.prepare(
    'INSERT INTO contact_messages (name, email, subject, message, created_at, delivered_smtp) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(name, email, subject, message, createdAt, deliveredSmtp);

  return res.status(201).json({
    ok: true,
    deliveredSmtp: Boolean(deliveredSmtp),
    createdAt,
  });
});

// Socket.IO realtime presence + shared ink ripples
io.on('connection', (socket) => {
  const rawSession = cleanText(socket.handshake.auth?.sessionId || socket.id, 64);
  const sessionId = rawSession || socket.id;
  const device = cleanText(socket.handshake.auth?.device || 'Desktop', 24);
  const randomTag = `Visitante #${Math.floor(100 + Math.random() * 900)}`;

  recordVisit(sessionId);

  activeVisitors.set(socket.id, {
    socketId: socket.id,
    sessionId,
    name: cleanText(socket.handshake.auth?.name, 28) || randomTag,
    section: 'top',
    device,
  });

  socket.emit('presence:welcome', {
    socketId: socket.id,
    sessionId,
    stats: getStatsPayload(),
  });
  broadcastStats();

  socket.on('visitor:update', (data = {}) => {
    const cur = activeVisitors.get(socket.id);
    if (!cur) return;
    if (data.name) cur.name = cleanText(data.name, 28) || cur.name;
    if (data.section) cur.section = cleanText(data.section, 32);
    broadcastStats();
  });

  // Shared ink drop across connected visitors!
  socket.on('ink:drop', (data = {}) => {
    const x = Number(data.x);
    const y = Number(data.y);
    const pool = data.pool === 'foot' ? 'foot' : 'top';
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    socket.broadcast.emit('ink:ripple', { pool, x, y });
  });

  socket.on('disconnect', () => {
    activeVisitors.delete(socket.id);
    broadcastStats();
  });
});

// Serve built React app in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, { maxAge: '1h' }));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/socket.io')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

httpServer.listen(PORT, () => {
  console.log(`[curriculo] API + Socket.IO rodando em http://127.0.0.1:${PORT}`);
});
