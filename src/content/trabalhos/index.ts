import { isProjectArtKind, type ProjectArtKind } from "../../components/projects/ProjectArt";
import backend from "./backend.md" with { type: "text" };
import cadastro from "./cadastro.md" with { type: "text" };
import menuSalgados from "./menu-salgados-da-jacque.md" with { type: "text" };
import mobile from "./mobile.md" with { type: "text" };
import siteWeb from "./site-web-elementar-projetos.md" with { type: "text" };
import unity from "./unity.md" with { type: "text" };
import web from "./web.md" with { type: "text" };

export type WorkCase = {
  id: string;
  stack: string;
  period: string;
  summary: string;
  content: string;
  rawSource?: string;
  category?: string;
  project?: string;
  role?: string;
  delivery?: string;
  art?: ProjectArtKind;
  tint?: string;
  artworkAlt?: string;
  liveUrl?: string;
  liveLabel?: string;
};

function workCase(id: string, source: string): WorkCase {
  const match = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) throw new Error(`Missing work metadata: ${id}`);
  const fields = Object.fromEntries(
    (match[1] ?? "").split("\n").map((line) => {
      const separator = line.indexOf(":");
      return [line.slice(0, separator), line.slice(separator + 1).trim()];
    }),
  );
  if (!fields.stack || !fields.period || !fields.summary) {
    throw new Error(`Incomplete work metadata: ${id}`);
  }
  return {
    id,
    stack: fields.stack,
    period: fields.period,
    summary: fields.summary,
    content: source.slice(match[0].length).trim(),
    rawSource: source,
    category: fields.category || undefined,
    project: fields.project || undefined,
    role: fields.role || undefined,
    delivery: fields.delivery || undefined,
    art: isProjectArtKind(fields.art) ? fields.art : undefined,
    tint: fields.tint || undefined,
    artworkAlt: fields.artworkAlt || undefined,
    liveUrl: fields.liveUrl || undefined,
    liveLabel: fields.liveLabel || undefined,
  };
}

export const workCases: WorkCase[] = [
  workCase("web", web),
  workCase("mobile", mobile),
  workCase("cadastro", cadastro),
  workCase("backend", backend),
  workCase("site-web", siteWeb),
  workCase("menu-salgados", menuSalgados),
  workCase("unity", unity),
];
