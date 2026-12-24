// Textos do site em português e inglês.
export const CONTACT = {
  "email": "raulfalluh@gmail.com",
  "whatsappUrl": "https://wa.me/5561984078564",
  "whatsappDisplay": "+55 61 98407-8564",
  "linkedinUrl": "https://www.linkedin.com/in/raulfalluh/",
  "githubUrl": "https://github.com/1harz",
  "hrzStudioUrl": "https://1harz.com",
  "hrzStudioLabel": "1harz.com",
  "city": {
    "pt": "Brasília, DF · Brasil",
    "en": "Brasília, DF · Brazil"
  }
};

// Outros projetos (os quadrados). Preencha "url" para o quadrado virar link.
// Foto opcional: public/images/sites/<id>.jpg
export const OTHER_SITES = [
  { id: 'samir', name: 'Samir', url: 'https://1harz.com/samir', colors: ['#2b2e3a', '#0d0e13'] },
  { id: 'hrz-studio', name: 'HRZ Studio', url: 'https://1harz.com/Hrzstudio', colors: ['#6530c9', '#2b115f'] },
  { id: 'wolfex', name: 'Wolfex', url: 'https://wolfex.com.br', colors: ['#2446d8', '#101f6e'] },
  { id: 'braga-bmx', name: 'Braga BMX', url: 'https://bragabmx.vercel.app/', colors: ['#c2410c', '#6e1d06'] },
  { id: 'soli-pizzas', name: 'Soli Pizzas', url: 'https://solipizzas.com.br', colors: ['#b3202e', '#57070f'] },
  { id: 'jennifer-personal', name: 'Jennifer Personal', url: 'https://jenniferpersonal.com', colors: ['#c02675', '#5b0b37'] },
  { id: 'bmw', name: 'BMW', url: 'https://bmw-five-coral.vercel.app/', colors: ['#0b6fb8', '#06335a'] },
  { id: 'pdfmax', name: 'PDFMax', url: 'https://1harz.com/pdfmax', colors: ['#0b7a66', '#053b33'] },
];

