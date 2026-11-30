# Raul Falluh — Currículo & Portfólio Interativo

Aplicação full-stack em **React 19 + Vite + Three.js + Lenis + Express + Socket.IO + SQLite** (`node:sqlite` nativo do Node 24), com estética editorial **papel & tinta** no modo claro e **noite & glitter champagne** no modo escuro.

## Destaques da Experiência

- **Simulação WebGL de Tinta & Champagne**: Hero e Footer interativos com advecção por curl-noise — mova o cursor para agitar o fluido, clique para pingar novas gotas e compartilhe ondas em tempo real com outros visitantes via Socket.IO.
- **Showcase 3D em Three.js**: Transições de projetos por revelação em tinta/darkroom dirigidas pelo scroll, curvatura 3D, ondas sob o cursor e partículas de tinta.
- **Retrato Darkroom**: Retrato na seção Sobre que se revela organicamente na tinta/champagne e se recompõe ao passar o mouse.
- **Alternância de Tema com View Transition**: Spill circular saindo do botão flutuante + partículas de tinta/estrelas champagne.
- **Cursor Líquido SVG (Goo Filter)** + **Dock de Vidro Fosco** + **Tipografia Cinética & Marquee por Velocidade de Scroll**.
- **Backend Real em Produção**:
  - `GET /health` e `GET /api/stats` — presença online em tempo real e contador persistente em SQLite.
  - `GET /api/notes` e `POST /api/notes` — mural interativo (*Deixe uma marca na tinta*) com broadcast ao vivo via Socket.IO.
  - `POST /api/contact` — armazenamento em SQLite + envio SMTP opcional via Nodemailer.

## Executar Localmente

Requer **Node.js 22.12+** (recomendado Node.js 24).

```sh
npm install
npm run dev
```

- Frontend (Vite): `http://127.0.0.1:5173`
- Backend API + Socket.IO: `http://127.0.0.1:3001`

## Build & Produção (VPS Ubuntu + EasyPanel)

```sh
npm run build
npm start
```

O `Dockerfile` incluso compila o frontend React e sobe um único serviço Node 24 servindo `dist/`, `/api/*` e `/socket.io`, persistindo `curriculo.sqlite` em `/data`. Copie `.env.example` para `.env` se desejar ativar o envio de e-mail por SMTP.
