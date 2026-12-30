import type { ShowcaseTheme } from "./hooks/useShowcaseTheme";
import type { WebsiteShowcaseCopy, WebsiteShowcaseData } from "./websiteShowcaseTypes";

function ThemeIcon() {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="ws-sun">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
      </g>
      <path className="ws-moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z" />
    </svg>
  );
}

export function WebsiteCoverSection({
  study,
  copy,
  theme,
  onToggleTheme,
}: {
  study: WebsiteShowcaseData;
  copy: WebsiteShowcaseCopy;
  theme: ShowcaseTheme;
  onToggleTheme: () => void;
}) {
  const themeButtonLabel = theme === "light" ? copy.themeDarkLabel : copy.themeLightLabel;

  return (
    <section className="ws-cover" data-ws-cover>
      {study.coverImage ? (
        <img src={study.coverImage} className="ws-sky" data-ws-cover-sky alt="" />
      ) : (
        <div className="ws-sky ws-sky--ambient" data-ws-cover-sky aria-hidden="true" />
      )}

      <div className="ws-topbar">
        <a className="ws-pill-link" href={study.backHref}>
          {study.backLabel}
        </a>
        <button
          type="button"
          className="ws-theme-toggle"
          aria-label={themeButtonLabel}
          title={themeButtonLabel}
          aria-pressed={theme === "dark"}
          onClick={onToggleTheme}
        >
          <ThemeIcon />
        </button>
      </div>

      <div className="ws-headline" data-ws-headline>
        <small>{study.category}</small>
        <h1>
          {study.titleLead}
          {study.titleEmphasis ? (
            <>
              <br />
              <em>{study.titleEmphasis}</em>
            </>
          ) : null}
        </h1>
        <p>{study.lead}</p>
      </div>

      <a
        className="ws-down"
        data-ws-down
        href={`#${study.summarySectionId}`}
        aria-label={copy.downAriaLabel}
      >
        ↓
      </a>
    </section>
  );
}
