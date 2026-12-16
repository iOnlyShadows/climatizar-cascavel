"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { asset } from "@/lib/config";

const links = [
  { href: "#servicos", rotulo: "Serviços" },
  { href: "#lembrete", rotulo: "Lembrete de limpeza" },
  { href: "#avaliacoes", rotulo: "Avaliações" },
  { href: "#duvidas", rotulo: "Dúvidas" },
];

// Transparente no topo; ganha fundo depois que a pessoa rola.
// Fundo quase opaco em vez de desfoque: desfocar o que passa por baixo custa caro a cada quadro de rolagem.
export function Topo() {
  const { scrollY } = useScroll();
  const fundo = useTransform(scrollY, [0, 240], ["rgba(244,247,250,0)", "rgba(244,247,250,0.97)"]);
  const borda = useTransform(scrollY, [0, 240], ["rgba(15,34,53,0)", "rgba(15,34,53,0.08)"]);

  return (
    <motion.header
      style={{ backgroundColor: fundo, borderColor: borda }}
      className="fixed inset-x-0 top-0 z-40 border-b"
    >
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-6 px-5 md:px-8">
        <a href="#topo" aria-label="Climatizar Cascavel, voltar ao início" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/img/logo-climatizar-escura.png")} alt="Climatizar Cascavel" width={450} height={138} className="h-auto w-[140px] md:w-[158px]" />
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
          className="inline-flex h-11 items-center whitespace-nowrap rounded-full bg-texto px-4 text-[0.88rem] font-semibold sm:px-5 sm:text-[0.92rem] text-fundo transition-[background-color,transform] duration-300 hover:bg-[#1c3550] active:scale-[0.97]"
        >
          Pedir orçamento
        </a>
      </div>
    </motion.header>
  );
}
