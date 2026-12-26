import focusSource from "../content/focus-area.md" with { type: "text" };
import { pageHref } from "../content/site";
import { frontmatter, keyValue, sections } from "./contentFormat";

type FocusItem = {
  title: string;
  description: string;
};

function parseFocusArea(source: string) {
  const { meta, body } = frontmatter(source);
  const items: FocusItem[] = sections(body).map((section) => {
    const fields: Record<string, string> = {};
    for (const line of section.lines) {
      const { key, value } = keyValue(line);
      fields[key] = value;
    }
    return {
      title: section.heading,
      description: fields.descricao ?? "",
    };
  });
  return {
    eyebrow: meta.eyebrow ?? "",
    title: meta.title ?? "",
    intro: meta.intro ?? "",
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
      <div className="section-head">
        <div>
          {focusArea.eyebrow && <p className="eyebrow">{focusArea.eyebrow}</p>}
          <h2 id="focus-title">{focusArea.title}</h2>
        </div>
        {focusArea.intro && <p className="section-intro">{focusArea.intro}</p>}
      </div>
      <div className="focus-grid">
        {focusArea.items.map((item) => (
          <article className="card focus-card" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
      <div className="focus-links">
        <a className="text-link" href={pageHref.workflow}>
          {focusArea.workflowLink}
        </a>
        <a className="text-link" href={pageHref.pratica}>
          {focusArea.workLink}
        </a>
      </div>
    </section>
  );
}
