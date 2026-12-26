import labSource from "../../content/lab.md" with { type: "text" };
import { type PageId, pageHref } from "../../content/site";
import { PageLayout } from "../layout/PageLayout";
import { ClickSpark } from "../shared/ClickSpark";
import { frontmatter, keyValue, sections } from "../shared/contentFormat";
import { MiniWindowThumb, type ThumbColor } from "../shared/MiniWindowThumb";

type LabItem = {
  title: string;
  target: PageId;
  color: ThumbColor;
  file: string;
  preview: string[];
  description: string;
};

const validColors = new Set<ThumbColor>(["rose", "green", "sand", "plum"]);

function parseLab(source: string) {
  const { meta, body } = frontmatter(source);
  const items: LabItem[] = sections(body).map((section) => {
    const fields: Record<string, string> = {};
    for (const line of section.lines) {
      const { key, value } = keyValue(line);
      fields[key] = value;
    }
    const rawColor = (fields.cor ?? "rose") as ThumbColor;
    const target = (fields.destino as PageId) in pageHref ? (fields.destino as PageId) : "setup";
    return {
      title: section.heading,
      target,
      color: validColors.has(rawColor) ? rawColor : "rose",
      file: fields.arquivo ?? section.heading,
      preview: (fields.preview ?? "").split("|").map((line) => line.trim()),
      description: fields.descricao ?? "",
    };
  });
  return {
    backLabel: meta.backLabel ?? "← Voltar ao portfólio",
    eyebrow: meta.eyebrow ?? "LadyDebug Lab",
    title: meta.title ?? "Meu laboratório.",
    intro: meta.intro ?? "",
    exploreLabel: meta.exploreLabel ?? "Explorar →",
    items,
  };
}

export const lab = parseLab(labSource);

export function LabPage() {
  return (
    <PageLayout current="lab">
      <section className="lab-page">
        <a className="back-link" href={pageHref.home}>
          {lab.backLabel}
        </a>
        <div className="page-head page-head--compact">
          <p className="eyebrow">{lab.eyebrow}</p>
          <h1>{lab.title}</h1>
          <p className="section-intro">{lab.intro}</p>
        </div>
        <div className="lab-grid">
          {lab.items.map((item) => (
            <ClickSpark className="card lab-card" key={item.title}>
              <MiniWindowThumb color={item.color} file={item.file} preview={item.preview} />
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <a className="text-link" href={pageHref[item.target]}>
                {lab.exploreLabel}
              </a>
            </ClickSpark>
          ))}
        </div>
      </section>
    </PageLayout>
  );
}
