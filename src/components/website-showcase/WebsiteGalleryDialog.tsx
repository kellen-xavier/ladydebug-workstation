import { useEffect, useRef, useState } from "react";
import type { WebsiteShot, WebsiteShowcaseCopy } from "./websiteShowcaseTypes";

export function WebsiteGalleryDialog({
  shots,
  activeIndex,
  copy,
  onNavigate,
  onClose,
}: {
  shots: readonly WebsiteShot[];
  activeIndex: number | null;
  copy: WebsiteShowcaseCopy;
  onNavigate: (nextIndex: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [zoomed, setZoomed] = useState(false);

  const isOpen = activeIndex !== null && shots.length > 0;
  const currentShot = isOpen ? shots[activeIndex] : undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      setZoomed(false);
      if (!dialog.open) {
        dialog.showModal();
      }
      viewerRef.current?.scrollTo(0, 0);
      closeButtonRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const step = (delta: number) => {
    if (activeIndex === null || shots.length === 0) return;
    const next = (activeIndex + delta + shots.length) % shots.length;
    setZoomed(false);
    viewerRef.current?.scrollTo(0, 0);
    onNavigate(next);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (zoomed && document.activeElement === viewerRef.current) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="ws-gallery"
      aria-label={copy.galleryAriaLabel}
      onClose={onClose}
      onKeyDown={handleKeyDown}
    >
      <div className="ws-gallery-bar">
        <button type="button" aria-label={copy.galleryPrevLabel} onClick={() => step(-1)}>
          ←
        </button>
        <span className="ws-gallery-count">
          {isOpen ? `${activeIndex + 1} / ${shots.length}` : ""}
        </span>
        <button type="button" aria-label={copy.galleryNextLabel} onClick={() => step(1)}>
          →
        </button>
        <button
          type="button"
          aria-pressed={zoomed}
          onClick={() => setZoomed((current) => !current)}
        >
          {copy.galleryZoomLabel}
        </button>
        <button
          ref={closeButtonRef}
          type="button"
          aria-label={copy.galleryCloseLabel}
          onClick={onClose}
        >
          ✕
        </button>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable zoomed viewport must receive keyboard focus so arrow keys pan the image */}
      <div ref={viewerRef} className={zoomed ? "ws-viewer is-zoomed" : "ws-viewer"} tabIndex={0}>
        {currentShot && <img src={currentShot.src} alt={currentShot.alt} />}
      </div>
      <p className="ws-gallery-caption" aria-live="polite">
        {currentShot ? (currentShot.caption ?? currentShot.alt) : ""}
      </p>
    </dialog>
  );
}
