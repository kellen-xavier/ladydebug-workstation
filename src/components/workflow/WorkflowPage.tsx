import remarkGfm from "remark-gfm";
import content from "../../content/fluxo-completo.md" with { type: "text" };
import { pageHref } from "../../content/site";
import { PageLayout } from "../layout/PageLayout";
import { MarkdownContent } from "../shared/MarkdownContent";
import { Workflow } from "./Workflow";

export function WorkflowPage() {
  return (
    <PageLayout current="workflow">
      <a className="back-link" href={`${pageHref.home}#focus-area`}>
        ← Focus Área
      </a>
      <Workflow showDetailsLink={false} headingLevel={1} />
      <article className="workflow-page">
        <MarkdownContent remarkPlugins={[remarkGfm]} components={{ h1: "h2", h2: "h3" }}>
          {content}
        </MarkdownContent>
      </article>
      <p className="page-note">
        <a className="text-link" href={pageHref.projetos}>
          Veja aplicações na prática →
        </a>
      </p>
    </PageLayout>
  );
}
