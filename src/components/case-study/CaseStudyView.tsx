import { useEffect, useRef, useState } from "react";
import { CaseStudyEnding } from "./CaseStudyEnding";
import { CaseStudyHero } from "./CaseStudyHero";
import { CaseStudyStory } from "./CaseStudyStory";
import { CASE_STUDY_COPY } from "./caseStudyModel";
import type { CaseStudyCopy, CaseStudyData } from "./caseStudyTypes";

export { CaseNextStrip } from "./CaseStudyEnding";

export function CaseStudyView({
  study,
  active,
  className,
  copy = CASE_STUDY_COPY,
}: {
  study: CaseStudyData;
  active: boolean;
  className: string;
  copy?: CaseStudyCopy;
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

  return (
    <article ref={rootRef} className={`case-study ${className}`} id={study.id} hidden={!active}>
      <CaseStudyHero study={study} copy={copy} />
      <CaseStudyStory
        chapters={study.chapters}
        copy={copy}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />
      <CaseStudyEnding study={study} />
    </article>
  );
}
