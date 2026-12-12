"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { asset } from "@/lib/config";

const links = [
  { href: "#servicos", rotulo: "Serviços" },
  { href: "#lembrete", rotulo: "Lembrete de limpeza" },
  { href: "#avaliacoes", rotulo: "Avaliações" },
  { href: "#duvidas", rotulo: "Dúvidas" },
];

// Transparente sobre o vídeo; ganha fundo depois que a pessoa rola.
export function Topo() {
  const { scrollY } = useScroll();
  const fundo = useTransform(scrollY, [0, 240], ["rgba(3,19,39,0)", "rgba(3,19,39,0.82)"]);
  const borda = useTransform(scrollY, [0, 240], ["rgba(145,212,245,0)", "rgba(145,212,245,0.14)"]);

  return (
    <motion.header
      style={{ backgroundColor: fundo, borderColor: borda }}
      className="fixed inset-x-0 top-0 z-40 border-b backdrop-blur-md"
    >
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-6 px-5 md:px-8">
        <a href="#topo" aria-label="Climatizar Cascavel, voltar ao início" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/img/logo-climatizar.png")} alt="Climatizar Cascavel" width={450} height={138} className="h-auto w-[140px] md:w-[158px]" />
        </a>
        <nav aria-label="Seções" className="hidden gap-8 lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-[0.92rem] font-medium text-texto-2 transition-colors hover:text-texto">
              {l.rotulo}
            </a>
          ))}
        </nav>
        <a
          href="#orcamento"
          className="inline-flex h-11 items-center rounded-full bg-ciano px-5 text-[0.92rem] font-semibold text-fundo transition-[background-color,transform] duration-300 hover:bg-ciano-forte active:scale-[0.97]"
        >
          Pedir orçamento
        </a>
      </div>
    </motion.header>
  );
}
