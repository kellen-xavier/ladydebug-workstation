import pixelDesk from "../assets/workstation-pixel.webp";
import presentation from "../content/apresentacao.md" with { type: "text" };
import { site } from "../content/site";
import { MarkdownContent } from "./MarkdownContent";

export function Hero() {
  const { primaryAction, secondaryAction } = site.hero;
  return (
    <section className="hero home-panel" id="inicio" aria-label="Início">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{site.hero.eyebrow}</p>
          <MarkdownContent part="title">{presentation}</MarkdownContent>
          <MarkdownContent
            part="body"
            components={{ p: ({ children }) => <p className="intro">{children}</p> }}
          >
            {presentation}
          </MarkdownContent>
          <div className="actions">
            <a className="button" href={primaryAction.href}>
              {primaryAction.label} <span aria-hidden="true">{primaryAction.arrow}</span>
            </a>
            <a className="button button--secondary" href={secondaryAction.href}>
              {secondaryAction.label} <span aria-hidden="true">{secondaryAction.arrow}</span>
            </a>
          </div>
          <p className="hero-term">{site.hero.tagline}</p>
        </div>
        <figure className="pixel-scene">
          <div className="windowbar" aria-hidden="true">
            <span className="dots">
              <i />
              <i />
              <i />
            </span>
            <span>{site.hero.windowTitle}</span>
            <span>▢</span>
          </div>
          <div className="pixel-scene-media">
            <img
              src={pixelDesk}
              width="1512"
              height="1040"
              alt={site.hero.imageAlt}
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <figcaption>
            {site.hero.imageCaption}{" "}
            <span className="cursor-block" aria-hidden="true">
              ▮
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
