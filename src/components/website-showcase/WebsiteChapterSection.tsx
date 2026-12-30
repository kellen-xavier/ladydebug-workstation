import { Fragment } from "react";
import { CaseActionLink } from "../case-study/CaseActionLink";
import { MarkdownContent } from "../shared/MarkdownContent";
import { ShotTrigger } from "./ShotTrigger";
import { WebsiteBreakSection } from "./WebsiteBreakSection";
import { WebsiteFindingCard } from "./WebsiteFindingCard";
import type {
  WebsiteComparisonGroup,
  WebsiteShowcaseCopy,
  WebsiteShowcaseData,
} from "./websiteShowcaseTypes";

function comparisonClassName(group: WebsiteComparisonGroup): string {
  if (group.shots.length === 1) return "ws-compare ws-compare--single";
  if (group.layout === "equal") return "ws-compare ws-compare--equal";
  return "ws-compare";
}

export function WebsiteChapterSection({
  study,
  copy,
  onOpenShot,
}: {
  study: WebsiteShowcaseData;
  copy: WebsiteShowcaseCopy;
  onOpenShot: (shotSrc: string, trigger: HTMLButtonElement) => void;
}) {
  return (
    <>
      {study.chapters.map((chapter, index) => {
        const isBand = index % 2 === 1;
        const showBreakAfter = index === 1 && Boolean(study.breakBanner || study.breakPhrase);

        return (
          <Fragment key={chapter.sectionId}>
            <section id={chapter.sectionId} className={isBand ? "ws-block ws-band" : "ws-block"}>
              <div className="ws-wrap">
                <small className="ws-observe">{chapter.eyebrow}</small>
                <h2 className="ws-observe">
                  {chapter.titleLead}
                  {chapter.titleMuted ? (
                    <>
                      <br />
                      <em>{chapter.titleMuted}</em>
                    </>
                  ) : null}
                </h2>

                {chapter.subtitle && <h3 className="ws-observe">{chapter.subtitle}</h3>}

                {chapter.introParagraphs.map((paragraph) => (
                  <div key={paragraph} className="ws-prose ws-observe">
                    <MarkdownContent>{paragraph}</MarkdownContent>
                  </div>
                ))}

                {chapter.columns && chapter.columns.length > 0 && (
                  <div className="ws-columns">
                    {chapter.columns.map((column) => (
                      <div key={column.title} className="ws-observe">
                        <h3>{column.title}</h3>
                        <p>{column.body}</p>
                        {column.link && (
                          <CaseActionLink action={column.link} className="ws-text-link" />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {chapter.quote && <blockquote className="ws-observe">{chapter.quote}</blockquote>}

                {chapter.closingParagraphs.map((paragraph) => (
                  <div key={paragraph} className="ws-prose ws-observe">
                    <MarkdownContent>{paragraph}</MarkdownContent>
                  </div>
                ))}

                {chapter.findings && chapter.findings.length > 0 && (
                  <div className="ws-findings">
                    {chapter.findings.map((finding, findingIndex) => (
                      <WebsiteFindingCard
                        key={finding.title}
                        finding={finding}
                        index={findingIndex}
                      />
                    ))}
                  </div>
                )}

                {chapter.comparisons?.map((group) => (
                  <div key={group.title} className="ws-comparison-group">
                    <h3 className="ws-observe">{group.title}</h3>
                    {group.body && <p className="ws-observe">{group.body}</p>}
                    <div className={comparisonClassName(group)}>
                      {group.shots.map((shot, shotIdx) => (
                        <figure key={shot.src} className="ws-observe">
                          <ShotTrigger
                            shot={shot}
                            zoomPrefix={copy.zoomPrefix}
                            className={
                              group.layout === "wide" && shotIdx === 1
                                ? "ws-shot ws-shot--cards"
                                : "ws-shot"
                            }
                            onOpenShot={onOpenShot}
                          />
                          {shot.caption && <figcaption>{shot.caption}</figcaption>}
                        </figure>
                      ))}
                    </div>
                  </div>
                ))}

                {chapter.note && <p className="ws-note">{chapter.note}</p>}

                {chapter.figure && (
                  <figure className="ws-closing-figure ws-observe">
                    <div className="ws-panel">
                      <ShotTrigger
                        shot={chapter.figure}
                        zoomPrefix={copy.zoomPrefix}
                        onOpenShot={onOpenShot}
                      />
                    </div>
                    {chapter.figure.caption && <figcaption>{chapter.figure.caption}</figcaption>}
                  </figure>
                )}
              </div>
            </section>

            {showBreakAfter && (
              <WebsiteBreakSection
                phrase={study.breakPhrase}
                coverImage={study.coverImage}
                breakBanner={study.breakBanner}
                copy={copy}
                onOpenShot={onOpenShot}
              />
            )}
          </Fragment>
        );
      })}
    </>
  );
}
