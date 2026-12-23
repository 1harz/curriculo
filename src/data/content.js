// Textos do site (PT/EN). Recriado a partir do currículo da branch main: revise antes de publicar.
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

export const COPY = {
  "pt": {
    "metaTitle": "Raul Falluh — Desenvolvedor Full Stack",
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
      "statement": "Construo sistemas que aguentam o dia a dia: do banco de dados à tela, do deploy ao monitoramento, com integrações fiscais que não podem falhar."
    },
    "work": {
      "label": "Projetos",
      "heading": "Projetos selecionados",
      "lead": "O que eu construo e mantenho.",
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
          "name": "Sistemas Logísticos",
          "role": "Full Stack",
          "status": "Em produção",
          "line": "ERP, TMS e WMS críticos, com documentos fiscais e dashboards.",
          "cta": "Ver detalhes",
          "image": "./images/work-wolfex.jpg",
          "year": "2025 — hoje",
          "context": "MH Gestão Empresarial | Braslog",
          "highlights": [
            "Emissão e processamento de CT-e, NF-e e NFS-e",
            "APIs REST documentadas com Swagger",
            "Autenticação com controle de acesso por perfil (RBAC)"
          ],
          "stack": [
            "React",
            "TypeScript",
            "NestJS",
            "Fastify",
            "PostgreSQL",
            "Prisma"
          ],
          "roles": [
            "fullstack",
            "integrations"
          ],
          "href": null
        },
        {
          "id": "infra",
          "name": "DevOps & Infra",
          "role": "DevOps",
          "status": "Em produção",
          "line": "Containers, observabilidade e deploys.",
          "cta": "Ver detalhes",
          "image": "./images/work-infra.jpg",
          "year": "2026",
          "context": "MH Gestão Empresarial",
          "highlights": [
            "Ambientes em Docker com Redis",
            "Monitoramento com Grafana e Prometheus",
            "Deploys em Vercel, Render e Neon"
          ],
          "stack": [
            "Docker",
            "Redis",
            "Grafana",
            "Prometheus",
            "Linux"
          ],
          "roles": [
            "infra"
          ],
          "href": null
        },
        {
          "id": "nur",
          "name": "Nur Racing",
          "role": "Desenvolvedor & CEO",
          "status": "No ar",
          "line": "Servidor de corridas no FiveM, do código à gestão.",
          "cta": "Ver detalhes",
          "image": "./images/work-nur.jpg",
          "year": "2026 — hoje",
          "context": "Nur Racing",
          "highlights": [
            "Desenvolvimento e administração do servidor"
          ],
          "stack": [
            "Lua",
            "Luau",
            "Python",
            "Shell",
            "Vue.js",
            "MariaDB"
          ],
          "roles": [
            "fullstack",
            "infra"
          ],
          "href": "https://1harz.com/nur"
        },
        {
          "id": "hrz",
          "name": "HRZ Studio",
          "role": "Fundador",
          "status": "Ativo",
          "line": "Estúdio próprio de desenvolvimento e experiências interativas.",
          "cta": "Ver detalhes",
          "image": "./images/work-hrz.jpg",
          "year": "2026",
          "context": "HRZ Studio",
          "highlights": [
            "Projetos web e experiências interativas"
          ],
          "stack": [
            "React",
            "Three.js",
            "GSAP"
          ],
          "roles": [
            "fullstack"
          ],
          "href": "https://1harz.com"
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
      "TypeScript",
      "Node.js",
      "NestJS",
      "PostgreSQL",
      "Docker",
      "Redis",
      "Swagger",
      "IA & Automação"
    ],
    "capabilities": {
      "label": "Competências",
      "heading": "O que eu faço",
      "lead": "Do front ao servidor.",
      "groups": [
        {
          "index": "01",
          "title": "Frontend",
          "tag": "UI",
          "summary": "Interfaces rápidas e dashboards.",
          "items": [
            "React",
            "TypeScript",
            "Vue.js",
            "Vite",
            "Tailwind",
            "Zustand",
            "Three.js",
            "GSAP"
          ]
        },
        {
          "index": "02",
          "title": "Backend",
          "tag": "API",
          "summary": "APIs, dados e segurança.",
          "items": [
            "Node.js",
            "NestJS",
            "Fastify",
            "PostgreSQL",
            "Prisma",
            "JWT",
            "Passport",
            "Swagger/OpenAPI"
          ]
        },
        {
          "index": "03",
          "title": "DevOps",
          "tag": "Infra",
          "summary": "Containers, cache e monitoramento.",
          "items": [
            "Docker",
            "Redis",
            "Grafana",
            "Prometheus",
            "Linux",
            "Git"
          ]
        },
        {
          "index": "04",
          "title": "Mobile",
          "tag": "App",
          "summary": "Apps híbridos.",
          "items": [
            "React Native",
            "Expo",
            "Capacitor",
            "Android Studio"
          ]
        },
        {
          "index": "05",
          "title": "Práticas",
          "tag": "Craft",
          "summary": "Código testável e fácil de manter.",
          "items": [
            "Clean Architecture",
            "SOLID",
            "Scrum/Agile",
            "UI/UX"
          ]
        }
      ]
    },
    "experience": {
      "label": "Trajetória",
      "heading": "Experiência",
      "lead": "Trabalho e formação.",
      "metrics": [
        {
          "value": "2021",
          "label": "programando desde"
        },
        {
          "value": "8º",
          "label": "semestre de Ciência da Computação"
        },
        {
          "value": "CT-e · NF-e",
          "label": "documentos fiscais em produção"
        }
      ],
      "items": [
        {
          "period": "MAI 2026 — PRESENTE",
          "badge": "Atual",
          "role": "Desenvolvedor Full Stack Jr",
          "org": "MH Gestão Empresarial | Braslog Transportes",
          "summary": "Arquitetura e manutenção de ecossistemas web e sistemas críticos.",
          "details": "ERP, TMS e WMS. React, TypeScript, Vue.js, Node.js, NestJS, Fastify, PostgreSQL e Prisma; DevOps com Docker, Redis, Grafana e Prometheus; liderança técnica, mobile, Python e IA."
        },
        {
          "period": "MAI 2026 — PRESENTE",
          "badge": "Atual",
          "role": "Desenvolvedor & CEO",
          "org": "Nur Racing",
          "summary": "Desenvolvimento e gestão de um servidor de corridas no FiveM.",
          "details": "Lua, Luau, Python, Shell, Vue.js, MariaDB."
        },
        {
          "period": "SET 2025 — MAI 2026",
          "badge": "Estágio",
          "role": "Estágio Full Stack",
          "org": "MH Gestão Empresarial",
          "summary": "Sistemas logísticos e dashboards interativos.",
          "details": "TMS, WMS e ERP, emissão de documentos fiscais e autenticação RBAC."
        },
        {
          "period": "2023 — PRESENTE",
          "badge": "Formação",
          "role": "Ciência da Computação",
          "org": "CEUB",
          "summary": "Algoritmos e arquitetura de sistemas.",
          "details": "Algoritmos, arquitetura de sistemas e metodologias ágeis (8º semestre)."
        },
        {
          "period": "2021 — 2023",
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
      "lead": "Estudante de Ciência da Computação e desenvolvedor Full Stack especializado em ecossistemas de alta performance.",
      "side1": "Trabalho com sistemas logísticos críticos, documentos fiscais (CT-e, NF-e, NFS-e), APIs REST e dashboards analíticos.",
      "side2": "Foco atual: engenharia de software + IA, com agentes e automação inteligente.",
      "ctaStudio": "HRZ Studio",
      "ctaGithub": "GitHub",
      "ctaLinkedin": "LinkedIn",
      "ctaWhatsapp": "WhatsApp"
    },
    "wall": {
      "label": "Ao vivo",
      "heading": "Deixe uma marca",
      "lead": "Um recado público para quem passar por aqui.",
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
      "empty": "Ainda sem recados."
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
      "capabilities": "Competências",
      "experience": "Experiência",
      "about": "Sobre",
      "contact": "Contato",
      "skip": "Pular para o conteúdo",
      "motion": "Animação",
      "menu": "Menu",
      "close": "Fechar",
      "animations": "Animações",
      "darkMode": "Modo escuro"
    },
    "theme": {
      "aria": "Alternar tema",
      "toDark": "Modo noite",
      "toLight": "Modo claro"
    }
  },
  "en": {
    "metaTitle": "Raul Falluh — Full Stack Developer",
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
      "statement": "I build systems that hold up day to day: from database to screen, from deploy to monitoring, with fiscal integrations that cannot fail."
    },
    "work": {
      "label": "Work",
      "heading": "Selected work",
      "lead": "What I build and maintain.",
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
          "name": "Logistics Systems",
          "role": "Full Stack",
          "status": "In production",
          "line": "Critical ERP, TMS and WMS with fiscal documents and dashboards.",
          "cta": "View details",
          "image": "./images/work-wolfex.jpg",
          "year": "2025 — now",
          "context": "MH Gestão Empresarial | Braslog",
          "highlights": [
            "CT-e, NF-e and NFS-e issuing and processing",
            "REST APIs documented with Swagger",
            "Role-based access control (RBAC)"
          ],
          "stack": [
            "React",
            "TypeScript",
            "NestJS",
            "Fastify",
            "PostgreSQL",
            "Prisma"
          ],
          "roles": [
            "fullstack",
            "integrations"
          ],
          "href": null
        },
        {
          "id": "infra",
          "name": "DevOps & Infra",
          "role": "DevOps",
          "status": "In production",
          "line": "Containers, observability and deploys.",
          "cta": "View details",
          "image": "./images/work-infra.jpg",
          "year": "2026",
          "context": "MH Gestão Empresarial",
          "highlights": [
            "Docker environments with Redis",
            "Monitoring with Grafana and Prometheus",
            "Deploys on Vercel, Render and Neon"
          ],
          "stack": [
            "Docker",
            "Redis",
            "Grafana",
            "Prometheus",
            "Linux"
          ],
          "roles": [
            "infra"
          ],
          "href": null
        },
        {
          "id": "nur",
          "name": "Nur Racing",
          "role": "Developer & CEO",
          "status": "Live",
          "line": "FiveM racing server, from code to management.",
          "cta": "View details",
          "image": "./images/work-nur.jpg",
          "year": "2026 — now",
          "context": "Nur Racing",
          "highlights": [
            "Server development and administration"
          ],
          "stack": [
            "Lua",
            "Luau",
            "Python",
            "Shell",
            "Vue.js",
            "MariaDB"
          ],
          "roles": [
            "fullstack",
            "infra"
          ],
          "href": "https://1harz.com/nur"
        },
        {
          "id": "hrz",
          "name": "HRZ Studio",
          "role": "Founder",
          "status": "Active",
          "line": "Own studio for development and interactive experiences.",
          "cta": "View details",
          "image": "./images/work-hrz.jpg",
          "year": "2026",
          "context": "HRZ Studio",
          "highlights": [
            "Web projects and interactive experiences"
          ],
          "stack": [
            "React",
            "Three.js",
            "GSAP"
          ],
          "roles": [
            "fullstack"
          ],
          "href": "https://1harz.com"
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
      "TypeScript",
      "Node.js",
      "NestJS",
      "PostgreSQL",
      "Docker",
      "Redis",
      "Swagger",
      "AI & Automation"
    ],
    "capabilities": {
      "label": "Capabilities",
      "heading": "What I do",
      "lead": "From front to server.",
      "groups": [
        {
          "index": "01",
          "title": "Frontend",
          "tag": "UI",
          "summary": "Fast interfaces and dashboards.",
          "items": [
            "React",
            "TypeScript",
            "Vue.js",
            "Vite",
            "Tailwind",
            "Zustand",
            "Three.js",
            "GSAP"
          ]
        },
        {
          "index": "02",
          "title": "Backend",
          "tag": "API",
          "summary": "APIs, data and security.",
          "items": [
            "Node.js",
            "NestJS",
            "Fastify",
            "PostgreSQL",
            "Prisma",
            "JWT",
            "Passport",
            "Swagger/OpenAPI"
          ]
        },
        {
          "index": "03",
          "title": "DevOps",
          "tag": "Infra",
          "summary": "Containers, cache and monitoring.",
          "items": [
            "Docker",
            "Redis",
            "Grafana",
            "Prometheus",
            "Linux",
            "Git"
          ]
        },
        {
          "index": "04",
          "title": "Mobile",
          "tag": "App",
          "summary": "Hybrid apps.",
          "items": [
            "React Native",
            "Expo",
            "Capacitor",
            "Android Studio"
          ]
        },
        {
          "index": "05",
          "title": "Practices",
          "tag": "Craft",
          "summary": "Testable, maintainable code.",
          "items": [
            "Clean Architecture",
            "SOLID",
            "Scrum/Agile",
            "UI/UX"
          ]
        }
      ]
    },
    "experience": {
      "label": "Trajectory",
      "heading": "Experience",
      "lead": "Work and education.",
      "metrics": [
        {
          "value": "2021",
          "label": "coding since"
        },
        {
          "value": "8th",
          "label": "semester of Computer Science"
        },
        {
          "value": "CT-e · NF-e",
          "label": "fiscal documents in production"
        }
      ],
      "items": [
        {
          "period": "MAY 2026 — PRESENT",
          "badge": "Current",
          "role": "Junior Full Stack Developer",
          "org": "MH Gestão Empresarial | Braslog Transportes",
          "summary": "Architecting and maintaining web ecosystems and critical systems.",
          "details": "ERP, TMS and WMS. React, TypeScript, Vue.js, Node.js, NestJS, Fastify, PostgreSQL and Prisma; DevOps with Docker, Redis, Grafana and Prometheus; technical leadership, mobile, Python and AI."
        },
        {
          "period": "MAY 2026 — PRESENT",
          "badge": "Current",
          "role": "Developer & CEO",
          "org": "Nur Racing",
          "summary": "Development and management of a FiveM racing server.",
          "details": "Lua, Luau, Python, Shell, Vue.js, MariaDB."
        },
        {
          "period": "SEP 2025 — MAY 2026",
          "badge": "Internship",
          "role": "Full Stack Intern",
          "org": "MH Gestão Empresarial",
          "summary": "Logistics systems and interactive dashboards.",
          "details": "TMS, WMS and ERP, fiscal document issuing and RBAC authentication."
        },
        {
          "period": "2023 — PRESENT",
          "badge": "Education",
          "role": "Computer Science",
          "org": "CEUB",
          "summary": "Algorithms and systems architecture.",
          "details": "Algorithms, systems architecture and agile methods (8th semester)."
        },
        {
          "period": "2021 — 2023",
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
      "lead": "Computer Science student and Full Stack developer specializing in high-performance ecosystems.",
      "side1": "I work on critical logistics systems, fiscal documents (CT-e, NF-e, NFS-e), REST APIs and analytical dashboards.",
      "side2": "Current focus: software engineering + AI, with agents and intelligent automation.",
      "ctaStudio": "HRZ Studio",
      "ctaGithub": "GitHub",
      "ctaLinkedin": "LinkedIn",
      "ctaWhatsapp": "WhatsApp"
    },
    "wall": {
      "label": "Live",
      "heading": "Leave a mark",
      "lead": "A public note for whoever passes by.",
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
      "empty": "No notes yet."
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
      "capabilities": "Skills",
      "experience": "Experience",
      "about": "About",
      "contact": "Contact",
      "skip": "Skip to content",
      "motion": "Motion",
      "menu": "Menu",
      "close": "Close",
      "animations": "Animations",
      "darkMode": "Dark mode"
    },
    "theme": {
      "aria": "Toggle theme",
      "toDark": "Night mode",
      "toLight": "Light mode"
    }
  }
};
