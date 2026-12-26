import { links } from "./site";

export type ResumeLanguage = "pt-BR" | "en";

export type ResumeSkill = {
  label: string;
  items: string;
};

export type ResumeExperience = {
  role: string;
  period: string;
  organization: string;
  bullets: string[];
};

export type ResumeEducation = {
  degree: string;
  institution: string;
};

export type ResumeCopy = {
  name: string;
  roleTitle: string;
  location: string;
  portfolioLabel: string;
  summaryTitle: string;
  summary: string;
  skillsTitle: string;
  skills: ResumeSkill[];
  experienceTitle: string;
  experiences: ResumeExperience[];
  educationTitle: string;
  education: ResumeEducation[];
  themeAriaLabel: string;
  pdfLabel: string;
  pdfAriaLabel: string;
  pdfHref: string;
  pdfDownloadName: string;
};

export const resumeContent: Record<ResumeLanguage, ResumeCopy> = {
  "pt-BR": {
    name: "Kellen Xavier",
    roleTitle: "Engenharia de Software · Qualidade de Software",
    location: "RS, Brasil",
    portfolioLabel: "Portfólio",
    summaryTitle: "Perfil profissional",
    summary:
      "Desenvolvo aplicações web e mobile e testo as APIs que conectam esses sistemas. Comecei em tecnologia em 2018, passei por suporte e desenvolvimento frontend e, em 2021, entrei na área de QA. Hoje implemento funcionalidades, investigo falhas de integração e automatizo testes.",
    skillsTitle: "Competências",
    skills: [
      {
        label: "Desenvolvimento",
        items: "TypeScript, JavaScript, Vue.js, React Native, C#/.NET, Java, Spring Boot.",
      },
      {
        label: "Automação de testes",
        items: "Playwright, Selenium WebDriver, Cucumber, Jest, Detox, NUnit.",
      },
      {
        label: "Engenharia de qualidade",
        items: "Testes de API, contratos HTTP, testes de ponta a ponta, SQL e CI/CD.",
      },
    ],
    experienceTitle: "Experiência profissional",
    experiences: [
      {
        role: "Engenheira de Software",
        period: "08/2021 – Atual",
        organization: "Atuação independente",
        bullets: [
          "Implementei validação fiscal compartilhada entre formulários de cadastro, com bloqueio de envios duplicados e descarte de respostas desatualizadas.",
          "Configurei Jest e Detox para um aplicativo de pagamentos no Android. Comparei o saldo da interface com os dados da API antes e depois das transações.",
          "Extraí regras de validação legadas para um módulo .NET reutilizável por país e tipo de titular.",
        ],
      },
      {
        role: "Analista de Testes / Quality Engineer",
        period: "07/2022 – 08/2026",
        organization: "DBServer",
        bullets: [
          "Planejei e executei testes web, mobile e de API, desde o refinamento dos requisitos até a validação das releases.",
          "Mantive testes em Java e Selenium e participei da migração para TypeScript e Playwright.",
          "Investiguei falhas com consultas SQL e conduzi mentorias na comunidade interna de qualidade.",
        ],
      },
      {
        role: "Analista de Testes / QA",
        period: "06/2021 – 01/2023",
        organization: "Vortigo Digital",
        bullets: [
          "Elaborei planos e cenários de teste, acompanhei defeitos e investiguei falhas de aplicativos em equipes Scrum e Kanban.",
        ],
      },
    ],
    educationTitle: "Formação acadêmica",
    education: [
      { degree: "Pós-graduação em Engenharia de Software", institution: "Unisinos" },
      { degree: "Tecnólogo em Análise e Desenvolvimento de Sistemas", institution: "UNINTER" },
    ],
    themeAriaLabel: "Alternar fundo claro e escuro",
    pdfLabel: "PDF",
    pdfAriaLabel: "Baixar currículo em PDF",
    pdfHref: links.cvPt,
    pdfDownloadName: "Kellen-Xavier-pt-BR.pdf",
  },
  en: {
    name: "Kellen Xavier",
    roleTitle: "Software Engineering · Quality Assurance",
    location: "RS, Brazil",
    portfolioLabel: "Portfolio",
    summaryTitle: "Summary",
    summary:
      "I work on web and mobile applications and the APIs that connect them. I started in tech in 2018, working in support and frontend development before moving into QA in 2021. Today I build features, investigate integration failures and automate tests.",
    skillsTitle: "Skills",
    skills: [
      {
        label: "Development",
        items: "TypeScript, JavaScript, Vue.js, React Native, C#/.NET, Java, Spring Boot.",
      },
      {
        label: "Test automation",
        items: "Playwright, Selenium WebDriver, Cucumber, Jest, Detox, NUnit.",
      },
      {
        label: "Quality engineering",
        items: "API testing, HTTP contracts, end-to-end testing, SQL and CI/CD.",
      },
    ],
    experienceTitle: "Experience",
    experiences: [
      {
        role: "Software Engineer",
        period: "08/2021 – Present",
        organization: "Independent contractor",
        bullets: [
          "Built shared tax ID validation for registration forms, preventing duplicate submissions and ignoring stale responses.",
          "Set up Jest and Detox for an Android payments app and compared on-screen balances with API data before and after transactions.",
          "Extracted legacy validation rules into a reusable .NET module organized by country and account holder type.",
        ],
      },
      {
        role: "Test Analyst / Quality Engineer",
        period: "07/2022 – 08/2026",
        organization: "DBServer",
        bullets: [
          "Planned and ran web, mobile and API tests from requirements refinement through release validation.",
          "Maintained Java and Selenium tests and contributed to the transition to TypeScript and Playwright.",
          "Investigated defects with SQL queries and mentored colleagues in the internal QA community.",
        ],
      },
      {
        role: "QA Analyst",
        period: "06/2021 – 01/2023",
        organization: "Vortigo Digital",
        bullets: [
          "Wrote test plans and scenarios, tracked defects and investigated application crashes with Scrum and Kanban teams.",
        ],
      },
    ],
    educationTitle: "Education",
    education: [
      { degree: "Postgraduate degree in Software Engineering", institution: "Unisinos" },
      { degree: "Technology degree in Systems Analysis and Development", institution: "UNINTER" },
    ],
    themeAriaLabel: "Toggle background",
    pdfLabel: "PDF",
    pdfAriaLabel: "Download résumé as PDF",
    pdfHref: links.cvEn,
    pdfDownloadName: "Kellen-Xavier-en.pdf",
  },
};
