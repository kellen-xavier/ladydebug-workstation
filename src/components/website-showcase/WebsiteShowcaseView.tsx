import { useRef } from "react";
import { useShowcaseGallery } from "./hooks/useShowcaseGallery";
import { useShowcaseMotion } from "./hooks/useShowcaseMotion";
import { useShowcaseTheme } from "./hooks/useShowcaseTheme";
import { WEBSITE_SHOWCASE_COPY } from "./showcaseCopy";
import { WebsiteChapterSection } from "./WebsiteChapterSection";
import { WebsiteCoverSection } from "./WebsiteCoverSection";
import { WebsiteGalleryDialog } from "./WebsiteGalleryDialog";
import { WebsiteOverviewSection } from "./WebsiteOverviewSection";
import { WebsiteShowcaseCredits } from "./WebsiteShowcaseCredits";
import type { WebsiteShowcaseCopy, WebsiteShowcaseData } from "./websiteShowcaseTypes";

export function WebsiteShowcaseView({
  study,
  active,
  className,
  copy = WEBSITE_SHOWCASE_COPY,
}: {
  study: WebsiteShowcaseData;
  active: boolean;
  className: string;
  copy?: WebsiteShowcaseCopy;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const { theme, toggleTheme } = useShowcaseTheme();
  const { activeIndex, setActiveIndex, openShot, closeGallery } = useShowcaseGallery(
    study.galleryShots,
  );

  useShowcaseMotion(rootRef, active);

  return (
    <article
      ref={rootRef}
      className={`website-showcase ${theme === "dark" ? "is-dark" : "is-light"} ${className}`}
      data-theme={theme}
      id={study.id}
      hidden={!active}
    >
      <WebsiteCoverSection study={study} copy={copy} theme={theme} onToggleTheme={toggleTheme} />

      <WebsiteOverviewSection study={study} copy={copy} onOpenShot={openShot} />

      <WebsiteChapterSection study={study} copy={copy} onOpenShot={openShot} />

      <WebsiteShowcaseCredits study={study} />

      {active && study.galleryShots.length > 0 && (
        <WebsiteGalleryDialog
          shots={study.galleryShots}
          activeIndex={activeIndex}
          copy={copy}
          onNavigate={setActiveIndex}
          onClose={closeGallery}
        />
      )}
    </article>
  );
}
