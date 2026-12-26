import { useState } from "react";
import resumeSource from "../content/resumo.md" with { type: "text" };
import { links, pageHref } from "../content/site";
import { frontmatter } from "./contentFormat";
import { PageLayout } from "./PageLayout";

const { meta } = frontmatter(resumeSource);

export function ResumePage() {
  const [lang, setLang] = useState<"pt" | "en">("pt");
  const pdfUrl = lang === "pt" ? links.cvPt : links.cvEn;

  return (
    <PageLayout current="resumo">
      <section className="resume-page">
        <a className="back-link" href={pageHref.home}>
          {meta.backLabel || "← Início"}
        </a>
        <div className="page-head page-head--compact">
          <p className="eyebrow">{meta.eyebrow}</p>
          <h1>{meta.title}</h1>
          <p className="section-intro">{meta.intro}</p>
        </div>
        <div className="actions resume-actions">
          <button
            type="button"
            className="filter cv-choice"
            data-lang="pt"
            aria-pressed={lang === "pt"}
            onClick={() => setLang("pt")}
          >
            {meta.ptLabel || "Português"}
          </button>
          <button
            type="button"
            className="filter cv-choice"
            data-lang="en"
            aria-pressed={lang === "en"}
            onClick={() => setLang("en")}
          >
            {meta.enLabel || "English"}
          </button>
          <a id="cv-download" className="button" href={pdfUrl} download>
            {meta.openLabel || "Abrir PDF ↓"}
          </a>
        </div>
        <div className="pdfbox">
          <object
            className="pdf"
            id="cv-object"
            type="application/pdf"
            data={pdfUrl}
            aria-label={meta.title || "Currículo em PDF"}
          >
            <p className="pdf-fallback">{meta.fallback}</p>
          </object>
        </div>
      </section>
    </PageLayout>
  );
}
