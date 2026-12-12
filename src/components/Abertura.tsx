"use client";

import { Minus, Plus, Power, WhatsappLogo } from "@phosphor-icons/react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { whatsLink, WHATSAPP_VISIVEL } from "@/lib/config";
import { linha, Split, useTraco } from "./Split";

const suave = [0.65, 0, 0.35, 1] as const;
const MIN = 17;
const MAX = 30;

const sobe = {
  oculto: { opacity: 0, y: 22 },
  visivel: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.15 + i * 0.12, ease: [0.16, 1, 0.3, 1] as const } }),
};

// 7 correntes de ar; acendem do centro para fora conforme a temperatura cai
const LINHAS = 7;
const ordemCentro = [3, 2, 4, 1, 5, 0, 6];

function Corrente({ i, ar, curva, ativa, temp }: { i: number; ar: MotionValue<number>; curva: MotionValue<number>; ativa: boolean; temp: number }) {
  const lado = i / (LINHAS - 1) - 0.5;
  const x0 = 70 + (i / (LINHAS - 1)) * 180;
  const d = useTransform(curva, (b) => {
    const x3 = x0 + lado * 150 + b * 120;
    return `M ${x0} 142 C ${x0 + lado * 8 + b * 6} 190, ${x0 + lado * 70 + b * 55} 240, ${x3} 330`;
  });
  const traco = useTraco(ar);
  const fluxo = useTransform(ar, [0.75, 1], [0, 0.85]);
  // mais frio, mais rápido
  const duracao = 3.2 + ((temp - MIN) / (MAX - MIN)) * 5;

  return (
    <motion.g initial={false} animate={{ opacity: ativa ? 1 : 0 }} transition={{ duration: 0.6, ease: suave }}>
      <motion.path d={d} {...linha} strokeOpacity={0.22} style={traco} />
      <motion.path
        d={d}
        {...linha}
        strokeDasharray="34 166"
        className="sopro"
        style={{ opacity: fluxo, animationDuration: `${duracao}s`, animationDelay: `${-i * 0.9}s` }}
      />
    </motion.g>
  );
}

