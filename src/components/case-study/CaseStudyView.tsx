import { useEffect, useRef, useState } from "react";
import type { CaseAction } from "../../content/projetos";
import { ProjectArt } from "../projects/ProjectArt";
import { ExternalLink } from "../shared/ExternalLink";
import { MarkdownContent } from "../shared/MarkdownContent";
import { type CaseNextItem, type CaseStudyData, caseStudyCopy } from "./caseStudyModel";

function CaseActionLink({ action, className }: { action: CaseAction; className: string }) {
  if (action.external) {
    return (
      <ExternalLink className={className} href={action.href}>
        {action.label}
      </ExternalLink>
    );
  }
  return (
    <a className={className} href={action.href}>
      {action.label}
    </a>
  );
}

function PdfTopIcon() {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
    </svg>
  );
}

function PdfDocumentIcon() {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M5 2H14L19 7V22H5Z M14 2V7H19M8 12H16M8 16H16" />
    </svg>
  );
}

export function CaseStudyView({
  study,
  active,
  className,
}: {
  study: CaseStudyData;
  active: boolean;
  className: string;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const firstChapterId = study.chapters[0]?.sectionId ?? "";
  const [activeSection, setActiveSection] = useState<string>(firstChapterId);

  useEffect(() => {
    setActiveSection(firstChapterId);
  }, [firstChapterId]);

  useEffect(() => {
    if (!active) return;

    const updateActiveChapter = () => {
      const threshold = window.innerHeight * 0.4;
      let current = firstChapterId;
      for (const chapter of study.chapters) {
        const element = document.getElementById(chapter.sectionId);
        if (element && element.getBoundingClientRect().top < threshold) {
          current = chapter.sectionId;
        }
      }
      setActiveSection(current);
    };

    updateActiveChapter();
    window.addEventListener("scroll", updateActiveChapter, { passive: true });
    window.addEventListener("resize", updateActiveChapter, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActiveChapter);
      window.removeEventListener("resize", updateActiveChapter);
    };
  }, [active, firstChapterId, study.chapters]);

  useEffect(() => {
    if (!active) return;
    let previousStates: boolean[] = [];

    const onBeforePrint = () => {
      const panels = Array.from(rootRef.current?.querySelectorAll("details") ?? []);
      previousStates = panels.map((panel) => panel.open);
      for (const panel of panels) {
        panel.open = true;
      }
    };

    const onAfterPrint = () => {
      const panels = Array.from(rootRef.current?.querySelectorAll("details") ?? []);
      panels.forEach((panel, index) => {
        panel.open = previousStates[index] ?? false;
      });
    };

    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, [active]);

  const revealDemo = (demoId: string) => {
    const element = document.getElementById(demoId);
    if (!(element instanceof HTMLDetailsElement)) return;
    element.open = true;
    element.scrollIntoView();
    const summary = element.querySelector("summary");
    if (summary instanceof HTMLElement) {
      summary.focus({ preventScroll: true });
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <article ref={rootRef} className={`case-study ${className}`} id={study.id} hidden={!active}>
      <div className="case-row">
        <a className="case-back" href={study.backHref}>
          {study.backLabel}
        </a>
        <button type="button" className="case-pdf-trigger" onClick={handlePrint}>
          <PdfTopIcon />
          {caseStudyCopy.savePdfTopLabel}
        </button>
      </div>

      <section className="case-hero">
        <div className="case-hero-copy">
          <div className="case-label">{study.category}</div>
          <h1>
            {study.titleLead}
            {study.titleEmphasis ? <em>{study.titleEmphasis}</em> : null}
          </h1>
          <p className="case-lead">{study.lead}</p>
          {(study.primaryAction || study.secondaryAction) && (
            <div className="case-actions">
              {study.primaryAction && (
                <CaseActionLink
                  action={study.primaryAction}
                  className="case-btn case-btn--primary"
                />
              )}
              {study.secondaryAction && (
                <CaseActionLink action={study.secondaryAction} className="case-btn" />
              )}
            </div>
          )}
        </div>

        <div className="case-hero-media">
          {study.art ? (
            <ProjectArt kind={study.art} tint={study.tint} alt={study.artworkAlt} />
          ) : (
            <div className="case-fallback-cover" aria-hidden="true">
              <div className="work-cover-window">
                <small>{study.fallbackStack}</small>
                <strong>{study.fallbackTitle}</strong>
                <span className="work-cover-lines" />
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="case-overview" aria-labelledby={`${study.id}-overview-title`}>
        <h2 id={`${study.id}-overview-title`}>{caseStudyCopy.overviewHeading}</h2>
        <dl className="case-overview-list">
          {study.overview.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {study.metrics && study.metrics.length > 0 && (
        <div className="case-metrics">
          {study.metrics.map((metric) => (
            <div key={metric.label}>
              <b>{metric.value}</b>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>
      )}

      <div className="case-story">
        <aside className="case-toc" aria-label={caseStudyCopy.tocAriaLabel}>
          <b>{caseStudyCopy.tocHeading}</b>
          {study.chapters.map((chapter) => (
            <a
              key={chapter.sectionId}
              href={`#${chapter.sectionId}`}
              aria-current={activeSection === chapter.sectionId ? "location" : undefined}
              onClick={() => setActiveSection(chapter.sectionId)}
            >
              <span>{chapter.numberLabel}</span>
              <span>{chapter.tocLabel}</span>
            </a>
          ))}
        </aside>

        <div className="case-article">
          {study.chapters.map((chapter) => (
            <section key={chapter.sectionId} id={chapter.sectionId}>
              <small>{chapter.eyebrow}</small>
              <h2>{chapter.title}</h2>

              {chapter.provenanceSummary ? (
                <details className="provenance">
                  <summary>{chapter.provenanceSummary}</summary>
                  <MarkdownContent
                    components={{
                      blockquote: ({ children }) => <div className="case-limit">{children}</div>,
                    }}
                  >
                    {chapter.body}
                  </MarkdownContent>
                </details>
              ) : (
                <MarkdownContent
                  components={{
                    blockquote: ({ children }) => <div className="case-limit">{children}</div>,
                  }}
                >
                  {chapter.body}
                </MarkdownContent>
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
                    onClick={() => revealDemo(chapter.demo?.id ?? "")}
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

      <div className="case-end">
        <div className="case-actions">
          {study.endPrimaryAction && (
            <CaseActionLink
              action={study.endPrimaryAction}
              className="case-btn case-btn--primary"
            />
          )}
          <button type="button" className="case-btn" onClick={handlePrint}>
            <PdfDocumentIcon />
            {caseStudyCopy.savePdfEndLabel}
          </button>
        </div>
        <p className="case-end-meta">{study.endMeta}</p>
        <a className="case-btn case-end-back" href={study.backHref}>
          {study.backLabel}
        </a>
      </div>
    </article>
  );
}

export function CaseNextStrip({ next }: { next?: CaseNextItem }) {
  if (!next) return null;
  const content = (
    <div className="wrap case-next-inner">
      <small>{next.eyebrow}</small>
      <h2>{next.title}</h2>
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path d="M3 16H28M17 5L28 16L17 27" />
      </svg>
      <p>{next.description}</p>
    </div>
  );

  if (next.external) {
    return (
      <ExternalLink className="case-next" href={next.href}>
        {content}
      </ExternalLink>
    );
  }

  return (
    <a className="case-next" href={next.href}>
      {content}
    </a>
  );
}
