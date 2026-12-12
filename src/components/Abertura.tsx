"use client";

import { Minus, Plus, Power, WhatsappLogo } from "@phosphor-icons/react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { whatsLink, WHATSAPP_VISIVEL } from "@/lib/config";
import { Split } from "./Split";
import { TEMP_MAX, TEMP_MIN, useVento } from "./Vento";

const suave = [0.65, 0, 0.35, 1] as const;

const sobe = {
  oculto: { opacity: 0, y: 22 },
  visivel: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.15 + i * 0.12, ease: [0.16, 1, 0.3, 1] as const } }),
};

export function Abertura() {
  const reduzir = useReducedMotion();
  const { ligado, setLigado, temp, setTemp } = useVento();
  const pronto = useRef(false);

  const desenho = useMotionValue(0);
  const aberto = useMotionValue(0);
  const visor = useMotionValue(0);

  // entrada: o contorno se desenha, preenche, o visor acende e a aleta abre (o vento sai em seguida)
  useEffect(() => {
    if (reduzir) {
      [desenho, aberto, visor].forEach((v) => v.set(1));
      pronto.current = true;
      return;
    }
    const passos = [
      animate(desenho, 1, { duration: 2, delay: 0.3, ease: suave }),
      animate(visor, 1, { duration: 0.4, delay: 2.1 }),
      animate(aberto, 1, { duration: 0.8, delay: 2.3, ease: suave }),
    ];
    const t = setTimeout(() => (pronto.current = true), 3200);
    return () => {
      passos.forEach((p) => p.stop());
      clearTimeout(t);
    };
  }, [reduzir, desenho, aberto, visor]);

  useEffect(() => {
    if (!pronto.current) return;
    const d = reduzir ? 0 : 1;
    const passos = ligado
      ? [animate(visor, 1, { duration: 0.3 * d }), animate(aberto, 1, { duration: 0.7 * d, delay: 0.15 * d, ease: suave })]
      : [animate(aberto, 0, { duration: 0.7 * d, delay: 0.5 * d, ease: suave }), animate(visor, 0, { duration: 0.3 * d, delay: 1 * d })];
    return () => passos.forEach((p) => p.stop());
  }, [ligado, reduzir, visor, aberto]);

  const ajustar = (passo: number) => {
    if (!ligado) setLigado(true);
    setTemp((t) => Math.max(TEMP_MIN, Math.min(TEMP_MAX, t + passo)));
  };

  return (
    <section id="topo" className="relative overflow-x-clip pt-[72px]">
      {/* o aparelho fica atrás do conteúdo */}
      <div className="pointer-events-none absolute right-[4%] top-[96px] w-[92%] max-w-[860px] lg:right-[-1%] lg:top-[18%] lg:w-[60%]" aria-hidden="true">
        <svg viewBox="-4 -4 288 124" className="h-auto w-full overflow-visible">
          <Split desenho={desenho} aberto={aberto} visor={visor} temperatura={`${temp}°`} marcarSaida />
        </svg>
      </div>

      <div className="relative mx-auto flex min-h-[calc(100dvh-72px)] max-w-[1320px] flex-col justify-center px-5 pb-16 pt-[44vw] md:px-8 lg:pb-24 lg:pt-10">
        <motion.h1
          custom={0}
          initial={reduzir ? false : "oculto"}
          animate="visivel"
          variants={sobe}
          className="max-w-[15ch] text-[clamp(2.5rem,5vw,4.4rem)] font-bold leading-[1.06] tracking-[-0.035em]"
        >
          Ar gelado e limpo, <em className="inline-block pb-1 font-semibold text-ciano">do jeito certo</em>
        </motion.h1>
        <motion.p custom={1} initial={reduzir ? false : "oculto"} animate="visivel" variants={sobe} className="mt-6 max-w-[38ch] text-[1.05rem] leading-relaxed text-texto-2 md:text-lg">
          Venda, instalação, higienização e manutenção de ar-condicionado em Cascavel e região. Orçamento rápido pelo WhatsApp.
        </motion.p>
        <motion.div custom={2} initial={reduzir ? false : "oculto"} animate="visivel" variants={sobe} className="mt-9 flex flex-wrap items-center gap-3">
          <a href="#orcamento" className="inline-flex h-13 items-center rounded-full bg-texto px-7 font-semibold text-fundo transition-[background-color,transform] duration-300 hover:bg-[#1c3550] active:scale-[0.97]">
            Pedir orçamento
          </a>
          <a href={whatsLink()} target="_blank" rel="noopener" className="inline-flex h-13 items-center gap-2.5 rounded-full border border-texto/15 bg-fundo px-6 font-semibold transition-colors duration-300 hover:border-texto/40">
            <WhatsappLogo size={20} className="text-[#1f9d55]" aria-hidden />
            {WHATSAPP_VISIVEL}
          </a>
        </motion.div>

        <motion.div
          initial={reduzir ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: reduzir ? 0 : 3, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 flex items-center gap-4"
        >
          <div role="group" aria-label="Controle do ar-condicionado" className="flex items-center gap-1 rounded-full border border-texto/12 bg-fundo p-1.5 shadow-[0_10px_30px_-18px_rgba(16,42,72,0.35)]">
            <button
              type="button"
              onClick={() => setLigado((v) => !v)}
              aria-pressed={ligado}
              aria-label={ligado ? "Desligar" : "Ligar"}
              className={`flex size-11 items-center justify-center rounded-full transition-colors ${ligado ? "bg-ciano text-fundo" : "bg-fundo-2 text-texto-2 hover:text-texto"}`}
            >
              <Power size={20} weight="bold" aria-hidden />
            </button>
            <button type="button" onClick={() => ajustar(-1)} disabled={temp <= TEMP_MIN} aria-label="Diminuir temperatura" className="flex size-11 items-center justify-center rounded-full text-texto-2 transition-colors hover:text-texto disabled:opacity-30">
              <Minus size={18} weight="bold" aria-hidden />
            </button>
            <span aria-live="polite" className="w-11 text-center font-semibold tabular-nums">
              {temp}°
            </span>
            <button type="button" onClick={() => ajustar(1)} disabled={temp >= TEMP_MAX} aria-label="Aumentar temperatura" className="flex size-11 items-center justify-center rounded-full text-texto-2 transition-colors hover:text-texto disabled:opacity-30">
              <Plus size={18} weight="bold" aria-hidden />
            </button>
          </div>
          <span className="max-w-[16ch] text-sm leading-snug text-texto-2">Mexa no controle e veja o vento mudar.</span>
        </motion.div>
      </div>
    </section>
  );
}