export function Abertura() {
  const reduzir = useReducedMotion();
  const [ligado, setLigado] = useState(true);
  const [temp, setTemp] = useState(23);
  const pronto = useRef(false);

  const desenho = useMotionValue(0);
  const aberto = useMotionValue(0);
  const visor = useMotionValue(0);
  const ar = useMotionValue(0);

  // entrada: o contorno se desenha, o visor acende, a aleta abre e o ar sai
  useEffect(() => {
    if (reduzir) {
      [desenho, aberto, visor, ar].forEach((v) => v.set(1));
      pronto.current = true;
      return;
    }
    const passos = [
      animate(desenho, 1, { duration: 2, delay: 0.4, ease: suave }),
      animate(visor, 1, { duration: 0.5, delay: 2.2 }),
      animate(aberto, 1, { duration: 0.9, delay: 2.4, ease: suave }),
      animate(ar, 1, { duration: 1.6, delay: 2.7, ease: suave }),
    ];
    const t = setTimeout(() => (pronto.current = true), 4300);
    return () => {
      passos.forEach((p) => p.stop());
      clearTimeout(t);
    };
  }, [reduzir, desenho, aberto, visor, ar]);

  // controle: desligar fecha a aleta e recolhe o ar
  useEffect(() => {
    if (!pronto.current) return;
    const alvo = ligado ? 1 : 0;
    const d = reduzir ? 0 : 1;
    const passos = ligado
      ? [animate(visor, 1, { duration: 0.3 * d }), animate(aberto, 1, { duration: 0.7 * d, delay: 0.2 * d, ease: suave }), animate(ar, 1, { duration: 1.2 * d, delay: 0.6 * d, ease: suave })]
      : [animate(ar, alvo, { duration: 0.6 * d, ease: suave }), animate(aberto, 0, { duration: 0.7 * d, delay: 0.4 * d, ease: suave }), animate(visor, 0, { duration: 0.3 * d, delay: 0.9 * d })];
    return () => passos.forEach((p) => p.stop());
  }, [ligado, reduzir, visor, aberto, ar]);

  // o ar se inclina para onde o ponteiro está
  const ponteiro = useMotionValue(0);
  const curva = useSpring(ponteiro, { stiffness: 60, damping: 18 });
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (reduzir || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    ponteiro.set(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)));
  };

  const quantas = Math.round(2 + ((MAX - temp) / (MAX - MIN)) * (LINHAS - 2));
  const ajustar = (passo: number) => {
    if (!ligado) setLigado(true);
    setTemp((t) => Math.max(MIN, Math.min(MAX, t + passo)));
  };

  return (
    <section id="topo" className="relative overflow-hidden bg-marinho pt-[72px]">
      <div className="mx-auto grid min-h-[calc(100dvh-72px)] max-w-[1320px] items-center gap-10 px-5 py-14 md:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:py-0">
        <div>
          <motion.h1
            custom={0}
            initial={reduzir ? false : "oculto"}
            animate="visivel"
            variants={sobe}
            className="max-w-[16ch] text-[clamp(2.4rem,4.6vw,4rem)] font-bold leading-[1.08] tracking-[-0.03em]"
          >
            Ar gelado e limpo, <em className="inline-block pb-1 font-semibold text-ciano">do jeito certo</em>
          </motion.h1>
          <motion.p custom={1} initial={reduzir ? false : "oculto"} animate="visivel" variants={sobe} className="mt-6 max-w-[40ch] text-[1.05rem] leading-relaxed text-texto-2 md:text-lg">
            Venda, instalação, higienização e manutenção de ar-condicionado em Cascavel e região. Orçamento rápido pelo WhatsApp.
          </motion.p>
          <motion.div custom={2} initial={reduzir ? false : "oculto"} animate="visivel" variants={sobe} className="mt-9 flex flex-wrap gap-3">
            <a href="#orcamento" className="inline-flex h-13 items-center rounded-full bg-ciano px-7 font-semibold text-fundo transition-[background-color,transform] duration-300 hover:bg-ciano-forte active:scale-[0.97]">
              Pedir orçamento
            </a>
            <a href={whatsLink()} target="_blank" rel="noopener" className="inline-flex h-13 items-center gap-2.5 rounded-full border border-texto/20 px-6 font-semibold transition-colors duration-300 hover:border-texto/50">
              <WhatsappLogo size={20} className="text-ciano" aria-hidden />
              {WHATSAPP_VISIVEL}
            </a>
          </motion.div>
        </div>

        <div onPointerMove={mover} onPointerLeave={() => ponteiro.set(0)} className="mx-auto w-full max-w-[560px]">
          <svg viewBox="0 0 320 330" className="h-auto w-full overflow-visible" role="img" aria-label={`Desenho de um ar-condicionado ${ligado ? `ligado em ${temp} graus` : "desligado"}`}>
            <Split desenho={desenho} aberto={aberto} visor={visor} temperatura={`${temp}°`} x={20} y={20} />
            {Array.from({ length: LINHAS }).map((_, i) => (
              <Corrente key={i} i={i} ar={ar} curva={curva} temp={temp} ativa={ligado && ordemCentro.indexOf(i) < quantas} />
            ))}
          </svg>

          <motion.div
            initial={reduzir ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: reduzir ? 0 : 3.4, ease: [0.16, 1, 0.3, 1] }}
            role="group"
            aria-label="Controle do ar-condicionado"
            className="mx-auto mt-2 flex w-fit items-center gap-1 rounded-full border border-texto/15 p-1.5"
          >
            <button
              type="button"
              onClick={() => setLigado((v) => !v)}
              aria-pressed={ligado}
              aria-label={ligado ? "Desligar" : "Ligar"}
              className={`flex size-11 items-center justify-center rounded-full transition-colors ${ligado ? "bg-ciano text-fundo" : "text-texto-2 hover:text-texto"}`}
            >
              <Power size={20} weight="bold" aria-hidden />
            </button>
            <button type="button" onClick={() => ajustar(-1)} disabled={temp <= MIN} aria-label="Diminuir temperatura" className="flex size-11 items-center justify-center rounded-full text-texto-2 transition-colors hover:text-texto disabled:opacity-30">
              <Minus size={18} weight="bold" aria-hidden />
            </button>
            <span aria-live="polite" className="w-12 text-center font-semibold tabular-nums">
              {temp}°
            </span>
            <button type="button" onClick={() => ajustar(1)} disabled={temp >= MAX} aria-label="Aumentar temperatura" className="flex size-11 items-center justify-center rounded-full text-texto-2 transition-colors hover:text-texto disabled:opacity-30">
              <Plus size={18} weight="bold" aria-hidden />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
