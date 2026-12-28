import botPlannerSource from "../../content/projetos/bot-planner.md" with { type: "text" };
import mySkillsSource from "../../content/projetos/my-skills.md" with { type: "text" };
import qaReadmeSource from "../../content/projetos/qa-readme.md" with { type: "text" };
import wikiProjectsSource from "../../content/projetos/wiki-projects.md" with { type: "text" };
import workstationSource from "../../content/projetos/workstation.md" with { type: "text" };
import type { ProjectCaseDetail } from "../case-study/caseStudyTypes";
import { parseProjectCaseMarkdown } from "../case-study/parseProjectCase";

const PROJECT_CASE_SOURCES: readonly (readonly [id: string, source: string])[] = [
  ["workstation", workstationSource],
  ["bot-planner", botPlannerSource],
  ["qa-readme", qaReadmeSource],
  ["wiki-projects", wikiProjectsSource],
  ["my-skills", mySkillsSource],
];

export function loadProjectCaseDetails(): ReadonlyMap<string, ProjectCaseDetail> {
  return new Map(
    PROJECT_CASE_SOURCES.map(([id, source]) => [id, parseProjectCaseMarkdown(source, id)]),
  );
}
