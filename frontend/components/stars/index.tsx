"use client";

import { useEffect, useRef } from "react";

export const Stars = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stars = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() > 0.9 ? 2 : 1,
    }));
    let frame = 0;
    function draw(time: number) {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(238,218,250,.55)";
      for (const star of stars) {
        const shift = motion.matches ? 0 : time * star.size * 0.003;
        ctx.fillRect(
          (star.x * canvas.width + shift) % canvas.width,
          star.y * canvas.height,
          star.size,
          star.size,
        );
      }
      if (!motion.matches) frame = requestAnimationFrame(draw);
    }
    function refresh() {
      if (!canvas) return;
      cancelAnimationFrame(frame);
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (!document.hidden) draw(0);
    }
    refresh();
    motion.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("resize", refresh);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("resize", refresh);
    };
  }, []);
  return <canvas ref={canvasRef} />;
};
