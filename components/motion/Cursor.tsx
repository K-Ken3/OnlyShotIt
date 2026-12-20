"use client";

import { useEffect, useRef, useState } from "react";

/** Custom desktop cursor: a small ember dot and a trailing ring that grows over interactive elements. */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const hoverRef = useRef(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    setEnabled(true);

    let raf = 0;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let rx = tx;
    let ry = ty;
    let scale = 1;

    const move = (event: PointerEvent) => {
      tx = event.clientX;
      ty = event.clientY;
      const target = event.target as Element | null;
      const interactive = target?.closest?.("a, button, [data-cursor], input, textarea, select, label");
      hoverRef.current = !!interactive;
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${tx - 3}px, ${ty - 3}px, 0)`;
    };

    const loop = () => {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      const targetScale = hoverRef.current ? 2 : 1;
      scale += (targetScale - scale) * 0.14;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx - 20}px, ${ry - 20}px, 0) scale(${scale.toFixed(3)})`;
        ringRef.current.style.backgroundColor = hoverRef.current ? "rgba(255,77,0,0.16)" : "transparent";
        ringRef.current.style.borderColor = hoverRef.current ? "rgba(255,77,0,0.9)" : "rgba(243,240,234,0.45)";
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100] hidden md:block">
      <div ref={dotRef} className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-ember" />
      <div
        ref={ringRef}
        className="absolute left-0 top-0 h-10 w-10 rounded-full border transition-[background-color,border-color] duration-200"
        style={{ borderColor: "rgba(243,240,234,0.45)" }}
      />
    </div>
  );
}
