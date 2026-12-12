"use client";

import { WhatsappLogo } from "@phosphor-icons/react";
import { motion, useScroll, useTransform } from "motion/react";
import { asset, whatsLink, WHATSAPP_VISIVEL } from "@/lib/config";

export function Rodape() {
  return (
    <footer className="border-t border-texto/10 bg-fundo pb-28 pt-14 text-[0.92rem] text-texto-2 md:pb-14">
      <div className="mx-auto grid max-w-[1320px] gap-8 px-5 md:grid-cols-[2fr_1fr_1fr] md:px-8">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/img/logo-climatizar-escura.png")} alt="Climatizar Cascavel" width={450} height={138} loading="lazy" className="mb-4 h-auto w-[170px]" />
          <p>Mais que climatização, bem-estar para o seu ambiente.</p>
        </div>
        <div>
          <a href={whatsLink()} target="_blank" rel="noopener" className="font-semibold text-texto hover:text-ciano">{WHATSAPP_VISIVEL}</a>
          <p>Cascavel Velho, Cascavel-PR</p>
        </div>
        <p className="text-[0.8rem]">Fotos de serviços: ilustrativas (Unsplash). Desenhos do aparelho feitos para a Climatizar.</p>
      </div>
    </footer>
  );
}

// Botão do WhatsApp que aparece depois da abertura.
export function WhatsFlutuante() {
  const { scrollY } = useScroll();
  const opacidade = useTransform(scrollY, [400, 700], [0, 1]);
  const escala = useTransform(scrollY, [400, 700], [0.6, 1]);
  return (
    <motion.a
      href={whatsLink()}
      target="_blank"
      rel="noopener"
      aria-label="Conversar no WhatsApp"
      style={{ opacity: opacidade, scale: escala }}
      className="fixed bottom-5 right-5 z-40 flex size-[60px] items-center justify-center rounded-full bg-texto text-fundo shadow-[0_14px_34px_-14px_rgba(16,42,72,0.55)] transition-transform hover:-translate-y-0.5 active:scale-95"
    >
      <WhatsappLogo size={30} weight="bold" aria-hidden />
    </motion.a>
  );
}
