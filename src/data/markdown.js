// Currículo completo em Markdown (página /md). Sai dos mesmos textos do site;
// aqui ficam só os detalhes que o site não mostra.
import { CONTACT, COPY, OTHER_SITES } from './content.js';
import { AREAS } from '../components/story/areas.js';

const EXTRA = {
  pt: {
    title: 'Desenvolvedor Full Stack',
    labels: {
      city: 'Localização', email: 'E-mail', web: 'Currículo web',
      summary: 'Resumo', areas: 'Áreas de atuação', experience: 'Experiência profissional',
      company: 'Empresa', period: 'Período', projects: 'Projetos', role: 'Papel', context: 'Contexto',
      status: 'Situação', stack: 'Tecnologias', highlights: 'Destaques', others: 'Outros projetos',
      skills: 'Habilidades técnicas', tools: 'Ferramentas de gestão', education: 'Formação', course: 'Curso',
      school: 'Instituição', graduated: 'graduado', focus: 'Foco', languages: 'Idiomas', about: 'Sobre mim',
    },
    since: 'Programando desde',
    languages: ['Português: nativo', 'Inglês: avançado (fluente em leitura e escrita)'],
    // Por cargo, na chave "role" de experience.items
    experience: {
      'Estágio Full Stack': [
        'Desenvolvimento e manutenção de aplicações web com React, NestJS, Node.js e PostgreSQL',
        'Implementação e implantação completa de funcionalidades e correção de bugs em sistemas internos (TMS, WMS e ERP)',
        'Criação, otimização e integração de bancos de dados PostgreSQL',
        'Automações em Python',
        'Monitoramento com Grafana e Prometheus e conteinerização com Docker',
        'Liderança da equipe de estagiários e liderança no desenvolvimento de software',
        'Suporte técnico em projetos e hardware',
        'Gestão de tarefas com Git Projects, Asana e ClickUp',
      ],
      'Freelancer & Editor': [
        'Desenvolvimento de landing pages e sistemas personalizados',
        'Edição de vídeos de alta complexidade',
      ],
    },
    projects: ['MaxAgenda: agente de IA para empresa de ar-condicionado (React, Next.js e PostgreSQL)'],
  },
  en: {
    title: 'Full Stack Developer',
    labels: {
      city: 'Location', email: 'Email', web: 'Online resume',
      summary: 'Summary', areas: 'Areas of work', experience: 'Professional experience',
      company: 'Company', period: 'Period', projects: 'Projects', role: 'Role', context: 'Context',
      status: 'Status', stack: 'Technologies', highlights: 'Highlights', others: 'Other projects',
      skills: 'Technical skills', tools: 'Management tools', education: 'Education', course: 'Degree',
      school: 'Institution', graduated: 'graduated', focus: 'Focus', languages: 'Languages', about: 'About me',
    },
    since: 'Coding since',
    languages: ['Portuguese: native', 'English: advanced (fluent in reading and writing)'],
    experience: {
      'Full Stack Intern': [
        'Development and maintenance of web applications with React, NestJS, Node.js and PostgreSQL',
        'End-to-end implementation and deployment of features and bug fixing in internal systems (TMS, WMS and ERP)',
        'Creation, optimization and integration of PostgreSQL databases',
        'Automation with Python',
        'Monitoring with Grafana and Prometheus and containerization with Docker',
        'Led the intern team and led software development',
        'Technical support for projects and hardware',
        'Task management with Git Projects, Asana and ClickUp',
      ],
      'Freelancer & Editor': [
        'Development of landing pages and custom systems',
        'Highly complex video editing',
      ],
    },
    projects: ['MaxAgenda: AI agent for an air conditioning company (React, Next.js and PostgreSQL)'],
  },
};

const SITE = 'https://1harz.com/curriculo';
const MANAGEMENT = 'Git Projects, Asana, ClickUp';
// Tecnologias que o site não mostra, por grupo (na ordem de capabilities.groups)
const SKILLS = { '01': ['HTML', 'CSS', 'Bootstrap', 'Next.js'], '02': ['Bcrypt'] };

const bullets = (list) => list.map((t) => `- ${t}`).join('\n');
const period = (t) =>
  t
    .toLowerCase()
    .replace(/\b(jan|fev|feb|mar|abr|apr|mai|may|jun|jul|ago|aug|set|sep|out|oct|nov|dez|dec)\b/g, (m) => m[0].toUpperCase() + m.slice(1));

export function buildMarkdown(lang = 'pt') {
  const c = COPY[lang];
  const x = EXTRA[lang];
  const l = x.labels;
  const degree = c.experience.items.find((i) => i.org === 'CEUB');
  const jobs = c.experience.items.filter((i) => i !== degree);

  const out = [
    `# Raul Falluh | ${x.title}`,
    bullets([
      `${l.city}: ${CONTACT.city[lang]}`,
      `WhatsApp: ${CONTACT.whatsappDisplay} (${CONTACT.whatsappUrl})`,
      `${l.email}: ${CONTACT.email}`,
      `LinkedIn: ${CONTACT.linkedinUrl}`,
      `GitHub: ${CONTACT.githubUrl}`,
      `${l.web}: ${SITE}`,
      `HRZ Studio: ${CONTACT.hrzStudioUrl}`,
    ]),

    `## ${l.summary}`,
    c.about.lead,
    c.intro.statement,
    `${c.about.side1} ${c.about.side2}`,
    bullets(c.experience.metrics.map((m) => (/^\d{4}$/.test(m.value) ? `${x.since} ${m.value}` : `${m.value} ${m.label}`))),

    `## ${l.areas}`,
    bullets(AREAS.map((a) => `**${a[lang].tab}:** ${a[lang].desc}`)),

    `## ${l.experience}`,
    ...jobs.flatMap((j) => [
      `### ${j.role}`,
      bullets([`${l.company}: ${j.org}`, `${l.period}: ${period(j.period)}`]),
      j.summary,
      bullets([j.details.replace(/\.$/, ''), ...(x.experience[j.role] || [])]),
    ]),

    `## ${l.projects}`,
    ...c.work.items.flatMap((p) => [
      `### ${p.name}`,
      p.line,
      bullets([
        `${l.role}: ${p.role}`,
        `${l.context}: ${p.context}`,
        `${l.period}: ${p.year}`,
        ...(p.status ? [`${l.status}: ${p.status}`] : []),
        `Link: ${p.href}`,
        `${l.stack}: ${p.stack.join(', ')}`,
      ]),
      `**${l.highlights}**`,
      bullets(p.highlights),
    ]),
    `### ${l.others}`,
    bullets([...OTHER_SITES.map((s, i) => `${s.name} (${c.more.tags[i]}): ${s.url}`), ...x.projects]),

    `## ${l.skills}`,
    ...c.capabilities.groups.flatMap((g) => [
      `### ${g.title}`,
      g.summary,
      bullets([[...g.items, ...(SKILLS[g.index] || [])].join(', '), ...g.practices]),
    ]),
    `### ${l.tools}`,
    bullets([MANAGEMENT]),

    `## ${l.education}`,
    bullets([`${l.course}: ${degree.role}`, `${l.school}: ${degree.org}`, `${l.period}: ${period(degree.period)} (${l.graduated})`, `${l.focus}: ${degree.details.replace(/\.$/, '')}`]),

    `## ${l.languages}`,
    bullets(x.languages),

    `## ${l.about}`,
    ...c.capabilities.bio,
  ];
  return `${out.join('\n\n')}\n`;
}