export const COPY = {
  "pt": {
    "metaTitle": "Raul Falluh | Desenvolvedor Full Stack",
    "loader": {
      "ink": "Compilando o portfólio",
      "dark": "Subindo os containers"
    },
    "hero": {
      "srTitle": "Raul Falluh, desenvolvedor Full Stack",
      "roles": [
        [
          "FULL STACK",
          "DEVELOPER."
        ],
        [
          "CÓDIGO EM",
          "PRODUÇÃO."
        ],
        [
          "APPS",
          "MOBILE."
        ],
        [
          "DEVOPS &",
          "INFRA."
        ],
        [
          "SOFTWARE +",
          "IA."
        ]
      ],
      "whoLine1": "Raul Falluh",
      "whoLine2": "Ciência da Computação · CEUB",
      "hintMouseInk": "Passe o mouse nas janelas · arraste o notebook",
      "hintMouseDark": "Passe o mouse nas janelas · arraste o notebook",
      "hintTouchInk": "Toque nas janelas",
      "hintTouchDark": "Toque nas janelas",
      "scroll": "Role"
    },
    "intro": {
      "statement": "Construo sistemas escaláveis com as tecnologias mais atuais do mercado. Atuo em todo o processo, da descoberta do produto ao deploy e ao suporte."
    },
    "work": {
      "label": "Projetos",
      "heading": "Projetos selecionados",
      "lead": "Do primeiro requisito ao deploy.",
      "hint": "Passe o mouse na imagem",
      "ctaDefault": "Ver projeto",
      "filters": [
        {
          "id": "all",
          "label": "Todos"
        },
        {
          "id": "fullstack",
          "label": "Full Stack"
        },
        {
          "id": "infra",
          "label": "Infra"
        },
        {
          "id": "integrations",
          "label": "Integrações"
        }
      ],
      "items": [
        {
          "id": "logistica",
          "name": "Wolfex",
          "role": "Engenheiro Full Stack e Tech Lead",
          "status": "Em produção",
          "line": "Sistema logístico completo, com atuação em todas as frentes: da análise de requisitos e da primeira linha de código até o deploy.",
          "cta": "Ver detalhes",
          "image": "./images/projetos/wolfex.webp",
          "year": "2025 até hoje",
          "context": "MH Gestão Empresarial | Braslog",
          "highlights": [
            "Rotinas que levavam 15 minutos passaram a levar 8 segundos",
            "Automações de alertas",
            "Integração com bancos, APIs fiscais, monitoramento de frota e visão computacional",
            "Integrações complexas com os mais diversos serviços",
            "Mais de 150 usuários atendidos",
            "Controle de acesso por perfil (RBAC)"
          ],
          "stack": [
            "React",
            "NestJS",
            "Prisma",
            "PostgreSQL",
            "Redis",
            "BullMQ",
            "MinIO",
            "Docker"
          ],
          "roles": [
            "fullstack",
            "integrations"
          ],
          "href": "https://mh.wolfex.com.br"
        },
        {
          "id": "infra",
          "name": "Maxfrio",
          "role": "Desenvolvedor Full Stack",
          "status": "",
          "line": "Modernização de uma empresa pioneira em climatização em Brasília: site, marca e sistema de ordens de serviço com IA.",
          "cta": "Ver detalhes",
          "image": "./images/projetos/maxfrio.webp",
          "year": "2026",
          "context": "MaxFrio Ar-Condicionado",
          "highlights": [
            "Landing page e manual de marca",
            "Sistema interno de ordens de serviço (OS) integrado com IA",
            "Técnicos conversam pelo WhatsApp com uma IA que gerencia a agenda deles",
            "Administrativo acompanha o andamento dos atendimentos",
            "Emissão fiscal, geração de boletos e dashboard financeiro",
            "Tudo pelo WhatsApp ou pelo site"
          ],
          "stack": [
            "React",
            "TypeScript",
            "Tailwind",
            "GSAP",
            "NestJS",
            "TypeORM",
            "PostgreSQL",
            "Docker",
            "WhatsApp API",
            "Gemini"
          ],
          "roles": [
            "fullstack",
            "infra",
            "integrations"
          ],
          "href": "https://maxfriodf.com.br"
        },
        {
          "id": "nur",
          "name": "Nur Racing",
          "role": "Desenvolvedor & CEO",
          "status": "No ar",
          "line": "Servidor de corridas no FiveM, do código à gestão.",
          "cta": "Ver detalhes",
          "image": "./images/projetos/nur.webp",
          "year": "2026 até hoje",
          "context": "Nur Racing",
          "highlights": [
            "Desenvolvimento e administração do servidor",
            "Modelagem 3D no Blender",
            "Criação de sistema de tickets e bots de Discord"
          ],
          "stack": [
            "Lua",
            "Luau",
            "Python",
            "Shell",
            "Vue.js",
            "MariaDB",
            "Blender",
            "discord.py"
          ],
          "roles": [
            "fullstack",
            "infra"
          ],
          "href": "https://1harz.com/nur"
        },
        {
          "id": "hrz",
          "name": "Coisas de Garagem",
          "role": "Desenvolvedor Full Stack",
          "status": "",
          "line": "Plataforma de vendas de garagem com QR Code, pagamento via Pix e aplicativo mobile.",
          "cta": "Ver detalhes",
          "image": "./images/projetos/coisas-de-garagem.webp",
          "year": "2026",
          "context": "Coisas de Garagem",
          "highlights": [
            "Vendedores cadastram produtos com QR Code e acompanham as vendas",
            "Pagamento via Pix com AbacatePay",
            "App Android em Expo com leitura de QR Code pela câmera",
            "API NestJS com Swagger, limite de requisições e métricas Prometheus",
            "Testes automatizados e integração contínua"
          ],
          "stack": [
            "React",
            "TypeScript",
            "Tailwind",
            "NestJS",
            "Prisma",
            "PostgreSQL",
            "React Native",
            "Expo",
            "MinIO"
          ],
          "roles": [
            "fullstack",
            "integrations"
          ],
          "href": "https://coisasdegaragem.com.br"
        }
      ],
      "drawer": {
        "close": "Fechar",
        "role": "Papel",
        "context": "Contexto",
        "impact": "Destaques",
        "stack": "Stack",
        "visit": "Visitar",
        "talk": "Falar sobre"
      }
    },
    "band": [
      "React",
      "Vue.js",
      "TypeScript",
      "NestJS",
      "Python",
      "React Native",
      "PostgreSQL",
      "Docker",
      "Design System",
      "IA & Automação"
    ],
    "capabilities": {
      "label": "Sobre mim",
      "heading": "Quem sou eu e o que desenvolvo",
      "bio": [
        "Meu nome é Raul Falluh, graduado em Ciência da Computação e desenvolvedor com 3 anos de experiência em desenvolvimento full stack. Tenho como guia da minha vida duas coisas: Deus e Dedicação.",
        "Fora do universo da tecnologia, sou um entusiasta de mecânica automotiva e dedico parte do meu tempo à restauração de carros e motos antigas. Esse hobby me ensinou persistência, atenção aos detalhes e a importância de um trabalho bem executado. Também sou apaixonado por Fórmula 1, kart e motocross."
      ],
      "groups": [
        {
          "index": "01",
          "title": "Frontend",
          "tag": "UI",
          "summary": "Interfaces, dashboards e design systems.",
          "items": [
            "React",
            "Vue.js",
            "TypeScript",
            "JavaScript",
            "Vite",
            "Tailwind",
            "Material UI",
            "Zustand",
            "React Hook Form",
            "Zod",
            "React Router",
            "Chart.js",
            "Recharts",
            "Leaflet",
            "GSAP",
            "Three.js",
            "React Three Fiber",
            "Framer Motion",
            "Figma"
          ],
          "practices": [
            "Construo e implanto design systems",
            "Prototipo no Figma antes de codar",
            "Estudo o UI/UX ideal para cada situação"
          ]
        },
        {
          "index": "02",
          "title": "Backend",
          "tag": "API",
          "summary": "Node.js como base, NestJS como principal.",
          "items": [
            "Node.js",
            "NestJS",
            "Fastify",
            "Prisma",
            "TypeORM",
            "BullMQ",
            "JWT",
            "Passport",
            "Python",
            "FastAPI",
            "Django",
            "Flask",
            "SQLAlchemy",
            "Alembic",
            "Pydantic",
            "Lua",
            "Luau",
            "Rust (estudando)"
          ],
          "practices": [
            "Arquitetura limpa e SOLID",
            "Autenticação e controle de acesso por perfil (RBAC)",
            "Filas para o que é lento, APIs documentadas com OpenAPI"
          ]
        },
        {
          "index": "03",
          "title": "Banco de dados",
          "tag": "Data",
          "summary": "Modelagem, cache, arquivos e backup.",
          "items": [
            "PostgreSQL",
            "MariaDB",
            "SQLite",
            "Redis",
            "MinIO",
            "SeaweedFS",
            "Neon",
            "Supabase",
            "Databasus"
          ],
          "practices": [
            "Modelagem e migrations versionadas",
            "Rotina de backup dos bancos"
          ]
        },
        {
          "index": "04",
          "title": "DevOps",
          "tag": "Infra",
          "summary": "Deploy, segurança e monitoramento.",
          "items": [
            "Docker",
            "Docker Compose",
            "EasyPanel",
            "Linux",
            "Nginx",
            "GitHub Actions",
            "Gitleaks",
            "Semgrep",
            "Grype",
            "Grafana",
            "Prometheus",
            "Loki",
            "Git",
            "Vercel",
            "Render"
          ],
          "practices": [
            "Pipelines de CI/CD com lint, build e auditoria de segurança",
            "Monitoramento com métricas e logs"
          ]
        },
        {
          "index": "05",
          "title": "Mobile",
          "tag": "App",
          "summary": "Apps com Expo e React Native.",
          "items": [
            "React Native",
            "Expo",
            "EAS Build",
            "Capacitor",
            "Android Studio",
            "WebView",
            "Notificações push",
            "QR Code"
          ],
          "practices": [
            "Do protótipo ao APK",
            "Uso de recursos nativos, como câmera e notificações"
          ]
        },
        {
          "index": "06",
          "title": "Integrações",
          "tag": "API",
          "summary": "Fiscais, bancárias, de RH e de mensagens.",
          "items": [
            "CT-e",
            "MDF-e",
            "NF-e",
            "NFS-e",
            "SEFAZ",
            "Focus NFe",
            "CIOT",
            "Banco do Brasil",
            "Sicoob",
            "Pix",
            "Boletos",
            "AbacatePay",
            "ERPs",
            "Sistemas de RH",
            "Sascar",
            "WhatsApp Cloud API (Meta)",
            "Evolution API"
          ],
          "practices": [
            "REST documentado com Swagger e OpenAPI",
            "Segurança com JWT e RBAC"
          ]
        },
        {
          "index": "07",
          "title": "IA e automação",
          "tag": "AI",
          "summary": "Agentes que tiram dúvidas e agem nos sistemas.",
          "items": [
            "Agentes de IA",
            "LLMs",
            "Gemini",
            "Z.ai",
            "Groq",
            "Claude Code",
            "Codex",
            "Skills",
            "Spec Driven Development",
            "Orca (orca.dev)"
          ],
          "practices": [
            "Crio e uso skills",
            "Trabalho com IDEs multiagente e spec driven development"
          ]
        },
        {
          "index": "08",
          "title": "Práticas",
          "tag": "Craft",
          "summary": "Da descoberta do produto ao suporte.",
          "items": [
            "Scrum",
            "Kanban",
            "Metodologias híbridas",
            "Clean Architecture",
            "SOLID",
            "Jest",
            "Vitest",
            "Playwright",
            "DevSecOps",
            "OpenAPI"
          ],
          "practices": [
            "Descoberta do produto e levantamento de requisitos",
            "Desenvolvimento, deploy e suporte",
            "Liderança técnica"
          ]
        }
      ]
    },
    "experience": {
      "label": "Trajetória",
      "heading": "Experiência",
      "lead": "Trabalho e formação, em ordem.",
      "metrics": [
        {
          "value": "2022",
          "label": "programando desde"
        },
        {
          "value": "Graduado",
          "label": "em Ciência da Computação"
        },
        {
          "value": "400+",
          "label": "usuários atendidos"
        }
      ],
      "items": [
        {
          "period": "MAI 2026 A HOJE",
          "badge": "Atual",
          "role": "Desenvolvedor Full Stack Jr",
          "org": "MH Gestão Empresarial | Braslog Transportes",
          "summary": "Arquitetura e manutenção de ecossistemas web e sistemas críticos.",
          "details": "ERP, sistemas logísticos, financeiros e de RH. React, TypeScript, Vue.js, Node.js, NestJS, Fastify, PostgreSQL e Prisma; DevOps com Docker, Redis, Grafana e Prometheus; liderança técnica, mobile, Python e IA."
        },
        {
          "period": "MAI 2026 A HOJE",
          "badge": "Atual",
          "role": "Desenvolvedor & CEO",
          "org": "Nur Racing",
          "summary": "Desenvolvimento e gestão de um servidor de corridas no FiveM.",
          "details": "Lua, Luau, Python, Shell, Vue.js, MariaDB."
        },
        {
          "period": "SET 2025 A MAI 2026",
          "badge": "Estágio",
          "role": "Estágio Full Stack",
          "org": "MH Gestão Empresarial",
          "summary": "Sistemas logísticos e dashboards interativos.",
          "details": "Sistemas logísticos e ERP, emissão de documentos fiscais e autenticação RBAC."
        },
        {
          "period": "2023 A 2026",
          "badge": "Graduado",
          "role": "Ciência da Computação",
          "org": "CEUB",
          "summary": "Algoritmos e arquitetura de sistemas.",
          "details": "Algoritmos, arquitetura de sistemas e metodologias ágeis."
        },
        {
          "period": "2022 A 2023",
          "badge": "Freelance",
          "role": "Freelancer & Editor",
          "org": "Independente",
          "summary": "Edição de vídeo e programação web.",
          "details": "Base em HTML, CSS, JavaScript e Python."
        }
      ]
    },
    "about": {
      "label": "Sobre",
      "hello1": "Olá, eu",
      "hello2": "sou o Raul",
      "portraitAlt": "Retrato de Raul Falluh",
      "capMouse": "Passe o mouse para mexer na tinta",
      "capTouchInk": "Toque na imagem",
      "capTouchDark": "Toque na imagem",
      "lead": "Desenvolvedor Full Stack especializado em ecossistemas de alta performance.",
      "side1": "Trabalho com boas práticas de desenvolvimento, estudo o UI/UX ideal para cada situação e entrego soluções que escalam.",
      "side2": "Foco atual: engenharia de software + IA, com agentes e automação inteligente.",
      "ctaStudio": "HRZ Studio",
      "ctaGithub": "GitHub",
      "ctaLinkedin": "LinkedIn",
      "ctaWhatsapp": "WhatsApp"
    },
    "formErrors": { "required": "Preencha este campo.", "email": "Digite um e-mail válido, como nome@empresa.com." },
    "wall": {
      "label": "Ao vivo",
      "heading": "Deixe uma marca",
      "lead": "Passou por aqui? Deixe um recado. Ele aparece na hora para quem estiver no site.",
      "onlineSingular": "pessoa online",
      "onlinePlural": "pessoas online",
      "visitsLabel": "visitas",
      "offlineLabel": "Presença ao vivo",
      "formAuthor": "Nome",
      "formAuthorPh": "Seu nome",
      "formRole": "O que você faz",
      "formRolePh": "Opcional",
      "formMessage": "Recado",
      "formMessagePh": "Escreva aqui",
      "sending": "Enviando",
      "submit": "Publicar",
      "success": "Publicado.",
      "empty": "Ainda sem recados.",
      "error": "Não consegui salvar o recado.",
      "welcome": "Que bom ter você aqui! Este mural é seu: deixe um oi, um feedback ou uma ideia de projeto."
    },
    "footer": {
      "backToTop": "Voltar ao topo",
      "title1": "Vamos",
      "title2": "conversar",
      "email": "E-mail",
      "copy": "Copiar",
      "copied": "Copiado",
      "copyOk": "E-mail copiado.",
      "copyFail": "Não consegui copiar.",
      "whatsapp": "WhatsApp",
      "open": "Abrir",
      "studio": "Studio",
      "profiles": "Perfis",
      "directBtn": "Mensagem",
      "hintMouse": "Mova o mouse na tinta",
      "hintTouch": "Toque na tinta"
    },
    "contactDrawer": {
      "label": "Contato",
      "heading": "Fale comigo",
      "lead": "Respondo por e-mail.",
      "name": "Nome",
      "namePh": "Seu nome",
      "email": "E-mail",
      "emailPh": "email@dominio.com",
      "subject": "Assunto",
      "subjectPh": "Sobre o quê?",
      "message": "Mensagem",
      "messagePh": "Olá Raul…",
      "ok": "Mensagem enviada.",
      "sending": "Enviando",
      "submit": "Enviar",
      "whatsappAlt": "WhatsApp"
    },
    "nav": {
      "work": "Projetos",
      "capabilities": "Quem sou",
      "experience": "Experiência",
      "about": "Sobre",
      "contact": "Contato",
      "skip": "Pular para o conteúdo",
      "menu": "Menu",
      "close": "Fechar",
      "darkMode": "Modo escuro"
    },
    "theme": {
      "aria": "Alternar tema",
      "toDark": "Modo noite",
      "toLight": "Modo claro"
    },
    "more": {
      "label": "Mais trabalhos",
      "heading": "Outros projetos",
      "lead": "Sites e ferramentas que também levam meu código.",
      "visit": "Visitar",
      "soon": "Link em breve",
      "tags": [
        "Site",
        "Estúdio",
        "Site institucional",
        "BMX",
        "Pizzaria",
        "Personal trainer",
        "Automotivo",
        "Ferramenta de PDF"
      ]
    }
  },
  "en": {
    "metaTitle": "Raul Falluh | Full Stack Developer",
    "loader": {
      "ink": "Compiling the portfolio",
      "dark": "Starting containers"
    },
    "hero": {
      "srTitle": "Raul Falluh, Full Stack developer",
      "roles": [
        [
          "FULL STACK",
          "DEVELOPER."
        ],
        [
          "CODE IN",
          "PRODUCTION."
        ],
        [
          "MOBILE",
          "APPS."
        ],
        [
          "DEVOPS &",
          "INFRA."
        ],
        [
          "SOFTWARE +",
          "AI."
        ]
      ],
      "whoLine1": "Raul Falluh",
      "whoLine2": "Computer Science · CEUB",
      "hintMouseInk": "Hover the windows · drag the laptop",
      "hintMouseDark": "Hover the windows · drag the laptop",
      "hintTouchInk": "Tap the windows",
      "hintTouchDark": "Tap the windows",
      "scroll": "Scroll"
    },
    "intro": {
      "statement": "I build scalable systems with the most current technologies on the market. I work across the whole process, from product discovery to deploy and support."
    },
    "work": {
      "label": "Work",
      "heading": "Selected work",
      "lead": "From the first requirement to deploy.",
      "hint": "Hover the image",
      "ctaDefault": "View project",
      "filters": [
        {
          "id": "all",
          "label": "All"
        },
        {
          "id": "fullstack",
          "label": "Full Stack"
        },
        {
          "id": "infra",
          "label": "Infra"
        },
        {
          "id": "integrations",
          "label": "Integrations"
        }
      ],
      "items": [
        {
          "id": "logistica",
          "name": "Wolfex",
          "role": "Full Stack Engineer and Tech Lead",
          "status": "In production",
          "line": "A complete logistics system where I worked on every front: from requirements analysis and the first line of code to deploy.",
          "cta": "View details",
          "image": "./images/projetos/wolfex.webp",
          "year": "2025 to now",
          "context": "MH Gestão Empresarial | Braslog",
          "highlights": [
            "Routines that took 15 minutes now take 8 seconds",
            "Alert automations",
            "Integration with banks, tax APIs, fleet monitoring and computer vision",
            "Complex integrations with a wide range of services",
            "More than 150 users served",
            "Role-based access control (RBAC)"
          ],
          "stack": [
            "React",
            "NestJS",
            "Prisma",
            "PostgreSQL",
            "Redis",
            "BullMQ",
            "MinIO",
            "Docker"
          ],
          "roles": [
            "fullstack",
            "integrations"
          ],
          "href": "https://mh.wolfex.com.br"
        },
        {
          "id": "infra",
          "name": "Maxfrio",
          "role": "Full Stack Developer",
          "status": "",
          "line": "Modernizing a pioneer air conditioning company in Brasília: website, brand and an AI work order system.",
          "cta": "View details",
          "image": "./images/projetos/maxfrio.webp",
          "year": "2026",
          "context": "MaxFrio Ar-Condicionado",
          "highlights": [
            "Landing page and brand manual",
            "In-house work order system with AI",
            "Technicians chat on WhatsApp with an AI that manages their schedule",
            "The office tracks the progress of every visit",
            "Tax invoices, bank slip generation and financial dashboard",
            "All through WhatsApp or the website"
          ],
          "stack": [
            "React",
            "TypeScript",
            "Tailwind",
            "GSAP",
            "NestJS",
            "TypeORM",
            "PostgreSQL",
            "Docker",
            "WhatsApp API",
            "Gemini"
          ],
          "roles": [
            "fullstack",
            "infra",
            "integrations"
          ],
          "href": "https://maxfriodf.com.br"
        },
        {
          "id": "nur",
          "name": "Nur Racing",
          "role": "Developer & CEO",
          "status": "Live",
          "line": "FiveM racing server, from code to management.",
          "cta": "View details",
          "image": "./images/projetos/nur.webp",
          "year": "2026 to now",
          "context": "Nur Racing",
          "highlights": [
            "Server development and administration",
            "3D modeling in Blender",
            "Ticket system and Discord bots"
          ],
          "stack": [
            "Lua",
            "Luau",
            "Python",
            "Shell",
            "Vue.js",
            "MariaDB",
            "Blender",
            "discord.py"
          ],
          "roles": [
            "fullstack",
            "infra"
          ],
          "href": "https://1harz.com/nur"
        },
        {
          "id": "hrz",
          "name": "Coisas de Garagem",
          "role": "Full Stack Developer",
          "status": "",
          "line": "A garage sale platform with QR codes, Pix payments and a mobile app.",
          "cta": "View details",
          "image": "./images/projetos/coisas-de-garagem.webp",
          "year": "2026",
          "context": "Coisas de Garagem",
          "highlights": [
            "Sellers list products with QR codes and track their sales",
            "Pix payments through AbacatePay",
            "Android app in Expo with QR code scanning by camera",
            "NestJS API with Swagger, rate limiting and Prometheus metrics",
            "Automated tests and continuous integration"
          ],
          "stack": [
            "React",
            "TypeScript",
            "Tailwind",
            "NestJS",
            "Prisma",
            "PostgreSQL",
            "React Native",
            "Expo",
            "MinIO"
          ],
          "roles": [
            "fullstack",
            "integrations"
          ],
          "href": "https://coisasdegaragem.com.br"
        }
      ],
      "drawer": {
        "close": "Close",
        "role": "Role",
        "context": "Context",
        "impact": "Highlights",
        "stack": "Stack",
        "visit": "Visit",
        "talk": "Talk about it"
      }
    },
    "band": [
      "React",
      "Vue.js",
      "TypeScript",
      "NestJS",
      "Python",
      "React Native",
      "PostgreSQL",
      "Docker",
      "Design System",
      "AI & Automation"
    ],
    "capabilities": {
      "label": "About me",
      "heading": "Who I am and what I build",
      "bio": [
        "My name is Raul Falluh. I hold a degree in Computer Science and have 3 years of experience in full stack development. Two things guide my life: God and Dedication.",
        "Outside technology, I am a car mechanics enthusiast and spend part of my time restoring classic cars and motorcycles. The hobby taught me persistence, attention to detail and the value of work done well. I am also passionate about Formula 1, karting and motocross."
      ],
      "groups": [
        {
          "index": "01",
          "title": "Frontend",
          "tag": "UI",
          "summary": "Interfaces, dashboards and design systems.",
          "items": [
            "React",
            "Vue.js",
            "TypeScript",
            "JavaScript",
            "Vite",
            "Tailwind",
            "Material UI",
            "Zustand",
            "React Hook Form",
            "Zod",
            "React Router",
            "Chart.js",
            "Recharts",
            "Leaflet",
            "GSAP",
            "Three.js",
            "React Three Fiber",
            "Framer Motion",
            "Figma"
          ],
          "practices": [
            "I build and roll out design systems",
            "I prototype in Figma before coding",
            "I study the right UI/UX for each situation"
          ]
        },
        {
          "index": "02",
          "title": "Backend",
          "tag": "API",
          "summary": "Node.js at the core, NestJS first.",
          "items": [
            "Node.js",
            "NestJS",
            "Fastify",
            "Prisma",
            "TypeORM",
            "BullMQ",
            "JWT",
            "Passport",
            "Python",
            "FastAPI",
            "Django",
            "Flask",
            "SQLAlchemy",
            "Alembic",
            "Pydantic",
            "Lua",
            "Luau",
            "Rust (learning)"
          ],
          "practices": [
            "Clean architecture and SOLID",
            "Authentication and role-based access control (RBAC)",
            "Queues for slow work, APIs documented with OpenAPI"
          ]
        },
        {
          "index": "03",
          "title": "Databases",
          "tag": "Data",
          "summary": "Modeling, caching, files and backups.",
          "items": [
            "PostgreSQL",
            "MariaDB",
            "SQLite",
            "Redis",
            "MinIO",
            "SeaweedFS",
            "Neon",
            "Supabase",
            "Databasus"
          ],
          "practices": [
            "Data modeling and versioned migrations",
            "Database backup routines"
          ]
        },
        {
          "index": "04",
          "title": "DevOps",
          "tag": "Infra",
          "summary": "Deploy, security and monitoring.",
          "items": [
            "Docker",
            "Docker Compose",
            "EasyPanel",
            "Linux",
            "Nginx",
            "GitHub Actions",
            "Gitleaks",
            "Semgrep",
            "Grype",
            "Grafana",
            "Prometheus",
            "Loki",
            "Git",
            "Vercel",
            "Render"
          ],
          "practices": [
            "CI/CD pipelines with lint, build and security audits",
            "Monitoring with metrics and logs"
          ]
        },
        {
          "index": "05",
          "title": "Mobile",
          "tag": "App",
          "summary": "Apps with Expo and React Native.",
          "items": [
            "React Native",
            "Expo",
            "EAS Build",
            "Capacitor",
            "Android Studio",
            "WebView",
            "Push notifications",
            "QR Code"
          ],
          "practices": [
            "From prototype to APK",
            "Native features such as camera and notifications"
          ]
        },
        {
          "index": "06",
          "title": "Integrations",
          "tag": "API",
          "summary": "Tax, banking, HR and messaging.",
          "items": [
            "CT-e",
            "MDF-e",
            "NF-e",
            "NFS-e",
            "SEFAZ",
            "Focus NFe",
            "CIOT",
            "Banco do Brasil",
            "Sicoob",
            "Pix",
            "Bank slips",
            "AbacatePay",
            "ERPs",
            "HR systems",
            "Sascar",
            "WhatsApp Cloud API (Meta)",
            "Evolution API"
          ],
          "practices": [
            "REST documented with Swagger and OpenAPI",
            "Secured with JWT and RBAC"
          ]
        },
        {
          "index": "07",
          "title": "AI and automation",
          "tag": "AI",
          "summary": "Agents that answer questions and act inside systems.",
          "items": [
            "AI agents",
            "LLMs",
            "Gemini",
            "Z.ai",
            "Groq",
            "Claude Code",
            "Codex",
            "Skills",
            "Spec Driven Development",
            "Orca (orca.dev)"
          ],
          "practices": [
            "I create and use skills",
            "I work with multi-agent IDEs and spec driven development"
          ]
        },
        {
          "index": "08",
          "title": "Practices",
          "tag": "Craft",
          "summary": "From product discovery to support.",
          "items": [
            "Scrum",
            "Kanban",
            "Hybrid methods",
            "Clean Architecture",
            "SOLID",
            "Jest",
            "Vitest",
            "Playwright",
            "DevSecOps",
            "OpenAPI"
          ],
          "practices": [
            "Product discovery and requirements gathering",
            "Development, deploy and support",
            "Technical leadership"
          ]
        }
      ]
    },
    "experience": {
      "label": "Trajectory",
      "heading": "Experience",
      "lead": "Work and education, in order.",
      "metrics": [
        {
          "value": "2022",
          "label": "coding since"
        },
        {
          "value": "Graduate",
          "label": "in Computer Science"
        },
        {
          "value": "400+",
          "label": "users served"
        }
      ],
      "items": [
        {
          "period": "MAY 2026 TO NOW",
          "badge": "Current",
          "role": "Junior Full Stack Developer",
          "org": "MH Gestão Empresarial | Braslog Transportes",
          "summary": "Architecting and maintaining web ecosystems and critical systems.",
          "details": "ERP, logistics, finance and HR systems. React, TypeScript, Vue.js, Node.js, NestJS, Fastify, PostgreSQL and Prisma; DevOps with Docker, Redis, Grafana and Prometheus; technical leadership, mobile, Python and AI."
        },
        {
          "period": "MAY 2026 TO NOW",
          "badge": "Current",
          "role": "Developer & CEO",
          "org": "Nur Racing",
          "summary": "Development and management of a FiveM racing server.",
          "details": "Lua, Luau, Python, Shell, Vue.js, MariaDB."
        },
        {
          "period": "SEP 2025 TO MAY 2026",
          "badge": "Internship",
          "role": "Full Stack Intern",
          "org": "MH Gestão Empresarial",
          "summary": "Logistics systems and interactive dashboards.",
          "details": "Logistics systems and ERP, fiscal document issuing and RBAC authentication."
        },
        {
          "period": "2023 TO 2026",
          "badge": "Degree",
          "role": "Computer Science",
          "org": "CEUB",
          "summary": "Algorithms and systems architecture.",
          "details": "Algorithms, systems architecture and agile methods."
        },
        {
          "period": "2022 TO 2023",
          "badge": "Freelance",
          "role": "Freelancer & Editor",
          "org": "Independent",
          "summary": "Video editing and web programming.",
          "details": "Foundations in HTML, CSS, JavaScript and Python."
        }
      ]
    },
    "about": {
      "label": "About",
      "hello1": "Hi, I",
      "hello2": "am Raul",
      "portraitAlt": "Portrait of Raul Falluh",
      "capMouse": "Hover to stir the ink",
      "capTouchInk": "Touch the image",
      "capTouchDark": "Touch the image",
      "lead": "Full Stack developer specializing in high-performance ecosystems.",
      "side1": "I follow good development practices, study the right UI/UX for each situation and deliver solutions that scale.",
      "side2": "Current focus: software engineering + AI, with agents and intelligent automation.",
      "ctaStudio": "HRZ Studio",
      "ctaGithub": "GitHub",
      "ctaLinkedin": "LinkedIn",
      "ctaWhatsapp": "WhatsApp"
    },
    "formErrors": { "required": "Please fill in this field.", "email": "Enter a valid email, like name@company.com." },
    "wall": {
      "label": "Live",
      "heading": "Leave a mark",
      "lead": "Stopping by? Leave a note. It shows up right away for anyone on the site.",
      "onlineSingular": "person online",
      "onlinePlural": "people online",
      "visitsLabel": "visits",
      "offlineLabel": "Live presence",
      "formAuthor": "Name",
      "formAuthorPh": "Your name",
      "formRole": "What you do",
      "formRolePh": "Optional",
      "formMessage": "Note",
      "formMessagePh": "Write here",
      "sending": "Sending",
      "submit": "Post",
      "success": "Posted.",
      "empty": "No notes yet.",
      "error": "Could not save your note.",
      "welcome": "Great to have you here! This wall is yours: leave a hello, some feedback or a project idea."
    },
    "footer": {
      "backToTop": "Back to top",
      "title1": "Let’s",
      "title2": "talk",
      "email": "E-mail",
      "copy": "Copy",
      "copied": "Copied",
      "copyOk": "Email copied.",
      "copyFail": "Could not copy.",
      "whatsapp": "WhatsApp",
      "open": "Open",
      "studio": "Studio",
      "profiles": "Profiles",
      "directBtn": "Message",
      "hintMouse": "Move over the ink",
      "hintTouch": "Touch the ink"
    },
    "contactDrawer": {
      "label": "Contact",
      "heading": "Get in touch",
      "lead": "I reply by email.",
      "name": "Name",
      "namePh": "Your name",
      "email": "E-mail",
      "emailPh": "email@dominio.com",
      "subject": "Subject",
      "subjectPh": "About what?",
      "message": "Message",
      "messagePh": "Hello Raul…",
      "ok": "Message sent.",
      "sending": "Sending",
      "submit": "Send",
      "whatsappAlt": "WhatsApp"
    },
    "nav": {
      "work": "Work",
      "capabilities": "Who I am",
      "experience": "Experience",
      "about": "About",
      "contact": "Contact",
      "skip": "Skip to content",
      "menu": "Menu",
      "close": "Close",
      "darkMode": "Dark mode"
    },
    "theme": {
      "aria": "Toggle theme",
      "toDark": "Night mode",
      "toLight": "Light mode"
    },
    "more": {
      "label": "More work",
      "heading": "Other projects",
      "lead": "Sites and tools that also carry my code.",
      "visit": "Visit",
      "soon": "Link coming soon",
      "tags": [
        "Website",
        "Studio",
        "Company website",
        "BMX",
        "Pizza place",
        "Personal trainer",
        "Automotive",
        "PDF tool"
      ]
    }
  }
};
