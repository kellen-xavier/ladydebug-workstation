export const links = {
  github: "https://github.com/kellen-xavier",
  linkedin: "https://www.linkedin.com/in/kellen-xavier/",
  repositories: "https://github.com/kellen-xavier?tab=repositories",
  blog: "https://kellen-xavier.github.io/ladydebug.github.io/",
  cvPt: "./cv-kellen-xavier-pt-br.pdf",
  cvEn: "./cv-kellen-xavier-en.pdf",
  contactEmail: "kellenxaviier@gmail.com",
};

export type PageId =
  | "home"
  | "resumo"
  | "trajetoria"
  | "pratica"
  | "projetos"
  | "workflow"
  | "lab"
  | "setup"
  | "ferramentas"
  | "games"
  | "contato";

export const pageHref: Record<PageId, string> = {
  home: "./index.html",
  resumo: "./resumo.html",
  trajetoria: "./trajetoria.html",
  pratica: "./pratica.html",
  projetos: "./projetos-e-estudos.html",
  workflow: "./workflow.html",
  lab: "./lab.html",
  setup: "./setup.html",
  ferramentas: "./ferramentas.html",
  games: "./games.html",
  contato: "./contato.html",
};

export type NavigationItem = { label: string; href: string; page: PageId };
export type SocialLink = { id: "github" | "linkedin" | "blog"; label: string; href: string };

export const labPages: readonly PageId[] = ["lab", "setup", "ferramentas", "games"];

export const site = {
  brand: "ladydebug",
  skipLink: "Ir para o conteúdo",
  backToTopLabel: "Voltar ao topo",
  navigationLabel: "Navegação principal",
  menuLabel: "menu",
  navigation: [
    { label: "Início", href: pageHref.home, page: "home" },
    { label: "Resumo", href: pageHref.resumo, page: "resumo" },
    { label: "Projetos", href: pageHref.projetos, page: "projetos" },
  ] satisfies NavigationItem[],
  labTriggerLabel: "LadyDebug Lab ↗",
  labDialog: {
    eyebrow: "LadyDebug Lab",
    title: "Quer conhecer meu laboratório?",
    description:
      "Além do portfólio profissional, tenho um espaço para explorar ferramentas, setup, estudos e games.",
    enterLabel: "Entrar no Lab →",
    closeLabel: "Continuar no portfólio",
    dismissLabel: "Fechar",
  },
  socialLabel: "Redes",
  social: [
    { id: "github", label: "GitHub", href: links.github },
    { id: "linkedin", label: "LinkedIn", href: links.linkedin },
    { id: "blog", label: "Blog", href: links.blog },
  ] satisfies SocialLink[],
  hero: {
    eyebrow: "Bem-vindo à minha workstation",
    windowTitle: "ladydebug/workstation",
    imageAlt: "Estação de trabalho retrô em pixel art, com computador e caneca rosa",
    imageCaption: "~/workstation",
    tagline: "code · test · document · repeat",
    primaryAction: { href: "#sobre", label: "Sobre mim", arrow: "↘" },
    secondaryAction: { href: pageHref.contato, label: "Contato", arrow: "↗" },
  },
  about: {
    eyebrow: "readme.txt / Kellen Xavier",
    careerLink: { href: pageHref.trajetoria, label: "Ver trajetória completa →" },
    resumeLink: { href: pageHref.resumo, label: "Currículo ↓" },
  },
  footer: {
    author: "Kellen Xavier",
    taglines: ["code & tests"],
  },
  projectsPageLabel: "Ver todos os projetos →",
  projectCaseLabel: "Ver caso →",
  projectLinkLabel: "Ver repositório ↗",
  projectLinkAccessibleLabel: "Ver repositório",
};
