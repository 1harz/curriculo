// Conteúdo das quatro áreas (cada uma é uma peça do computador). Edite aqui textos, cores e tecnologias.
export const AREAS = [
  {
    id: 'fullstack',
    colors: ['#2446d8', '#101f6e'],
    accent: '#9fb4ff',
    pt: { title: ['FULL', 'STACK'], tab: 'Full Stack', desc: 'Do banco de dados à interface: APIs tipadas, dashboards analíticos e sistemas ERP, TMS e WMS.' },
    en: { title: ['FULL', 'STACK'], tab: 'Full Stack', desc: 'From database to interface: typed APIs, analytical dashboards and ERP, TMS and WMS systems.' },
    stack: ['React', 'TypeScript', 'Vue.js', 'Node.js', 'NestJS', 'Fastify', 'PostgreSQL', 'Prisma'],
  },
  {
    id: 'infra',
    colors: ['#0b7a66', '#053b33'],
    accent: '#8ef0d4',
    pt: { title: ['DEVOPS', '& INFRA'], tab: 'DevOps', desc: 'Containers, cache, observabilidade e deploy: o sistema precisa continuar de pé depois do push.' },
    en: { title: ['DEVOPS', '& INFRA'], tab: 'DevOps', desc: 'Containers, cache, observability and deploys: the system has to stay up after the push.' },
    stack: ['Docker', 'Redis', 'Linux', 'Grafana', 'Prometheus', 'Vercel', 'Render', 'Neon'],
  },
  {
    id: 'integrations',
    colors: ['#c2410c', '#6e1d06'],
    accent: '#ffc7a3',
    pt: { title: ['APIs &', 'FISCAL'], tab: 'Integrações', desc: 'CT-e, NF-e, NFS-e e integrações REST documentadas, onde um erro trava caminhão no pátio.' },
    en: { title: ['APIs &', 'FISCAL'], tab: 'Integrations', desc: 'CT-e, NF-e, NFS-e and documented REST integrations, where one error stops a truck in the yard.' },
    stack: ['CT-e', 'NF-e', 'NFS-e', 'REST', 'Swagger', 'OpenAPI', 'JWT', 'RBAC'],
  },
  {
    id: 'ai',
    colors: ['#6530c9', '#2b115f'],
    accent: '#d6bdff',
    pt: { title: ['IA &', 'AUTOMAÇÃO'], tab: 'IA', desc: 'Foco atual: agentes de IA, automações em Python e LLMs dentro do produto.' },
    en: { title: ['AI &', 'AUTOMATION'], tab: 'AI', desc: 'Current focus: AI agents, Python automation and LLMs inside the product.' },
    stack: ['Python', 'Agentes de IA', 'LLMs', 'Automação', 'Node.js'],
  },
];

// Vista explodida: cada peça do computador representa uma parte do trabalho
export const OVERVIEW = {
  pt: {
    title: ['POR', 'DENTRO'],
    tab: 'Visão geral',
    desc: 'Um sistema é como uma máquina: cada camada tem uma função, e eu trabalho em todas.',
    parts: [['Tela', 'React · Vue.js'], ['Teclado', 'TypeScript · Python'], ['Refrigeração', 'Docker · Grafana'], ['Placa', 'APIs · CT-e / NF-e'], ['Energia', 'PostgreSQL · Redis'], ['Base', 'Linux']],
  },
  en: {
    title: ['UNDER', 'THE HOOD'],
    tab: 'Overview',
    desc: 'A system is like a machine: every layer has a job, and I work on all of them.',
    parts: [['Screen', 'React · Vue.js'], ['Keyboard', 'TypeScript · Python'], ['Cooling', 'Docker · Grafana'], ['Board', 'APIs · CT-e / NF-e'], ['Power', 'PostgreSQL · Redis'], ['Base', 'Linux']],
  },
};
