import { workCases } from "../../content/trabalhos";
import copy from "../../content/trabalhos.md" with { type: "text" };
import { useCaseStudySelection } from "../../hooks/useCaseStudyNavigation";
import { CaseStudyView } from "../case-study/CaseStudyView";
import { buildWorkCaseStudy } from "../case-study/caseStudyModel";
import type { CaseStudyData } from "../case-study/caseStudyTypes";
import { MarkdownContent } from "../shared/MarkdownContent";

const metadata = copy.match(/^---\n([\s\S]*?)\n---\n/);
if (!metadata) throw new Error("Missing work page metadata");
const labels = Object.fromEntries(
  (metadata[1] ?? "").split("\n").map((line) => {
    const separator = line.indexOf(":");
    return [line.slice(0, separator), line.slice(separator + 1).trim()];
  }),
);
const [introduction = "", method = ""] = copy
  .slice(metadata[0].length)
  .trim()
  .split(/\n(?=## )/, 2);

const WORK_HASH_PREFIXES = ["trabalhos/"] as const;

export function buildAllWorkStudies(): CaseStudyData[] {
  return workCases.map((work, index) =>
    buildWorkCaseStudy(work, { nextWork: workCases[(index + 1) % workCases.length] }),
  );
}

export function Work({
  titleAs: Title = "h2",
  selectedId,
}: {
  titleAs?: "h1" | "h2";
  selectedId?: string | null;
}) {
  const workStudies = buildAllWorkStudies();
  const internalSelected = useCaseStudySelection(buildAllWorkStudies, WORK_HASH_PREFIXES, {
    enabled: selectedId === undefined,
    resetScroll: "element",
    resetElementId: "pratica",
  });
  const activeId = selectedId !== undefined ? selectedId : internalSelected;

  return (
    <section className="practice" id="pratica">
      <div hidden={activeId !== null}>
        <div className="work-intro">
          <p className="eyebrow">{labels.eyebrow}</p>
          <MarkdownContent components={{ h1: ({ children }) => <Title>{children}</Title> }}>
            {introduction}
          </MarkdownContent>
        </div>
        <div className="work-grid">
          {workCases.map((work) => (
            <article className="work-item" key={work.id}>
              <a href={`#${work.id}`}>
                <div className="work-cover" aria-hidden="true">
                  <div className="work-cover-window">
                    <small>{work.stack}</small>
                    <MarkdownContent
                      part="title"
                      components={{ h1: ({ children }) => <strong>{children}</strong> }}
                    >
                      {work.content}
                    </MarkdownContent>
                    <span className="work-cover-lines" />
                  </div>
                </div>
                <div className="work-card-copy">
                  <MarkdownContent
                    part="title"
                    components={{ h1: ({ children }) => <h2>{children}</h2> }}
                  >
                    {work.content}
                  </MarkdownContent>
                  <p className="work-meta">
                    {work.stack} · {work.period}
                  </p>
                  <p className="work-summary">{work.summary}</p>
                  <span className="work-link-label">{labels.cardLink}</span>
                </div>
              </a>
            </article>
          ))}
        </div>
        <div className="work-method">
          <MarkdownContent>{method}</MarkdownContent>
        </div>
      </div>

      {workStudies.map((study) => (
        <CaseStudyView
          key={study.id}
          study={study}
          active={activeId === study.id}
          className="work-detail"
        />
      ))}
    </section>
  );
}
