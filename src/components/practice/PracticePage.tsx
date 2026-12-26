import { useEffect, useState } from "react";
import { CaseNextStrip } from "../case-study/CaseStudyView";
import { resolveStudyHash } from "../case-study/caseStudyModel";
import { PageLayout } from "../layout/PageLayout";
import { buildAllWorkStudies, Work } from "./Work";

function resolveInitialSelected(): string | null {
  if (typeof window === "undefined") return null;
  return resolveStudyHash(window.location.hash, buildAllWorkStudies(), ["trabalhos/"]).studyId;
}

export function PracticePage() {
  const [selectedId, setSelectedId] = useState<string | null>(resolveInitialSelected);

  useEffect(() => {
    const syncFromHash = () => {
      const studies = buildAllWorkStudies();
      const { studyId, targetId } = resolveStudyHash(window.location.hash, studies, ["trabalhos/"]);
      setSelectedId(studyId);
      requestAnimationFrame(() => {
        if (targetId) {
          document.getElementById(targetId)?.scrollIntoView();
        } else if (studyId) {
          window.scrollTo({ top: 0, behavior: "instant" });
        } else {
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      });
    };
    window.addEventListener("hashchange", syncFromHash);
    if (window.location.hash) syncFromHash();
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const activeStudy = selectedId
    ? buildAllWorkStudies().find((study) => study.id === selectedId)
    : undefined;

  return (
    <PageLayout
      current="pratica"
      afterMain={activeStudy ? <CaseNextStrip next={activeStudy.next} /> : null}
    >
      <Work titleAs="h1" selectedId={selectedId} />
    </PageLayout>
  );
}
