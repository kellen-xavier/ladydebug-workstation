import { revealCaseTarget } from "../../hooks/useCaseStudyNavigation";
import { MarkdownContent } from "../shared/MarkdownContent";
import { CaseActionLink } from "./CaseActionLink";
import type { CaseStudyChapter, CaseStudyCopy } from "./caseStudyTypes";

const markdownComponents = {
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <div className="case-limit">{children}</div>
  ),
};

export function CaseStudyStory({
  chapters,
  copy,
  activeSection,
  onSelectSection,
}: {
  chapters: readonly CaseStudyChapter[];
  copy: CaseStudyCopy;
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
}) {
  return (
    <div className="case-story">
      <aside className="case-toc" aria-label={copy.tocAriaLabel}>
        <b>{copy.tocHeading}</b>
        {chapters.map((chapter) => (
          <a
            key={chapter.sectionId}
            href={`#${chapter.sectionId}`}
            aria-current={activeSection === chapter.sectionId ? "location" : undefined}
            onClick={() => onSelectSection(chapter.sectionId)}
          >
            <span>{chapter.numberLabel}</span>
            <span>{chapter.tocLabel}</span>
          </a>
        ))}
      </aside>

      <div className="case-article">
        {chapters.map((chapter) => (
          <section key={chapter.sectionId} id={chapter.sectionId}>
            <small>{chapter.eyebrow}</small>
            <h2>{chapter.title}</h2>

            {chapter.provenanceSummary ? (
              <details className="provenance">
                <summary>{chapter.provenanceSummary}</summary>
                <MarkdownContent components={markdownComponents}>{chapter.body}</MarkdownContent>
              </details>
            ) : (
              <MarkdownContent components={markdownComponents}>{chapter.body}</MarkdownContent>
            )}

            {chapter.flow && chapter.flow.length > 0 && (
              <ol className="case-flow">
                {chapter.flow.map((step) => (
                  <li key={step.title}>
                    <div className="case-flow-box">
                      {step.title}
                      <span>{step.detail}</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {chapter.demo && (
              <div className="case-demo">
                <a
                  className="case-text-link"
                  href={`#${chapter.demo.id}`}
                  onClick={() => revealCaseTarget(chapter.demo?.id ?? "")}
                >
                  {chapter.demo.triggerLabel}
                </a>
                <details id={chapter.demo.id}>
                  <summary>{chapter.demo.summary}</summary>
                  {chapter.demo.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </details>
              </div>
            )}

            {chapter.panels && chapter.panels.length > 0 && (
              <div className="case-panels">
                {chapter.panelsHeading && <h3>{chapter.panelsHeading}</h3>}
                {chapter.panels.map((panel) => (
                  <details key={panel.summary} open={panel.defaultOpen}>
                    <summary>{panel.summary}</summary>
                    <MarkdownContent>{panel.body}</MarkdownContent>
                    {panel.link && (
                      <CaseActionLink action={panel.link} className="case-text-link" />
                    )}
                  </details>
                ))}
              </div>
            )}

            {chapter.link && <CaseActionLink action={chapter.link} className="case-text-link" />}
          </section>
        ))}
      </div>
    </div>
  );
}
