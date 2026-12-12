"use client";

import { motion, motionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

const cheio = motionValue(1);

// Uma corrente de ar desce pela margem da página conforme a pessoa rola.
// A onda é uma senoide: a cabeça brilhante segue a mesma fórmula do traço.
const ONDAS = 9;
const pontos = Array.from({ length: 361 }).map((_, i) => {
  const y = (i / 360) * 1000;
  const x = 20 + Math.sin((y / 1000) * Math.PI * 2 * ONDAS) * 12;
  return `${i ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(1)}`;
});
const caminho = pontos.join(" ");

export function FioDeAr({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const topo = useTransform(p, (v) => `${v * 100}%`);
  const lado = useTransform(p, (v) => `${((20 + Math.sin(v * Math.PI * 2 * ONDAS) * 12) / 40) * 100}%`);

  return (
    <div ref={ref} className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-10 xl:left-[max(0px,calc((100vw-1320px)/2-56px))] xl:block" aria-hidden="true">
        <svg viewBox="0 0 40 1000" preserveAspectRatio="none" className="h-full w-full overflow-visible">
          <path d={caminho} fill="none" stroke="#91d4f5" strokeOpacity={0.12} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
          <motion.path
            d={caminho}
            fill="none"
            stroke="#91d4f5"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            style={{ pathLength: reduzir ? cheio : p, filter: "drop-shadow(0 0 6px rgba(145,212,245,0.9))" }}
          />
        </svg>
        {!reduzir && (
          <motion.span
            style={{ top: topo, left: lado }}
            className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e9f7fe] shadow-[0_0_18px_6px_rgba(145,212,245,0.7)]"
          />
        )}
      </div>
      {children}
    </div>
  );
}
