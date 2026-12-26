import heroPortrait from "../../assets/kellen-e-veio.webp";
import presentation from "../../content/apresentacao.md" with { type: "text" };
import { site } from "../../content/site";
import { MarkdownContent } from "../shared/MarkdownContent";

export function Hero() {
  const { primaryAction, secondaryAction } = site.hero;
  return (
    <section className="hero home-panel" id="inicio" aria-label="Início">
      <div className="hero-grid">
        <div className="hero-copy">
          <MarkdownContent part="title">{presentation}</MarkdownContent>
          <MarkdownContent
            part="body"
            components={{ p: ({ children }) => <p className="intro">{children}</p> }}
          >
            {presentation}
          </MarkdownContent>
          <div className="actions">
            <a className="button button--pill" href={primaryAction.href}>
              {primaryAction.label}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 12h18m-6-6 6 6-6 6" />
              </svg>
            </a>
            <a className="button button--secondary button--pill" href={secondaryAction.href}>
              {secondaryAction.label}
            </a>
          </div>
        </div>
        <figure className="hero-portrait">
          <img src={heroPortrait} alt={site.hero.imageAlt} fetchPriority="high" decoding="async" />
        </figure>
      </div>
    </section>
  );
}
