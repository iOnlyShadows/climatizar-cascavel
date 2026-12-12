"use client";

import { ArrowDown, BellRinging } from "@phosphor-icons/react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { Revela, Titulo } from "./Revela";

const pontos = [
  { quando: "Hoje", texto: "Serviço feito e data anotada." },
  { quando: "6 meses", texto: "Lojas, consultórios, quarto de criança e quem usa o ar todo dia." },
  { quando: "12 meses", texto: "Uso em casa, só nos dias quentes." },
];

function Ponto({ p, limite, quando, texto }: { p: MotionValue<number>; limite: number; quando: string; texto: string }) {
  const aceso = useTransform(p, [limite - 0.06, limite], [0, 1]);
  const cor = useTransform(aceso, [0, 1], ["rgba(145,212,245,0.25)", "rgba(145,212,245,1)"]);
  const opacidade = useTransform(aceso, [0, 1], [0.45, 1]);
  return (
    <li className="relative pl-14">
      <motion.span style={{ borderColor: cor, boxShadow: useTransform(aceso, (a) => `0 0 ${a * 22}px rgba(145,212,245,${a * 0.8})`) }} className="absolute left-[9px] top-1.5 size-[22px] rounded-full border-[3px] bg-marinho" />
      <motion.div style={{ opacity: opacidade }}>
        <span className="block text-[clamp(1.6rem,3vw,2.2rem)] font-bold tracking-[-0.02em]">{quando}</span>
        <p className="mt-1 max-w-[34ch] text-texto-2">{texto}</p>
      </motion.div>
    </li>
  );
}

export function Lembrete() {
  const ref = useRef<HTMLOListElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 45%"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const prog = reduzir ? scrollYProgress : p;

  return (
    <section id="lembrete" className="relative mx-auto grid max-w-[1320px] gap-16 px-5 py-28 md:px-8 md:py-40 lg:grid-cols-2 lg:items-center lg:gap-24">
      <div>
        <Revela>
          <span className="mb-6 inline-flex size-14 items-center justify-center rounded-2xl bg-ciano/12 text-ciano">
            <BellRinging size={30} weight="duotone" aria-hidden />
          </span>
        </Revela>
        <Titulo>A gente avisa quando for hora da próxima limpeza</Titulo>
        <Revela atraso={0.1}>
          <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-texto-2">
            Ninguém lembra quando limpou o ar pela última vez. Depois do serviço, você recebe uma mensagem no WhatsApp quando chegar a hora da próxima higienização.
          </p>
          <a href="#orcamento" className="mt-8 inline-flex items-center gap-2 font-semibold text-ciano hover:underline hover:underline-offset-4">
            Quero ser avisado <ArrowDown size={18} weight="bold" aria-hidden />
          </a>
        </Revela>
      </div>

      <ol ref={ref} aria-label="Frequência recomendada de higienização" className="relative grid gap-14 rounded-3xl border border-ciano/12 bg-sup/50 p-8 md:p-12">
        {/* trilho do ar entre os pontos */}
        <span className="absolute bottom-[4.5rem] left-[calc(2rem+19px)] top-[3.6rem] w-[2px] bg-ciano/15 md:left-[calc(3rem+19px)]" aria-hidden />
        <motion.span
          style={{ scaleY: prog, originY: 0 }}
          className="absolute bottom-[4.5rem] left-[calc(2rem+19px)] top-[3.6rem] w-[2px] bg-ciano shadow-[0_0_12px_rgba(145,212,245,0.9)] md:left-[calc(3rem+19px)]"
          aria-hidden
        />
        {pontos.map((pt, i) => (
          <Ponto key={pt.quando} p={prog} limite={i / (pontos.length - 1)} {...pt} />
        ))}
      </ol>
    </section>
  );
}
