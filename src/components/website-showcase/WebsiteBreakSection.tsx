import { ShotTrigger } from "./ShotTrigger";
import type { WebsiteBreak, WebsiteShowcaseCopy } from "./websiteShowcaseTypes";

export function WebsiteBreakSection({
  phrase,
  coverImage,
  breakBanner,
  copy,
  onOpenShot,
}: {
  phrase?: string;
  coverImage?: string;
  breakBanner?: WebsiteBreak;
  copy: WebsiteShowcaseCopy;
  onOpenShot: (shotSrc: string, trigger: HTMLButtonElement) => void;
}) {
  const displayPhrase = breakBanner?.phrase ?? phrase;
  const backgroundSrc = breakBanner?.background ?? coverImage;
  const photos = breakBanner?.photos ?? [];

  if (!displayPhrase && photos.length === 0) return null;

  return (
    <div
      className={photos.length > 0 ? "ws-break ws-break--with-photos" : "ws-break"}
      data-ws-break
    >
      {backgroundSrc ? (
        <img src={backgroundSrc} className="ws-sky" data-ws-break-sky alt="" />
      ) : (
        <div className="ws-sky ws-sky--ambient" data-ws-break-sky aria-hidden="true" />
      )}
      <div className="ws-break-inner" data-ws-break-content>
        {displayPhrase && <strong className="ws-observe">{displayPhrase}</strong>}
        {photos.length > 0 && (
          <div className="ws-break-photos">
            {photos.map((photo) => (
              <figure key={photo.src} className="ws-observe">
                <ShotTrigger shot={photo} zoomPrefix={copy.zoomPrefix} onOpenShot={onOpenShot} />
                {photo.caption && <figcaption>{photo.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
