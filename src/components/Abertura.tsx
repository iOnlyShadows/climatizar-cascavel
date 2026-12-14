"use client";

import { WhatsappLogo } from "@phosphor-icons/react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { whatsLink, WHATSAPP_VISIVEL } from "@/lib/config";
import { Split } from "./Split";

const suave = [0.65, 0, 0.35, 1] as const;

const sobe = {
  oculto: { opacity: 0, y: 22 },
  visivel: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.15 + i * 0.12, ease: [0.16, 1, 0.3, 1] as const } }),
};

export function Abertura() {
  const reduzir = useReducedMotion();

  const desenho = useMotionValue(0);
  const aberto = useMotionValue(0);
  const visor = useMotionValue(0);

  // entrada: o contorno se desenha, preenche, o visor acende e a aleta abre (o vento e os fios saem em seguida)
  useEffect(() => {
    if (reduzir) {
      [desenho, aberto, visor].forEach((v) => v.set(1));
      return;
    }
    const passos = [
      animate(desenho, 1, { duration: 2, delay: 0.3, ease: suave }),
      animate(visor, 1, { duration: 0.4, delay: 2.1 }),
      animate(aberto, 1, { duration: 0.8, delay: 2.3, ease: suave }),
    ];
    return () => passos.forEach((p) => p.stop());
  }, [reduzir, desenho, aberto, visor]);

  return (
    <section id="topo" className="relative overflow-x-clip pt-[72px]">
      {/* o aparelho fica atrás do conteúdo */}
      <div className="pointer-events-none absolute right-[4%] top-[96px] w-[92%] max-w-[840px] lg:right-[3%] lg:top-[18%] lg:w-[56%]" aria-hidden="true">
        <svg viewBox="-4 -4 288 124" className="h-auto w-full overflow-visible">
          <Split desenho={desenho} aberto={aberto} visor={visor} temperatura="23°" marcarSaida />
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
          {/* alvo dos fios de vento: eles dão a volta aqui e o botão pulsa de leve */}
          <span data-alvo-ar className="inline-flex">
            <a href="#orcamento" className="inline-flex h-13 items-center rounded-full bg-texto px-7 font-semibold text-fundo transition-[background-color,transform] duration-300 hover:bg-[#1c3550] active:scale-[0.97]">
              Pedir orçamento
            </a>
          </span>
          <a href={whatsLink()} target="_blank" rel="noopener" className="inline-flex h-13 items-center gap-2.5 rounded-full border border-texto/15 bg-fundo px-6 font-semibold transition-colors duration-300 hover:border-texto/40">
            <WhatsappLogo size={20} className="text-[#1f9d55]" aria-hidden />
            {WHATSAPP_VISIVEL}
          </a>
        </motion.div>

      </div>
    </section>
  );
}
