"use client";

import { DropHalfBottom, Lightning, ThermometerHot, Wind, type Icon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Revela, Titulo } from "./Revela";

const sinais: { Icone: Icon; titulo: string; texto: string }[] = [
  { Icone: Wind, titulo: "Liga e sai cheiro de mofo", texto: "É sujeira e fungo acumulados na serpentina, soprando direto no ambiente." },
  { Icone: DropHalfBottom, titulo: "Começou a pingar dentro de casa", texto: "Na maioria das vezes é a bandeja ou o dreno entupido." },
  { Icone: ThermometerHot, titulo: "Demora pra gelar o quarto", texto: "Filtro sujo trava a passagem de ar e o aparelho trabalha dobrado." },
  { Icone: Lightning, titulo: "A conta de luz subiu", texto: "Aparelho sujo gasta mais energia para entregar o mesmo frio." },
];

export function Sinais() {
  const reduzir = useReducedMotion();
  return (
    <section className="relative overflow-hidden bg-fundo-2/60 py-28 md:py-36">
      <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_0%,rgba(31,134,216,0.25),transparent_70%)]" aria-hidden />
      <div className="relative mx-auto max-w-[1320px] px-5 md:px-8">
        <Titulo>Seu ar está pedindo limpeza quando…</Titulo>
        <ul className="mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {sinais.map(({ Icone, titulo, texto }, i) => (
            <Revela key={titulo} como="li" atraso={i * 0.1}>
              <motion.span
                className="mb-7 block h-[2px] origin-left bg-[linear-gradient(90deg,#91d4f5,rgba(145,212,245,0))]"
                initial={reduzir ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 1.2, delay: 0.2 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                aria-hidden
              />
              <Icone size={34} weight="duotone" className="text-ciano" aria-hidden />
              <h3 className="mt-5 text-lg font-semibold">{titulo}</h3>
              <p className="mt-2 leading-relaxed text-texto-2">{texto}</p>
            </Revela>
          ))}
        </ul>
      </div>
    </section>
  );
}
