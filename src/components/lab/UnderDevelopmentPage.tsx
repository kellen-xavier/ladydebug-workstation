import message from "../../content/em-desenvolvimento.md" with { type: "text" };
import { pageHref } from "../../content/site";
import { PageLayout } from "../layout/PageLayout";
import { MarkdownContent } from "../shared/MarkdownContent";

export function UnderDevelopmentPage() {
  return (
    <PageLayout current="games">
      <section className="under-development">
        <div>
          <a className="back-link" href={pageHref.lab}>
            ← LadyDebug Lab
          </a>
          <MarkdownContent>{message}</MarkdownContent>
        </div>
      </section>
    </PageLayout>
  );
}
