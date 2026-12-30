import { useCallback, useRef, useState } from "react";
import type { WebsiteShot } from "../websiteShowcaseTypes";

export function useShowcaseGallery(shots: readonly WebsiteShot[]) {
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const openShot = useCallback(
    (shotSrc: string, trigger: HTMLButtonElement) => {
      const index = shots.findIndex((shot) => shot.src === shotSrc);
      lastTriggerRef.current = trigger;
      setActiveIndex(index >= 0 ? index : 0);
    },
    [shots],
  );

  const closeGallery = useCallback(() => {
    setActiveIndex(null);
    lastTriggerRef.current?.focus();
  }, []);

  return { activeIndex, setActiveIndex, openShot, closeGallery };
}
