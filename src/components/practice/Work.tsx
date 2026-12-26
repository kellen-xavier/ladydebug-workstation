import { useEffect, useState } from "react";
import { workCases } from "../../content/trabalhos";
import copy from "../../content/trabalhos.md" with { type: "text" };
import { CaseStudyView } from "../case-study/CaseStudyView";
import {
  buildWorkCaseStudy,
  type CaseStudyData,
  resolveStudyHash,
} from "../case-study/caseStudyModel";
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

export function buildAllWorkStudies(): CaseStudyData[] {
  return workCases.map((work, index) =>
    buildWorkCaseStudy(work, workCases[(index + 1) % workCases.length]),
  );
}

function resolveInitialWorkSelection(studies: readonly CaseStudyData[]): string | null {
  if (typeof window === "undefined") return null;
  return resolveStudyHash(window.location.hash, studies, ["trabalhos/"]).studyId;
}

export function Work({
  titleAs: Title = "h2",
  selectedId,
}: {
  titleAs?: "h1" | "h2";
  selectedId?: string | null;
}) {
  const workStudies = buildAllWorkStudies();
  const [internalSelected, setInternalSelected] = useState<string | null>(() =>
    resolveInitialWorkSelection(workStudies),
  );
  const activeId = selectedId !== undefined ? selectedId : internalSelected;

  useEffect(() => {
    if (selectedId !== undefined) return;
    const syncFromHash = () => {
      const studies = buildAllWorkStudies();
      const { studyId, targetId } = resolveStudyHash(window.location.hash, studies, ["trabalhos/"]);
      setInternalSelected(studyId);
      requestAnimationFrame(() => {
        if (targetId) {
          document.getElementById(targetId)?.scrollIntoView();
        } else if (studyId) {
          window.scrollTo({ top: 0, behavior: "instant" });
        } else {
          document.getElementById("pratica")?.scrollIntoView();
        }
      });
    };
    window.addEventListener("hashchange", syncFromHash);
    if (window.location.hash) syncFromHash();
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [selectedId]);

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
