import { useCaseStudySelection } from "../../hooks/useCaseStudyNavigation";
import { CaseNextStrip } from "../case-study/CaseStudyView";
import { PageLayout } from "../layout/PageLayout";
import { buildAllWorkStudies, Work } from "./Work";

const WORK_HASH_PREFIXES = ["trabalhos/"] as const;

export function PracticePage() {
  const selectedId = useCaseStudySelection(buildAllWorkStudies, WORK_HASH_PREFIXES);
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
