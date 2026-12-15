"use client";

import { Briefcase, Buildings, House, MapPin, Storefront, type Icon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { asset } from "@/lib/config";
import { Revela, Titulo } from "./Revela";

// Seção 3: para quem e onde a Climatizar atende, em mosaico.

function Cartao({ className = "", foto, alt, Icone, titulo, children, atraso = 0, tom = "padrao" }: {
  className?: string;
  foto?: string;
  alt?: string;
  Icone: Icon;
  titulo: string;
  children: ReactNode;
  atraso?: number;
  tom?: "padrao" | "sup";
}) {
  return (
    <Revela atraso={atraso} className={className}>
      <article
        className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-texto/10 ${tom === "sup" ? "bg-sup" : "bg-fundo"} transition-[transform,border-color] duration-500 hover:-translate-y-1 hover:border-texto/30`}
      >
        {foto && (
          <div className="relative min-h-[200px] flex-1 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(foto)} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover grayscale-[35%] transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(0deg,#ffffff,transparent)]" />
          </div>
        )}
        {!foto && <Icone size={40} weight="light" className="mx-7 mt-7 mb-10 text-ciano" aria-hidden />}
        <div className={`relative p-7 ${foto ? "" : "mt-auto pt-0"}`}>
          {foto && <Icone size={28} weight="light" className="text-ciano" aria-hidden />}
          <h3 className={`text-xl font-semibold ${foto ? "mt-3" : ""}`}>{titulo}</h3>
          <p className="mt-2 leading-relaxed text-texto-2">{children}</p>
        </div>
      </article>
    </Revela>
  );
}

export function Atendimento() {
  return (
    <section id="atendimento" className="relative mx-auto max-w-[1320px] px-5 py-28 md:px-8 md:py-40">
      <Titulo>
        Casa, loja ou empresa, <em className="text-ciano">em Cascavel e região</em>
      </Titulo>
      <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-6 lg:grid-rows-[auto_auto]">
        <Cartao className="md:col-span-2 lg:col-span-4" foto="/img/evaporadora.webp" alt="Saída de ar de um split instalado em casa" Icone={House} titulo="Casas e apartamentos">
          Um quarto, a sala ou o apartamento inteiro. Do aparelho novo à limpeza de todo ano.
        </Cartao>
        <Cartao className="lg:col-span-2" foto="/img/comercial.webp" alt="Fachada comercial com várias condensadoras" Icone={Storefront} titulo="Comércios e lojas" atraso={0.06}>
          Loja aberta o dia todo precisa do ar funcionando, sem pingar em cima do cliente.
        </Cartao>
        <Cartao className="lg:col-span-2" Icone={Briefcase} titulo="Escritórios e consultórios" atraso={0.04}>
          Sala fechada e gente o dia inteiro. Com uso diário, a higienização é a cada 6 meses.
        </Cartao>
        <Cartao className="lg:col-span-2" Icone={Buildings} titulo="Empresas com vários aparelhos" atraso={0.1}>
          Um orçamento só para o conjunto, com a visita no horário que menos atrapalha.
        </Cartao>
        <Cartao className="md:col-span-2 lg:col-span-2" Icone={MapPin} titulo="Cascavel e região" tom="sup" atraso={0.16}>
          A Climatizar fica no Cascavel Velho. Em cidade vizinha, confirme o dia da visita pelo WhatsApp.
        </Cartao>
      </div>
    </section>
  );
}
