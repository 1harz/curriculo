// Conteúdo das quatro áreas (cada uma é uma peça do computador). Edite aqui textos, cores e tecnologias.
export const AREAS = [
  {
    id: 'fullstack',
    colors: ['#2446d8', '#101f6e'],
    accent: '#9fb4ff',
    pt: { title: ['FULL', 'STACK'], tab: 'Full Stack', desc: 'Do banco de dados à interface, na web e no mobile: ERP e sistemas logísticos, financeiros e de RH.' },
    en: { title: ['FULL', 'STACK'], tab: 'Full Stack', desc: 'From database to interface, web and mobile: ERP, logistics, finance and HR systems.' },
    stack: ['React', 'TypeScript', 'Vue.js', 'Tailwind', 'Node.js', 'NestJS', 'PostgreSQL', 'Prisma', 'React Native'],
  },
  {
    id: 'infra',
    colors: ['#0b7a66', '#053b33'],
    accent: '#8ef0d4',
    pt: { title: ['DEVOPS', '& INFRA'], tab: 'DevOps', desc: 'Containers, CI/CD, segurança e observabilidade: o sistema precisa continuar de pé depois do push.' },
    en: { title: ['DEVOPS', '& INFRA'], tab: 'DevOps', desc: 'Containers, CI/CD, security and observability: the system has to stay up after the push.' },
    stack: ['Docker', 'EasyPanel', 'Linux', 'GitHub Actions', 'Gitleaks', 'Semgrep', 'Grype', 'Grafana', 'Prometheus'],
  },
  {
    id: 'integrations',
    colors: ['#c2410c', '#6e1d06'],
    accent: '#ffc7a3',
    pt: { title: ['INTEGRAÇÕES'], tab: 'Integrações', desc: 'Documentos fiscais, bancos, ERPs, sistemas de RH e WhatsApp, pela API oficial da Meta ou pela Evolution API.' },
    en: { title: ['INTEGRATIONS'], tab: 'Integrations', desc: 'Tax documents, banks, ERPs, HR systems and WhatsApp, through Meta\'s official API or Evolution API.' },
    stack: ['REST', 'Swagger', 'OpenAPI', 'JWT', 'RBAC', 'CT-e', 'NF-e', 'NFS-e', 'Banco do Brasil', 'Sicoob', 'ERPs', 'WhatsApp'],
  },
  {
    id: 'ai',
    colors: ['#6530c9', '#2b115f'],
    accent: '#d6bdff',
    pt: { title: ['IA &', 'AUTOMAÇÃO'], tab: 'IA', desc: 'Integro agentes de IA aos sistemas para tirar dúvidas ou executar ações, além de automações e LLMs dentro do produto.' },
    en: { title: ['AI &', 'AUTOMATION'], tab: 'AI', desc: 'I plug AI agents into systems to answer questions or take actions, plus automation and LLMs inside the product.' },
    stack: ['LLMs', 'Z.ai', 'Gemini', 'Claude Code', 'Codex', 'Skills', 'Spec Driven', 'Orca.dev', 'Python', 'Node.js'],
  },
];

// Vista explodida: cada peça do computador representa uma parte do trabalho
export const OVERVIEW = {
  pt: {
    title: ['POR', 'DENTRO'],
    tab: 'Visão geral',
    desc: 'Um sistema é como uma máquina: cada camada tem uma função, e eu trabalho em todas.',
    parts: [
      ['Frontend', ['React · Vue.js · TypeScript', 'Tailwind · Design System · Figma']],
      ['Integrações', ['Fiscais · Banco do Brasil · Sicoob', 'ERPs · Sistemas de RH · WhatsApp']],
      ['DevOps e qualidade', ['Docker · Grafana · Prometheus', 'CI/CD · Gitleaks · Semgrep · Grype', 'Lint · Build']],
      ['Backend', ['Node.js · NestJS · Prisma · OpenAPI', 'FastAPI · Django · Flask', 'SQLAlchemy · Alembic · Rust (estudando)', 'Clean Architecture · SOLID · Testes']],
      ['Dados', ['PostgreSQL · MariaDB · SQLite', 'Redis · MinIO · Databasus', 'Neon · Supabase']],
      ['Métodos', ['Scrum · Kanban · Híbridos']],
    ],
  },
  en: {
    title: ['UNDER', 'THE HOOD'],
    tab: 'Overview',
    desc: 'A system is like a machine: every layer has a job, and I work on all of them.',
    parts: [
      ['Frontend', ['React · Vue.js · TypeScript', 'Tailwind · Design System · Figma']],
      ['Integrations', ['Tax · Banco do Brasil · Sicoob', 'ERPs · HR systems · WhatsApp']],
      ['DevOps and quality', ['Docker · Grafana · Prometheus', 'CI/CD · Gitleaks · Semgrep · Grype', 'Lint · Build']],
      ['Backend', ['Node.js · NestJS · Prisma · OpenAPI', 'FastAPI · Django · Flask', 'SQLAlchemy · Alembic · Rust (learning)', 'Clean Architecture · SOLID · Testing']],
      ['Data', ['PostgreSQL · MariaDB · SQLite', 'Redis · MinIO · Databasus', 'Neon · Supabase']],
      ['Methods', ['Scrum · Kanban · Hybrid']],
    ],
  },
};
