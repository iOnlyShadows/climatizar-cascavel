"use client";

import { Plus } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import { Revela, Titulo } from "./Revela";

const perguntas = [
  {
    p: "Quanto custa instalar um ar-condicionado em Cascavel?",
    r: "Depende dos BTUs, da distância entre as duas unidades, da altura e de onde passa a tubulação. Mande essas informações (ou uma foto da parede) e o orçamento sai certinho, sem chute.",
  },
  {
    p: "O que precisa ter numa instalação bem feita?",
    r: "Vácuo na tubulação antes de liberar o gás, teste de vazamento, dreno com caimento para a água não voltar e suporte adequado ao peso da condensadora. Vale perguntar isso a qualquer instalador.",
  },
  {
    p: "De quanto em quanto tempo devo higienizar?",
    r: "Em casa, uma vez por ano costuma bastar. Em comércio, consultório ou com uso diário, a cada 6 meses. Os filtros você mesmo pode lavar todo mês.",
  },
  { p: "Quais bairros vocês atendem?", r: "Cascavel e região. Se você está numa cidade vizinha, chame no WhatsApp e confirme o dia da visita." },
  {
    p: "Atendem empresas com vários aparelhos?",
    r: "Sim. Informe quantos aparelhos são no formulário e o orçamento vem para o conjunto, com visita marcada no horário que menos atrapalha o seu negócio.",
  },
];

function Item({ p, r, aberto, alternar }: { p: string; r: string; aberto: boolean; alternar: () => void }) {
  const id = useId();
  const reduzir = useReducedMotion();
  return (
    <div className="border-b border-ciano/12">
      <h3>
        <button type="button" onClick={alternar} aria-expanded={aberto} aria-controls={id} className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-semibold transition-colors hover:text-ciano">
          {p}
          <motion.span animate={{ rotate: aberto ? 45 : 0 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className="shrink-0 text-ciano">
            <Plus size={22} weight="bold" aria-hidden />
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {aberto && (
          <motion.div
            id={id}
            initial={reduzir ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduzir ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="max-w-[64ch] pb-6 leading-relaxed text-texto-2">{r}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Duvidas() {
  const [aberto, setAberto] = useState<number | null>(0);
  return (
    <section id="duvidas" className="mx-auto grid max-w-[1320px] gap-12 px-5 py-28 md:px-8 md:py-40 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
      <Titulo>Dúvidas comuns</Titulo>
      <Revela>
        {perguntas.map((q, i) => (
          <Item key={q.p} {...q} aberto={aberto === i} alternar={() => setAberto(aberto === i ? null : i)} />
        ))}
      </Revela>
    </section>
  );
}
