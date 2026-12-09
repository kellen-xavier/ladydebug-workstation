import pixelDesk from "../assets/workstation-pixel.webp";
import presentation from "../content/apresentacao.md" with { type: "text" };
import { site } from "../content/site";
import { MarkdownContent } from "./MarkdownContent";

export function Hero() {
  return (
    <section className="hero">
      <div>
        <p className="eyebrow">{site.hero.eyebrow}</p>
        <MarkdownContent part="title">{presentation}</MarkdownContent>
        <MarkdownContent
          part="body"
          components={{ p: ({ children }) => <p className="intro">{children}</p> }}
        >
          {presentation}
        </MarkdownContent>
      </div>
      <figure className="pixel-scene">
        <img
          src={pixelDesk}
          width="1512"
          height="1040"
          alt={site.hero.imageAlt}
          fetchPriority="high"
          decoding="async"
        />
        <figcaption>{site.hero.imageCaption}</figcaption>
      </figure>
    </section>
  );
}
