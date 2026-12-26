import { useEffect, useState } from "react";
import { type ResumeLanguage, resumeContent } from "../../content/resumo";
import { links, pageHref } from "../../content/site";
import { PageLayout } from "../layout/PageLayout";
import { ExternalLink } from "../shared/ExternalLink";

export function ResumePage() {
  const [lang, setLang] = useState<ResumeLanguage>("pt-BR");
  const [light, setLight] = useState(false);
  const copy = resumeContent[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <PageLayout current="resumo" mainClassName="resume-main" fullBleed>
      <div className={light ? "resume-shell is-light" : "resume-shell"}>
        <article className="resume-sheet" id="cv">
          <header className="resume-sheet-header">
            <h1>{copy.name}</h1>
            <div className="resume-role">{copy.roleTitle}</div>
            <address>
              <span>{copy.location}</span>
              <span aria-hidden="true">·</span>
              <ExternalLink href={links.github}>GitHub</ExternalLink>
              <span aria-hidden="true">·</span>
              <ExternalLink href={links.linkedin}>LinkedIn</ExternalLink>
              <span aria-hidden="true">·</span>
              <a href={pageHref.home}>{copy.portfolioLabel}</a>
            </address>
          </header>

          <h2 id="sobre">{copy.summaryTitle}</h2>
          <p>{copy.summary}</p>

          <h2>{copy.skillsTitle}</h2>
          {copy.skills.map((skill) => (
            <p key={skill.label}>
              <b>{skill.label}</b> — {skill.items}
            </p>
          ))}

          <h2>{copy.experienceTitle}</h2>
          {copy.experiences.map((exp) => (
            <section className="resume-entry" key={`${exp.organization}-${exp.period}`}>
              <div className="resume-row">
                <h3>{exp.role}</h3>
                <small>{exp.period}</small>
              </div>
              <em>{exp.organization}</em>
              <ul>
                {exp.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </section>
          ))}

          <h2>{copy.educationTitle}</h2>
          {copy.education.map((edu) => (
            <p key={edu.institution}>
              <b>{edu.degree}</b> — {edu.institution}
            </p>
          ))}
        </article>

        <div className="resume-controls">
          <div className="resume-control-group">
            <button
              type="button"
              id="theme"
              aria-label={copy.themeAriaLabel}
              title={copy.themeAriaLabel}
              aria-pressed={light}
              onClick={() => setLight((value) => !value)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" />
              </svg>
            </button>
            <button
              type="button"
              lang="pt-BR"
              aria-pressed={lang === "pt-BR"}
              title="Português"
              onClick={() => setLang("pt-BR")}
            >
              PT
            </button>
            <button
              type="button"
              lang="en"
              aria-pressed={lang === "en"}
              title="English"
              onClick={() => setLang("en")}
            >
              EN
            </button>
          </div>
          <a
            id="pdf"
            href={copy.pdfHref}
            download={copy.pdfDownloadName}
            aria-label={copy.pdfAriaLabel}
            title={copy.pdfAriaLabel}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6" />
            </svg>
            {copy.pdfLabel}
          </a>
        </div>
      </div>
    </PageLayout>
  );
}
