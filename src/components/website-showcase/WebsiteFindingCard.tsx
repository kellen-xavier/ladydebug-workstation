import type { PointerEvent } from "react";
import { ExternalLink } from "../shared/ExternalLink";
import type { WebsiteFinding } from "./websiteShowcaseTypes";

function handlePointerMove(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== "mouse") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const link = event.currentTarget;
  const rect = link.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  link.style.setProperty("--x", `${x * 100}%`);
  link.style.setProperty("--y", `${y * 100}%`);
  link.style.setProperty("--rx", `${(0.5 - y) * 4}deg`);
  link.style.setProperty("--ry", `${(x - 0.5) * 3}deg`);
}

function handlePointerLeave(event: PointerEvent<HTMLAnchorElement>) {
  const link = event.currentTarget;
  link.style.removeProperty("--rx");
  link.style.removeProperty("--ry");
}

export function WebsiteFindingCard({ finding, index }: { finding: WebsiteFinding; index: number }) {
  const sharedProps = {
    href: finding.href,
    onPointerMove: handlePointerMove,
    onPointerLeave: handlePointerLeave,
  };

  const content = (
    <>
      <h4>{finding.title}</h4>
      <p>{finding.body}</p>
    </>
  );

  return (
    <article
      className="ws-observe"
      style={{ ["--delay" as string]: `${Math.min(5, index) * 65}ms` }}
    >
      {finding.external ? (
        <ExternalLink {...sharedProps}>{content}</ExternalLink>
      ) : (
        <a {...sharedProps}>{content}</a>
      )}
    </article>
  );
}
