"use client";

import { Buildings, Drop, Gauge, Storefront, Wrench, type Icon } from "@phosphor-icons/react";
import type { PointerEvent, ReactNode } from "react";
import { asset } from "@/lib/config";
import { Revela, Titulo } from "./Revela";

// luz que acompanha o ponteiro: só variáveis CSS, sem re-render
const seguir = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

function Cartao({ className = "", foto, alt, Icone, titulo, children, atraso = 0, tom = "padrao" }: {
  className?: string;
  foto?: string;
  alt?: string;
  Icone: Icon;
  titulo: string;
  children: ReactNode;
  atraso?: number;
  tom?: "padrao" | "royal" | "sup";
}) {
  const fundo = tom === "royal" ? "bg-[linear-gradient(150deg,#1f86d8,#0f4f96)]" : tom === "sup" ? "bg-sup-2" : "bg-sup";
  return (
    <Revela atraso={atraso} className={className}>
      <article
        onPointerMove={seguir}
        className={`holofote group flex h-full flex-col overflow-hidden rounded-2xl border border-ciano/15 ${fundo} transition-[transform,border-color] duration-500 hover:-translate-y-1 hover:border-ciano/45`}
      >
        {foto && (
          <div className="relative min-h-[200px] flex-1 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(foto)} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover grayscale-[35%] transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,36,71,0.15),rgba(13,58,112,0.95))] mix-blend-multiply" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(0deg,#0d3a70,transparent)]" />
          </div>
        )}
        <div className={`relative p-7 ${foto ? "" : "mt-auto"}`}>
          <Icone size={foto ? 28 : 40} weight="duotone" className={`${tom === "royal" ? "text-white" : "text-ciano"} ${foto ? "" : "mb-10"}`} aria-hidden />
          <h3 className="mt-3 text-xl font-semibold">{titulo}</h3>
          <p className={`mt-2 leading-relaxed ${tom === "royal" ? "text-[#e3f1fb]" : "text-texto-2"}`}>{children}</p>
        </div>
      </article>
    </Revela>
  );
}

export function Servicos() {
  return (
    <section id="servicos" className="relative mx-auto max-w-[1320px] px-5 py-28 md:px-8 md:py-40">
      <Titulo>
        Tudo para o seu ar-condicionado, <em className="text-ciano">em um só lugar</em>
      </Titulo>
      <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-6 lg:grid-rows-[auto_auto]">
        <Cartao className="md:col-span-2 lg:col-span-4 lg:row-span-1" foto="/img/condensadora.webp" alt="Condensadora de ar-condicionado instalada em suporte na parede" Icone={Wrench} titulo="Instalação de split">
          Suporte firme, tubulação bem feita, dreno com caimento certo e teste antes de ir embora. O aparelho rende o que promete e a garantia do fabricante fica preservada.
        </Cartao>
        <Cartao className="lg:col-span-2" foto="/img/evaporadora.webp" alt="Detalhe da saída de ar de um split" Icone={Drop} titulo="Higienização" atraso={0.08}>
          Limpeza de filtros, serpentina, turbina e bandeja. Acaba com o cheiro de mofo e o ar volta a sair limpo.
        </Cartao>
        <Cartao className="lg:col-span-2" Icone={Storefront} titulo="Venda de ar-condicionado" tom="royal" atraso={0.04}>
          Ajuda para escolher os BTUs certos para o cômodo, e o aparelho já sai com a instalação combinada.
        </Cartao>
        <Cartao className="lg:col-span-2" Icone={Gauge} titulo="Manutenção e conserto" tom="sup" atraso={0.1}>
          Não gela, pinga, faz barulho ou desliga sozinho? Diagnóstico primeiro, e você aprova antes de qualquer troca de peça.
        </Cartao>
        <Cartao className="md:col-span-2 lg:col-span-2" foto="/img/comercial.webp" alt="Fachada comercial com várias condensadoras" Icone={Buildings} titulo="Residências, comércios e empresas" atraso={0.16}>
          Do quarto da sua casa à loja inteira, com a visita no horário que menos atrapalha.
        </Cartao>
      </div>
    </section>
  );
}
