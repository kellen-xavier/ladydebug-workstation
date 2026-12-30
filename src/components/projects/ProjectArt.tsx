import type { CSSProperties } from "react";
import workstationPixel from "../../assets/workstation-pixel.webp";
import { parseMarkdownImage } from "../website-showcase/markdownPrimitives";

export type ProjectCover = {
  src: string;
  alt: string;
};

export type ProjectArtKind =
  | "workstation"
  | "bot"
  | "book"
  | "web"
  | "backend"
  | "mobile"
  | "site-web"
  | "cadastro"
  | "unity"
  | "wiki"
  | "skills";

const validProjectArts = new Set<string>([
  "workstation",
  "bot",
  "book",
  "web",
  "backend",
  "mobile",
  "site-web",
  "cadastro",
  "unity",
  "wiki",
  "skills",
]);

export function isProjectArtKind(value: string | undefined): value is ProjectArtKind {
  return value !== undefined && validProjectArts.has(value);
}

export function parseProjectCover(raw: string | undefined): ProjectCover | undefined {
  if (!raw) return undefined;
  const image = parseMarkdownImage(raw);
  return image ? { src: image.src, alt: image.alt } : undefined;
}

function YearBadge({ year }: { year?: string }) {
  return year ? <span className="project-year">{year}</span> : null;
}

