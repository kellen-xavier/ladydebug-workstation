import { ExternalLink } from "../shared/ExternalLink";
import type { CaseAction } from "./caseStudyTypes";

export function CaseActionLink({ action, className }: { action: CaseAction; className: string }) {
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
