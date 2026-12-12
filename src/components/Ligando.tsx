"use client";

import { motion, motionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { SplitVivo } from "./SplitVivo";

// valor fixo para quem pede menos movimento (aparelho já ligado e aberto)
const ligadoFixo = motionValue(1);

const etapas = [
  { de: 0, ate: 0.24, titulo: "Fim de tarde, quarto abafado.", texto: "Calor que não deixa dormir e ar que demora a gelar." },
  { de: 0.24, ate: 0.5, titulo: "Instalação no ponto certo.", texto: "Vácuo na tubulação, dreno com caimento e suporte firme. O ar chega onde você está." },
  { de: 0.5, ate: 0.76, titulo: "Higienização completa.", texto: "Filtro, serpentina, turbina e bandeja limpos. Sai ar frio, sem cheiro de mofo." },
  { de: 0.76, ate: 1.01, titulo: "23° e a conta sob controle.", texto: "Aparelho limpo gela mais rápido e gasta menos energia para entregar o mesmo frio." },
];

// boca de saída do ar no desenho vai de 11% a 89% da largura; o leque fica 1,6x mais largo
const faixas = Array.from({ length: 15 }).map((_, i) => {
  const u = i / 14;
  const x0 = 256 + u * 488;
  const lado = u - 0.5;
  return `M ${x0} 0 C ${x0 + lado * 90} 150, ${x0 + lado * 520} 300, ${500 + lado * 1300} 720`;
});

const flocos = Array.from({ length: 26 }).map((_, i) => ({
  x: 18 + ((i * 37) % 64),
  atraso: ((i * 0.73) % 6).toFixed(2),
  duracao: (5 + ((i * 1.3) % 4)).toFixed(2),
  tam: 2 + (i % 3),
}));

function Etapa({ p, de, ate, titulo, texto }: { p: MotionValue<number>; de: number; ate: number; titulo: string; texto: string }) {
  const primeira = de === 0;
  const ultima = ate > 1;
  // faixas sempre crescentes e dentro de 0..1
  const faixa = [primeira ? 0 : de - 0.03, primeira ? 0.001 : de + 0.03, ultima ? 0.999 : ate - 0.05, ultima ? 1 : ate];
  const opacidade = useTransform(p, faixa, [primeira ? 1 : 0, 1, 1, ultima ? 1 : 0]);
  const y = useTransform(p, faixa, [primeira ? 0 : 30, 0, 0, ultima ? 0 : -30]);
  return (
    <motion.div style={{ opacity: opacidade, y }} className="absolute inset-x-0 bottom-0">
      <h2 className="text-[clamp(1.6rem,3vw,2.5rem)] font-bold leading-tight tracking-[-0.02em] text-balance">{titulo}</h2>
      <p className="mt-3 max-w-[38ch] text-texto-2 md:text-lg">{texto}</p>
    </motion.div>
  );
}

export function Ligando() {
  const ref = useRef<HTMLElement>(null);
  const reduzir = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const ligado = useTransform(p, [0.03, 0.12], [0, 1]);
  const aberto = useTransform(p, [0.1, 0.24], [0, 1]);
  const tempN = useTransform(p, [0.18, 0.86], [32, 23]);
  const temperatura = useTransform(tempN, (v) => `${Math.round(v)}°`);
  const corTemp = useTransform(tempN, [32, 23], ["#ff9a52", "#91d4f5"]);
  const ar = useTransform(p, [0.2, 0.55], [0, 1]);
  const fluxo = useTransform(p, [0.3, 0.5], [0, 1]);
  const calor = useTransform(p, [0.1, 0.8], [0.55, 0]);
  const frio = useTransform(p, [0.3, 0.9], [0, 0.5]);
  const trilho = useTransform(p, [0, 1], [0, 1]);
  const aproxima = useTransform(p, [0, 1], [0.94, 1.04]);

  return (
    <section ref={ref} aria-label="Como a Climatizar deixa o ar do jeito certo" className="relative h-[420vh] bg-marinho">
      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        {/* calor que vai embora e frio que chega */}
        <motion.div style={{ opacity: calor }} className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_70%,rgba(255,154,82,0.55),transparent_70%)]" />
        <motion.div style={{ opacity: frio }} className="absolute inset-0 bg-[radial-gradient(80%_70%_at_50%_35%,rgba(31,134,216,0.55),transparent_70%)]" />

        <motion.div style={reduzir ? undefined : { scale: aproxima }} className="absolute inset-x-0 top-[13vh] mx-auto w-[min(880px,90vw)]">
          <SplitVivo
            ligado={reduzir ? ligadoFixo : ligado}
            aberto={reduzir ? ligadoFixo : aberto}
            temperatura={temperatura}
            className="relative z-10 h-auto w-full drop-shadow-[0_0_22px_rgba(145,212,245,0.45)]"
          />
          {/* leque de ar saindo da aleta */}
          <svg viewBox="0 0 1000 720" className="pointer-events-none absolute left-1/2 top-[74%] w-[160%] -translate-x-1/2 overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="lg-ar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#e9f7fe" stopOpacity="0.95" />
                <stop offset="0.6" stopColor="#91d4f5" stopOpacity="0.35" />
                <stop offset="1" stopColor="#91d4f5" stopOpacity="0" />
              </linearGradient>
            </defs>
            {faixas.map((d, i) => (
              <motion.path key={i} d={d} fill="none" stroke="url(#lg-ar)" strokeWidth={1.2} strokeOpacity={0.45} style={{ pathLength: reduzir ? ligadoFixo : ar }} />
            ))}
            <motion.g style={{ opacity: reduzir ? 1 : fluxo }}>
              {faixas.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke="url(#lg-ar)"
                  strokeWidth={2 + (i % 3)}
                  strokeLinecap="round"
                  strokeDasharray={`${90 + (i % 4) * 30} 410`}
                  className={i % 2 ? "sopro" : "sopro-lento"}
                  style={{ animationDelay: `${-i * 0.7}s`, filter: "drop-shadow(0 0 6px rgba(145,212,245,0.8))" }}
                />
              ))}
              {flocos.map((f, i) => (
                <circle
                  key={`f${i}`}
                  cx={f.x * 10}
                  cy={10}
                  r={f.tam}
                  fill="#e9f7fe"
                  className="floco"
                  style={{ animationDelay: `${f.atraso}s`, animationDuration: `${f.duracao}s` }}
                />
              ))}
            </motion.g>
          </svg>
        </motion.div>

        {/* temperatura grande e etapas */}
        <div className="absolute inset-x-0 bottom-[7vh] mx-auto grid max-w-[1320px] items-end gap-6 px-5 md:grid-cols-[auto_1fr] md:gap-16 md:px-8">
          <div className="leading-none">
            <span className="mb-2 block text-sm font-medium text-texto-2">No quarto agora</span>
            <motion.span style={{ color: corTemp }} className="block text-[clamp(4.5rem,11vw,9.5rem)] font-bold tracking-[-0.05em] tabular-nums">
              {temperatura}
            </motion.span>
          </div>
          <div className="relative h-[150px] md:h-[140px]">
            {etapas.map((e) => (
              <Etapa key={e.titulo} p={p} {...e} />
            ))}
          </div>
        </div>

        {/* trilho de progresso */}
        <div className="absolute right-5 top-1/2 hidden h-40 w-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-ciano/15 md:block" aria-hidden="true">
          <motion.div style={{ scaleY: trilho, originY: 0 }} className="h-full w-full bg-ciano" />
        </div>
      </div>
    </section>
  );
}
