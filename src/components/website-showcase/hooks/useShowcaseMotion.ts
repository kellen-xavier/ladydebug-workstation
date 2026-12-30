import { type RefObject, useEffect } from "react";

function viewportDistance(rect: DOMRect, viewportHeight: number, motionScale: number): number {
  const ratio = (viewportHeight - rect.top * 2 - rect.height) / (viewportHeight + rect.height);
  return Math.max(-1, Math.min(1, ratio)) * motionScale;
}

function animateStatCounters(
  container: HTMLElement,
  motion: MediaQueryList,
  activeFrames: Set<number>,
): void {
  const counters = Array.from(container.querySelectorAll<HTMLElement>("b[data-final]"));
  for (const counter of counters) {
    const finalValue = Number(counter.dataset.final);
    if (!Number.isFinite(finalValue)) continue;

    const start = performance.now();
    const tick = (now: number) => {
      if (!motion.matches) {
        counter.textContent = String(finalValue);
        return;
      }
      const progress = Math.min(1, Math.max(0, (now - start) / 950));
      counter.textContent = String(Math.round(finalValue * (1 - (1 - progress) ** 3)));
      if (progress < 1) {
        const id = requestAnimationFrame(tick);
        activeFrames.add(id);
      }
    };

    const id = requestAnimationFrame(tick);
    activeFrames.add(id);
  }
}

export function useShowcaseMotion(rootRef: RefObject<HTMLElement | null>, active: boolean): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!active || !root) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const cover = root.querySelector<HTMLElement>("[data-ws-cover]");
    const coverSky = root.querySelector<HTMLElement>("[data-ws-cover-sky]");
    const headline = root.querySelector<HTMLElement>("[data-ws-headline]");
    const downCue = root.querySelector<HTMLElement>("[data-ws-down]");
    const stage = root.querySelector<HTMLElement>("[data-ws-stage]");
    const dividers = Array.from(root.querySelectorAll<HTMLElement>("[data-ws-break]"));
    let frame = 0;

    const paint = () => {
      frame = 0;
      const h = window.innerHeight;
      const m = motion.matches ? 1 : 0;
      const coverHeight = Math.max(1, cover?.offsetHeight ?? h);
      const t = Math.min(1, Math.max(0, window.scrollY / coverHeight)) * m;

      if (coverSky) {
        coverSky.style.setProperty("--y", `${t * 27}%`);
        coverSky.style.setProperty("--scale", String(1.02 + t * 0.18));
        coverSky.style.opacity = String(1 - t);
      }
      if (headline) {
        headline.style.transform = `translateY(${t * 48}px)`;
        headline.style.opacity = String(1 - t);
      }
      if (downCue) {
        downCue.style.opacity = String(Math.max(0, 1 - t * 2.4));
      }
      if (stage) {
        const d = viewportDistance(stage.getBoundingClientRect(), h, m);
        stage.style.setProperty("--a", `${d * 8}%`);
        stage.style.setProperty("--b", `${d * -16}%`);
      }
      for (const divider of dividers) {
        const d = viewportDistance(divider.getBoundingClientRect(), h, m);
        const sky = divider.querySelector<HTMLElement>("[data-ws-break-sky]");
        const content = divider.querySelector<HTMLElement>("[data-ws-break-content]");
        if (sky) sky.style.setProperty("--y", `${d * 14}%`);
        if (content) content.style.setProperty("--break-content-y", `${d * -14}px`);
      }
    };

    const sync = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    motion.addEventListener("change", sync);
    sync();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      motion.removeEventListener("change", sync);
    };
  }, [active, rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (!active || !root) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches) return;

    const activeFrames = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          observer.unobserve(target);
          target.classList.add("is-entered");
          if (target.classList.contains("ws-stats")) {
            animateStatCounters(target, motion, activeFrames);
          }
        }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );

    for (const element of Array.from(root.querySelectorAll(".ws-observe"))) {
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      for (const id of activeFrames) cancelAnimationFrame(id);
      activeFrames.clear();
    };
  }, [active, rootRef]);
}
