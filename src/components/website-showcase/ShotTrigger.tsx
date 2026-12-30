import type { WebsiteShot } from "./websiteShowcaseTypes";

export function ShotTrigger({
  shot,
  zoomPrefix,
  className = "ws-shot",
  onOpenShot,
}: {
  shot: WebsiteShot;
  zoomPrefix: string;
  className?: string;
  onOpenShot: (shotSrc: string, trigger: HTMLButtonElement) => void;
}) {
  return (
    <button
      type="button"
      className={className}
      aria-label={`${zoomPrefix} ${shot.alt}`}
      onClick={(event) => onOpenShot(shot.src, event.currentTarget)}
    >
      <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" />
    </button>
  );
}