export function ProjectArt({
  kind = "skills",
  cover,
  tint,
  year,
  alt = "",
}: {
  kind?: ProjectArtKind;
  cover?: ProjectCover;
  tint?: string;
  year?: string;
  alt?: string;
}) {
  const style = tint ? ({ "--tint": tint } as CSSProperties) : undefined;

  if (cover) {
    return (
      <div className="project-art project-art--cover" style={style}>
        <img src={cover.src} alt={cover.alt || alt} loading="lazy" decoding="async" />
        <YearBadge year={year} />
      </div>
    );
  }

  if (kind === "workstation") {
    return (
      <div className="project-art project-art--workstation">
        <img src={workstationPixel} alt={alt} loading="lazy" decoding="async" />
        <YearBadge year={year} />
      </div>
    );
  }

  if (kind === "bot") {
    return (
      <div className="project-art project-art--bot">
        <svg aria-hidden="true" viewBox="0 0 160 120">
          <g className="bot-body">
            <path d="M77 18h6v15h-6z" />
            <circle cx="80" cy="16" r="7" />
            <rect x="17" y="48" width="126" height="26" rx="9" />
            <rect x="29" y="29" width="102" height="64" rx="22" />
            <path d="M50 88v18l24-18" />
          </g>
          <rect className="bot-frame" x="37" y="36" width="86" height="49" rx="17" />
          <path
            className="bot-screen"
            d="M44 59q0-14 14-14h44q14 0 14 14v4q0 14-14 14H58q-14 0-14-14z"
          />
          <path className="bot-eyes" strokeWidth="8" d="M63 56v9m34-9v9" />
          <path className="bot-smile" strokeWidth="3" d="M75 65q5 6 10 0" />
        </svg>
        <YearBadge year={year} />
      </div>
    );
  }

  if (kind === "book") {
    return (
      <div className="project-art project-art--book">
        <svg aria-hidden="true" viewBox="0 0 160 120">
          <g transform="translate(80 60) rotate(-13) skewX(10) translate(-80 -60)">
            <rect className="book-shadow" x="41" y="15" width="83" height="100" rx="6" />
            <rect className="book-page-back" x="43" y="12" width="79" height="99" rx="5" />
            <rect className="book-page-front" x="43" y="9" width="79" height="99" rx="5" />
            <rect className="book-cover" x="39" y="5" width="83" height="99" rx="5" />
            <path className="book-spine" d="M48 5h3v99h-3z" />
            <text
              className="book-title"
              x="59"
              y="42"
              fontWeight="700"
              fontSize="30"
              letterSpacing="-2"
            >
              QA
            </text>
            <text
              className="book-subtitle"
              x="60"
              y="54"
              fontWeight="700"
              fontSize="8"
              letterSpacing="1"
            >
              README
            </text>
            <path
              className="book-lines"
              d="M61 69l3 3 5-6m-8 14 3 3 5-6m-8 14 3 3 5-6m6-18h34M75 81h24M75 92h29"
            />
          </g>
        </svg>
        <YearBadge year={year} />
      </div>
    );
  }

  if (kind === "web") {
    return (
      <div className="project-art project-art--tinted" style={style}>
        <svg aria-hidden="true" viewBox="0 0 160 120">
          <rect x="25" y="17" width="110" height="72" rx="8" fill="#333" />
          <rect x="31" y="23" width="98" height="58" rx="4" fill="#adc5f9" />
          <rect x="38" y="29" width="84" height="46" rx="3" fill="#fff" />
          <path fill="#5565a5" d="M38 29h84v10H38zM43 44h17v26H43zM65 45h50v8H65zM65 58h34v6H65z" />
          <path fill="#333" d="M70 88h20l5 10h10v4H55v-4h10z" />
        </svg>
        <YearBadge year={year} />
      </div>
    );
  }

  if (kind === "backend") {
    return (
      <div className="project-art project-art--tinted" style={style}>
        <svg aria-hidden="true" viewBox="0 0 160 120">
          {[0, 27, 54].map((offset) => (
            <g key={offset} transform={`translate(0 ${offset})`}>
              <rect x="34" y="17" width="92" height="23" rx="5" fill="#4a355c" />
              <rect x="35" y="16" width="90" height="18" rx="5" fill="#8866b4" />
              <circle cx="46" cy="25" r="3" fill="#fff" />
              <path stroke="#392754" strokeWidth="4" d="M65 25h47" />
            </g>
          ))}
        </svg>
        <YearBadge year={year} />
      </div>
    );
  }

  if (kind === "mobile") {
    return (
      <div className="project-art project-art--tinted" style={style}>
        <svg aria-hidden="true" viewBox="0 0 160 120">
          <g transform="rotate(12 80 60)">
            <rect x="53" y="10" width="54" height="100" rx="9" fill="#333" />
            <rect x="57" y="15" width="46" height="89" rx="6" fill="#e5f4ef" />
            <path fill="none" stroke="#4caa9f" strokeWidth="6" d="M64 87l16-14 15 7M65 27h29" />
            <circle cx="80" cy="51" r="15" fill="#237a71" />
            <text x="74" y="58" fill="#fff" fontSize="19" fontWeight="700">
              P
            </text>
          </g>
        </svg>
        <YearBadge year={year} />
      </div>
    );
  }

  if (kind === "site-web") {
    return (
      <div className="project-art project-art--tinted" style={style}>
        <svg aria-hidden="true" viewBox="0 0 160 120">
          <path d="M21 97h118v6H21z" fill="#855344" />
          <path fill="#fff4dc" d="M34 34h92v63H34z" />
          <path fill="#b45639" d="M25 35L80 9l55 26zM30 39h100v6H30zM30 91h100v6H30z" />
          <path fill="#c78b67" d="M37 46h8v45h-8z" />
          <path fill="#c78b67" d="M56 46h8v45h-8z" />
          <path fill="#c78b67" d="M75 46h8v45h-8z" />
          <path fill="#c78b67" d="M94 46h8v45h-8z" />
          <path fill="#c78b67" d="M113 46h8v45h-8z" />
        </svg>
        <YearBadge year={year} />
      </div>
    );
  }

  if (kind === "cadastro") {
    return (
      <div className="project-art project-art--tinted" style={style}>
        <svg aria-hidden="true" viewBox="0 0 160 120">
          <g transform="rotate(-10 80 55)">
            <rect x="30" y="23" width="100" height="70" rx="8" fill="#347fac" />
            <rect x="30" y="22" width="100" height="65" rx="7" fill="#fbfeff" />
            <circle cx="56" cy="45" r="10" fill="#7298bf" />
            <path fill="#7298bf" d="M40 72q16-30 32 0z" />
            <path stroke="#386693" strokeWidth="5" d="M82 42h32M82 54h26M82 66h19" />
          </g>
          <circle cx="117" cy="82" r="18" fill="#388660" />
          <path fill="none" stroke="#fff" strokeWidth="5" d="M109 82l6 6 11-13" />
        </svg>
        <YearBadge year={year} />
      </div>
    );
  }

  if (kind === "unity") {
    return (
      <div className="project-art project-art--tinted" style={style}>
        <svg aria-hidden="true" viewBox="0 0 160 120">
          <path
            d="M43 33q-19 2-27 51-2 29 25 12l19-17h40l19 17q27 17 25-12-8-49-27-51z"
            fill="#393250"
          />
          <rect x="33" y="28" width="94" height="47" rx="21" fill="#655c90" />
          <path stroke="#fff" strokeWidth="7" d="M45 51h22M56 40v22" />
          <circle cx="105" cy="44" r="6" fill="#ffacae" />
          <circle cx="115" cy="57" r="6" fill="#ffcd66" />
        </svg>
        <YearBadge year={year} />
      </div>
    );
  }

  if (kind === "wiki") {
    return (
      <div className="project-art project-art--tinted" style={style}>
        <svg aria-hidden="true" viewBox="0 0 160 120">
          <g transform="translate(32 22)">
            <rect width="21" height="78" rx="3" fill="#9b344f" />
            <path stroke="#ffedd9" strokeWidth="3" d="M4 9h13M4 15h13M4 67h13" />
          </g>
          <g transform="translate(55 20)">
            <rect width="21" height="78" rx="3" fill="#773360" />
            <path stroke="#ffedd9" strokeWidth="3" d="M4 9h13M4 15h13M4 67h13" />
          </g>
          <g transform="translate(78 23)">
            <rect width="21" height="78" rx="3" fill="#c46279" />
            <path stroke="#ffedd9" strokeWidth="3" d="M4 9h13M4 15h13M4 67h13" />
          </g>
          <g transform="translate(108 21) rotate(-17 10 38)">
            <rect width="21" height="78" rx="3" fill="#603955" />
            <path stroke="#ffedd9" strokeWidth="3" d="M4 9h13M4 15h13M4 67h13" />
          </g>
        </svg>
        <YearBadge year={year} />
      </div>
    );
  }

  return (
    <div className="project-art project-art--tinted" style={style}>
      <svg aria-hidden="true" viewBox="0 0 160 120">
        <rect x="23" y="22" width="114" height="78" rx="9" fill="#1c1837" />
        <rect x="23" y="19" width="114" height="15" rx="6" fill="#646499" />
        <circle cx="34" cy="26" r="3" fill="#dddfff" />
        <circle cx="44" cy="26" r="3" fill="#dddfff" />
        <circle cx="54" cy="26" r="3" fill="#dddfff" />
        <path fill="none" stroke="#dbb4ff" strokeWidth="7" d="M47 50l17 15-17 15M75 80h30" />
      </svg>
      <YearBadge year={year} />
    </div>
  );
}
