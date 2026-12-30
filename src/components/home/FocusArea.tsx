import focusSource from "../../content/focus-area.md" with { type: "text" };
import { pageHref } from "../../content/site";
import { frontmatter, keyValue, sections } from "../shared/contentFormat";

type FocusItem = {
  number: string;
  title: string;
  subtitle: string;
  tags: string[];
  description: string;
};

function parseFocusArea(source: string) {
  const { meta, body } = frontmatter(source);
  const items: FocusItem[] = sections(body).map((section, index) => {
    const fields: Record<string, string> = {};
    for (const line of section.lines) {
      const { key, value } = keyValue(line);
      fields[key] = value;
    }
    return {
      number: fields.numero || String(index + 1).padStart(2, "0"),
      title: section.heading,
      subtitle: fields.subtitulo ?? "",
      tags: fields.tags ? fields.tags.split("|").map((tag) => tag.trim()) : [],
      description: fields.descricao ?? "",
    };
  });
  return {
    title: meta.title ?? "Focus Área",
    workflowLink: meta.workflowLink ?? "",
    workLink: meta.workLink ?? "",
    items,
  };
}

export const focusArea = parseFocusArea(focusSource);

export function FocusArea() {
  return (
    <section
      className="section home-panel focus-section"
      id="focus-area"
      aria-labelledby="focus-title"
    >
      <div className="section-head section-head--deck">
        <h2 id="focus-title">{focusArea.title}</h2>
      </div>
      <div className="focus-accordion">
        {focusArea.items.map((item) => (
          <details className="focus-item" key={item.title}>
            <summary>
              <span className="focus-num">{item.number}</span>
              <span className="focus-topic">
                <b>{item.title}</b>
                {item.subtitle && <small>{item.subtitle}</small>}
              </span>
              {item.tags.length > 0 && (
                <span className="focus-tags">
                  {item.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </span>
              )}
            </summary>
            <p>{item.description}</p>
          </details>
        ))}
      </div>
      <div className="focus-links">
        <a className="more-link" href={pageHref.workflow}>
          {focusArea.workflowLink.replace(/\s*→$/, "")}
        </a>
        <a className="more-link" href={pageHref.projetos}>
          {focusArea.workLink.replace(/\s*→$/, "")}
        </a>
      </div>
    </section>
  );
}
