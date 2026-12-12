"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

// Entrada suave ao aparecer na tela (uma vez). Sem animação para quem pede menos movimento.
export function Revela({ children, atraso = 0, className, como = "div" }: { children: ReactNode; atraso?: number; className?: string; como?: "div" | "li" }) {
  const reduzir = useReducedMotion();
  const Comp = como === "li" ? motion.li : motion.div;
  return (
    <Comp
      className={className}
      initial={reduzir ? false : { opacity: 0, y: 32, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.9, delay: atraso, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Comp>
  );
}

export function Titulo({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <Revela>
      <h2 className={`max-w-[22ch] text-[clamp(2rem,4.2vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.025em] text-balance ${className}`}>{children}</h2>
    </Revela>
  );
}
