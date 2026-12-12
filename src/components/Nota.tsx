"use client";

import { ArrowUpRight, Star } from "@phosphor-icons/react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { GOOGLE_URL } from "@/lib/config";

// Números reais do perfil no Google: 5,0 com 188 avaliações.
export function Nota() {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useInView(ref, { once: true, amount: 0.5 });
  const reduzir = useReducedMotion();
  const nota = useMotionValue(reduzir ? 5 : 0);
  const total = useMotionValue(reduzir ? 188 : 0);
  const notaTxt = useTransform(nota, (v) => v.toFixed(1).replace(".", ","));
  const totalTxt = useTransform(total, (v) => Math.round(v).toString());
  const estrelas = useTransform(nota, [0, 5], ["0%", "100%"]);

  useEffect(() => {
    if (!visto || reduzir) return;
    const a = animate(nota, 5, { duration: 2, ease: [0.16, 1, 0.3, 1] });
    const b = animate(total, 188, { duration: 2.4, ease: [0.16, 1, 0.3, 1] });
    return () => {
      a.stop();
      b.stop();
    };
  }, [visto, reduzir, nota, total]);

  return (
    <section id="avaliacoes" className="relative overflow-hidden border-y border-ciano/10 bg-[linear-gradient(120deg,#041a36,#0a3a74_60%,#0f56a3)] py-24 md:py-32">
      <div className="pointer-events-none absolute -right-24 top-1/2 size-[520px] -translate-y-1/2 rounded-full bg-ciano/10 blur-[120px]" aria-hidden />
      <div ref={ref} className="relative mx-auto grid max-w-[1320px] items-center gap-10 px-5 md:grid-cols-[auto_1fr] md:gap-20 md:px-8">
        <motion.span className="text-[clamp(7rem,18vw,15rem)] font-bold leading-[0.85] tracking-[-0.06em] text-ciano tabular-nums">{notaTxt}</motion.span>
        <div>
          <div className="relative inline-flex" aria-label="5 de 5 estrelas">
            <div className="flex gap-1 text-white/15">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={34} weight="fill" />)}
            </div>
            <motion.div style={{ width: estrelas }} className="absolute inset-y-0 left-0 flex gap-1 overflow-hidden text-[#ffc93c]">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={34} weight="fill" className="shrink-0" />)}
            </motion.div>
          </div>
          <p className="mt-5 max-w-[24ch] text-[clamp(1.6rem,3vw,2.4rem)] font-semibold leading-tight tracking-[-0.02em]">
            Nota máxima em <motion.span className="tabular-nums text-ciano">{totalTxt}</motion.span> avaliações no Google.
          </p>
          <a href={GOOGLE_URL} target="_blank" rel="noopener" className="mt-7 inline-flex items-center gap-2 font-semibold text-ciano hover:underline hover:underline-offset-4">
            Ler as avaliações <ArrowUpRight size={18} weight="bold" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
