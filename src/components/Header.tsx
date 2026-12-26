import { useEffect, useRef, useState } from "react";
import { labPages, type PageId, pageHref, site } from "../content/site";
import { LabDialog } from "./LabDialog";

export function Header({ current = "home" }: { current?: PageId }) {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isLabActive = labPages.includes(current);

  useEffect(() => {
    const updateProgress = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
      setProgress(ratio);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  const openLabDialog = () => {
    setOpen(false);
    dialogRef.current?.showModal();
  };

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <a className="brand" href={pageHref.home}>
            {site.brand}
            <span className="cursor" aria-hidden="true">
              _
            </span>
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-label={site.menuLabel}
            aria-expanded={open}
            aria-controls="header-tools"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="menu-toggle-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
          <div className="header-tools" id="header-tools" data-open={open}>
            <nav aria-label={site.navigationLabel}>
              {site.navigation.map((item) => {
                const isCurrent =
                  item.page === current || (item.page === "projetos" && current === "pratica");
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </a>
                );
              })}
              <button
                type="button"
                className={isLabActive ? "lab-trigger is-active" : "lab-trigger"}
                onClick={openLabDialog}
              >
                {site.labTriggerLabel}
              </button>
            </nav>
          </div>
        </div>
        <div className="reading-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
      </header>
      <LabDialog dialogRef={dialogRef} />
    </>
  );
}
