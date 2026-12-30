import { useEffect, useRef } from "react";
import "../../styles/animations/snowfall.css";

type Flake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  phase: number;
  opacity: number;
};

const random = (min: number, max: number) => Math.random() * (max - min) + min;

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];

    const makeFlake = (initial: boolean): Flake => ({
      x: random(0, width),
      y: initial ? random(0, height) : random(-height * 0.2, 0),
      radius: random(5, 9),
      speed: random(0.4, 1.25),
      drift: random(-0.25, 0.25),
      phase: random(0, Math.PI * 2),
      opacity: random(0.45, 0.75),
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(75, Math.max(16, Math.round((width * height) / 18000)));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.phase += 0.012;
        flake.x += flake.drift + Math.sin(flake.phase) * 0.25;
        flake.y += flake.speed;
        if (flake.y > height + 5 || flake.x < -10 || flake.x > width + 10) {
          Object.assign(flake, makeFlake(false));
        }
        context.globalAlpha = flake.opacity;
        context.strokeStyle = "#8f5a73";
        context.lineWidth = Math.max(0.8, flake.radius * 0.12);
        context.lineCap = "round";
        context.beginPath();
        for (let arm = 0; arm < 6; arm++) {
          const angle = (arm * Math.PI) / 3;
          const dx = Math.cos(angle);
          const dy = Math.sin(angle);
          const branch = flake.radius * 0.55;
          const tip = flake.radius * 0.8;
          const spread = flake.radius * 0.22;
          context.moveTo(flake.x, flake.y);
          context.lineTo(flake.x + dx * flake.radius, flake.y + dy * flake.radius);
          for (const side of [-1, 1]) {
            context.moveTo(flake.x + dx * branch, flake.y + dy * branch);
            context.lineTo(
              flake.x + dx * tip - dy * spread * side,
              flake.y + dy * tip + dx * spread * side,
            );
          }
        }
        context.stroke();
      }
      context.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    const updateMotion = () => {
      cancelAnimationFrame(frame);
      context.clearRect(0, 0, width, height);
      if (!motion.matches) {
        resize();
        draw();
      }
    };

    window.addEventListener("resize", resize);
    motion.addEventListener("change", updateMotion);
    updateMotion();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", updateMotion);
    };
  }, []);

  return (
    <div className="snowfall" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
