import type { RefObject } from "react";
import { pageHref, site } from "../../content/site";

export function LabDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const close = () => dialogRef.current?.close();
  const { labDialog } = site;

  return (
    <dialog
      className="lab-dialog"
      ref={dialogRef}
      aria-labelledby="lab-dialog-title"
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
    >
      <button
        type="button"
        className="lab-dialog-close"
        aria-label={labDialog.dismissLabel}
        onClick={close}
      >
        ×
      </button>
      <p className="eyebrow">{labDialog.eyebrow}</p>
      <h2 id="lab-dialog-title">{labDialog.title}</h2>
      <p>{labDialog.description}</p>
      <div className="actions">
        <a className="button" href={pageHref.lab} onClick={close}>
          {labDialog.enterLabel}
        </a>
        <button type="button" className="button button--secondary" onClick={close}>
          {labDialog.closeLabel}
        </button>
      </div>
    </dialog>
  );
}
