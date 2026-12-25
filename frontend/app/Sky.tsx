"use client";
import { useEffect, useRef } from "react";

export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let id = 0,
      last = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      w = 0,
      h = 0;
    const pointer = (e: PointerEvent) => {
      tx = e.clientX / w - 0.5;
      ty = e.clientY / h - 0.5;
    };
    function size() {
      w = innerWidth;
      h = innerHeight;
      const ratio = Math.min(1.6, devicePixelRatio);
      c.width = w * ratio;
      c.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function draw(now: number) {
      if (!reduce.matches) id = requestAnimationFrame(draw);
      if (now && now - last < 32) return;
      last = now;
      const t = now * 0.00064;
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      ctx.clearRect(0, 0, w, h);
      for (let side = 0; side < 2; side++) {
        ctx.save();
        if (side) {
          ctx.translate(w, h);
          ctx.rotate(Math.PI);
        }
        const s = t + side * 2.3;
        const reach = Math.min(480, w * 0.38);
        const tone = side ? "118,76,235" : "38,123,244";
        const glow = ctx.createRadialGradient(
          0,
          h * 0.56,
          0,
          0,
          h * 0.56,
          reach * 1.36,
        );
        glow.addColorStop(0, "rgba(" + tone + ",0.15)");
        glow.addColorStop(1, "rgba(" + tone + ",0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        const fade = ctx.createLinearGradient(0, 0, reach, 0);
        fade.addColorStop(0, "rgba(" + tone + ",.38)");
        fade.addColorStop(1, "rgba(" + tone + ",0)");
        ctx.strokeStyle = fade;
        ctx.lineWidth = 1;
        for (let k = 0; k < 30; k++) {
          const u = k / 29;
          const a = h * (0.14 + 0.32 * u + 0.11 * Math.sin(s + u * 1.7));
          const b = h * (0.89 + 0.24 * Math.cos(s * 0.85 + u) + y * 0.24);
          const d = h * (0.19 + 0.38 * u + 0.22 * Math.cos(s * 0.9 + u * 3));
          ctx.beginPath();
          ctx.moveTo(-18, a);
          ctx.bezierCurveTo(
            reach * (0.35 + x * 0.3),
            b,
            reach * 0.46,
            d,
            reach + 5,
            h * 0.75,
          );
          ctx.stroke();
        }
        for (let i = 0; i < 22; i++) {
          const px =
            reach *
            (0.05 +
              0.74 * ((i * 0.618) % 1) +
              0.065 * Math.sin(t + i) +
              x * 0.11);
          const py = h * ((i * 0.239 + t * 0.027) % 1);
          ctx.fillStyle =
            "rgba(" + tone + "," + (0.24 + 0.18 * Math.sin(i + t * 2)) + ")";
          ctx.beginPath();
          ctx.arc(px, py, 1 + (i % 3) * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    function reset() {
      cancelAnimationFrame(id);
      size();
      draw(0);
    }
    reset();
    reduce.addEventListener("change", reset);
    window.addEventListener("pointermove", pointer);
    window.addEventListener("resize", reset);
    return () => {
      cancelAnimationFrame(id);
      reduce.removeEventListener("change", reset);
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("resize", reset);
    };
  }, []);
  return <canvas className="sky" aria-hidden ref={ref} />;
}
