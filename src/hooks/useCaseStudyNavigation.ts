import { useEffect, useRef, useState } from "react";
import { resolveStudyHash } from "../components/case-study/caseStudyModel";
import type { CaseStudyData } from "../components/case-study/caseStudyTypes";

/** Reveals an anchor target inside an active case study, opening it if it is a <details>. */
export function revealCaseTarget(targetId: string): void {
  const element = document.getElementById(targetId);
  if (!element) return;
  if (element instanceof HTMLDetailsElement) {
    element.open = true;
    element.scrollIntoView();
    const summary = element.querySelector("summary");
    if (summary instanceof HTMLElement) {
      summary.focus({ preventScroll: true });
    }
    return;
  }
  element.scrollIntoView();
}

/** Syncs the open case study with URL hash navigation across catalog and detail views. */
export function useCaseStudySelection(
  getStudies: () => readonly CaseStudyData[],
  prefixes: readonly string[],
  options: {
    enabled?: boolean;
    resetScroll?: "top" | "element";
    resetElementId?: string;
  } = {},
): string | null {
  const { enabled = true, resetScroll = "top", resetElementId } = options;
  const getStudiesRef = useRef(getStudies);
  const prefixesRef = useRef(prefixes);
  getStudiesRef.current = getStudies;
  prefixesRef.current = prefixes;

  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (!enabled || typeof window === "undefined") return null;
    return resolveStudyHash(window.location.hash, getStudiesRef.current(), prefixesRef.current)
      .studyId;
  });

  useEffect(() => {
    if (!enabled) return;

    const syncFromHash = () => {
      const { studyId, targetId } = resolveStudyHash(
        window.location.hash,
        getStudiesRef.current(),
        prefixesRef.current,
      );
      setSelectedId(studyId);
      requestAnimationFrame(() => {
        if (targetId) {
          revealCaseTarget(targetId);
        } else if (studyId) {
          window.scrollTo({ top: 0, behavior: "instant" });
        } else if (resetScroll === "element" && resetElementId) {
          document.getElementById(resetElementId)?.scrollIntoView();
        } else {
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      });
    };

    window.addEventListener("hashchange", syncFromHash);
    if (window.location.hash) syncFromHash();
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [enabled, resetElementId, resetScroll]);

  return selectedId;
}
