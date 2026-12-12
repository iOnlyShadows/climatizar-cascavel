"use client";

import { motion, motionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { AZUL, AZUL_CLARO, AZUL_MEDIO, BRANCO, CALOR, linha, Split, useForma, useTraco } from "./Split";

// quem pede menos movimento vê a cena pronta
const pronta = motionValue(1);

const etapas = [
  { de: 0, ate: 0.24, titulo: "Fim de tarde, quarto abafado.", texto: "Calor que não deixa dormir e ar que demora a gelar." },
  { de: 0.24, ate: 0.5, titulo: "Instalação no ponto certo.", texto: "Vácuo na tubulação, dreno com caimento e suporte firme. O ar chega onde você está." },
  { de: 0.5, ate: 0.76, titulo: "Higienização completa.", texto: "Filtro, serpentina, turbina e bandeja limpos. Sai ar frio, sem cheiro de mofo." },
  { de: 0.76, ate: 1.01, titulo: "23° e a conta sob controle.", texto: "Aparelho limpo gela mais rápido e gasta menos energia para entregar o mesmo frio." },
];

function Etapa({ p, de, ate, titulo, texto }: { p: MotionValue<number>; de: number; ate: number; titulo: string; texto: string }) {
  const primeira = de === 0;
  const ultima = ate > 1;
  const faixa = [primeira ? 0 : de - 0.03, primeira ? 0.001 : de + 0.03, ultima ? 0.999 : ate - 0.05, ultima ? 1 : ate];
  const opacidade = useTransform(p, faixa, [primeira ? 1 : 0, 1, 1, ultima ? 1 : 0]);
  const y = useTransform(p, faixa, [primeira ? 0 : 24, 0, 0, ultima ? 0 : -24]);
  return (
    <motion.div style={{ opacity: opacidade, y }} className="absolute inset-x-0 top-0">
      <h2 className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-bold leading-tight tracking-[-0.02em] text-balance">{titulo}</h2>
      <p className="mt-3 max-w-[36ch] text-texto-2 md:text-lg">{texto}</p>
    </motion.div>
  );
}

// trecho do progresso da rolagem que desenha um traço
function useTrecho(p: MotionValue<number>, de: number, ate: number) {
  return useTraco(useTransform(p, [de, ate], [0, 1]));
}

const ondasCalor = [130, 210, 290].map((x) => `M ${x} 400 q 7 -14 0 -28 t 0 -28 t 0 -28 t 0 -28`);
const correntes = [0, 1, 2, 3, 4].map((i) => {
  const x0 = 130 + i * 50;
  const lado = i / 4 - 0.5;
  return `M ${x0} 196 C ${x0 + lado * 10} 240, ${x0 + lado * 60} 290, ${x0 + lado * 120} 404`;
});
const poeira = [150, 185, 215, 250, 280];

export function Ligando() {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = reduzir ? pronta : scrollYProgress;

  // aparelho
  const desenho = useTransform(p, [0, 0.12], [0, 1]);
  const visor = useTransform(p, [0.08, 0.12], [0, 1]);
  const aberto = useTransform(p, [0.76, 0.82], [0, 1]);
  const tempN = useTransform(p, [0.18, 0.9], [32, 23]);
  const temperatura = useTransform(tempN, (v) => `${Math.round(v)}°`);
  const corTemp = useTransform(tempN, [32, 27.5, 23], [CALOR, "#6b7c8f", AZUL]);

  // 1. calor subindo no quarto
  const calor = useTrecho(p, 0.02, 0.16);
  const calorSome = useTransform(p, [0.3, 0.45], [0.7, 0]);
  const calorSobe = useTransform(p, [0, 0.45], [0, -40]);

  // 2. parede, tubulação e condensadora
  const parede = useTrecho(p, 0.22, 0.32);
  const tubo = useTrecho(p, 0.26, 0.4);
  const caixa = useForma(useTransform(p, [0.32, 0.46], [0, 1]));
  const grade = useTrecho(p, 0.38, 0.48);
  const giro = useTransform(p, [0.42, 1], [0, 1440]);

  // 3. filtro sai, solta a sujeira e volta limpo
  const filtroVe = useTransform(p, [0.52, 0.56, 0.68, 0.72], [0, 1, 1, 0]);
  const filtroSobe = useTransform(p, [0.52, 0.58, 0.66, 0.72], [0, -72, -72, 0]);
  const poeiraCai = useTransform(p, [0.58, 0.68], [0, 70]);
  const poeiraSome = useTransform(p, [0.57, 0.59, 0.66, 0.68], [0, 1, 1, 0]);

  // 4. o ar sai
  const ar = useTrecho(p, 0.8, 0.92);
  const fluxo = useTransform(p, [0.88, 0.95], [0, 0.85]);

  return (
    <section ref={ref} aria-label="Como a Climatizar deixa o ar do jeito certo" className="relative h-[380vh]">
      {/* fundo liso: o vento da página passa por trás da cena */}
      <div className="sticky top-0 flex h-[100dvh] items-center overflow-hidden bg-marinho pt-[72px]">
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-6 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="order-2 lg:order-1">
            <span className="block text-sm font-medium text-texto-2">No quarto agora</span>
            <motion.span style={{ color: corTemp }} className="block text-[clamp(4rem,9vw,8rem)] font-bold leading-none tracking-[-0.05em] tabular-nums">
              {temperatura}
            </motion.span>
            <div className="relative mt-6 h-[150px]">
              {etapas.map((e) => (
                <Etapa key={e.titulo} p={p} {...e} />
              ))}
            </div>
          </div>

          <svg viewBox="0 0 640 430" className="order-1 h-auto max-h-[52dvh] w-full lg:order-2 lg:max-h-[78dvh]" role="img" aria-label="Desenho de uma instalação de split: aparelho na parede, tubulação até a condensadora do lado de fora">
            {/* calor */}
            <motion.g style={{ opacity: calorSome, y: calorSobe }}>
              {ondasCalor.map((d) => (
                <motion.path key={d} d={d} {...linha} stroke={CALOR} style={calor} />
              ))}
            </motion.g>

            {/* parede externa e chão */}
            <motion.path d="M 400 20 V 410" {...linha} stroke="#c8d5e2" style={parede} />
            <motion.path d="M 20 410 H 620" {...linha} stroke="#c8d5e2" style={parede} />

            {/* tubulação atravessando a parede */}
            <motion.path d="M 370 140 H 476 Q 490 140 490 154 V 262" {...linha} strokeWidth={4} style={tubo} />

            {/* condensadora */}
            <motion.rect x={420} y={262} width={170} height={128} rx={14} {...linha} fill={BRANCO} style={caixa} />
            <motion.circle cx={486} cy={326} r={42} {...linha} fill={AZUL_CLARO} style={caixa} />
            {[548, 560, 572].map((x) => (
              <motion.path key={x} d={`M ${x} 286 V 366`} {...linha} stroke={AZUL_MEDIO} style={grade} />
            ))}
            <motion.g style={{ rotate: giro, opacity: caixa.opacity }}>
              <circle cx={486} cy={326} r={42} fill="none" stroke="none" />
              {[0, 120, 240].map((a) => (
                <path key={a} d="M 486 326 q 22 -6 30 -30" {...linha} transform={`rotate(${a} 486 326)`} />
              ))}
              <circle cx={486} cy={326} r={6} fill={AZUL} />
            </motion.g>

            {/* filtro saindo para limpeza */}
            <motion.g style={{ opacity: filtroVe, y: filtroSobe }}>
              <rect x={130} y={92} width={180} height={30} rx={6} {...linha} fill={BRANCO} />
              {Array.from({ length: 8 }).map((_, i) => (
                <path key={i} d={`M ${152 + i * 20} 96 V 118`} {...linha} stroke={AZUL_MEDIO} />
              ))}
            </motion.g>
            <motion.g style={{ opacity: poeiraSome, y: poeiraCai }}>
              {poeira.map((x, i) => (
                <circle key={x} cx={x} cy={56 + (i % 2) * 8} r={2} fill="#9aa9b8" />
              ))}
            </motion.g>

            {/* aparelho */}
            <Split desenho={desenho} aberto={aberto} visor={visor} temperatura={temperatura} x={90} y={84} />

            {/* ar no quarto */}
            {correntes.map((d, i) => (
              <g key={d}>
                <motion.path d={d} {...linha} stroke="#c9e2f7" style={ar} />
                <motion.path d={d} {...linha} stroke={AZUL_MEDIO} strokeWidth={3} strokeDasharray="34 166" className="sopro" style={{ opacity: fluxo, animationDuration: "4.5s", animationDelay: `${-i * 0.9}s` }} />
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
