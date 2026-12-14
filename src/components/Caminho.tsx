"use client";

import { animate, motion, motionValue, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { AZUL, AZUL_CLARO, AZUL_MEDIO, BRANCO, CALOR, linha, Split, useForma, useTraco } from "./Split";

// Seção 2: o caminho do quarto abafado até o ar do jeito certo, em quatro blocos em ziguezague.
// A página rola normal. Cada bloco se desenha quando aparece, a temperatura cai do bloco anterior
// até a dele e o vento dá uma volta em torno dele. O vento principal da página passa entre os blocos.

const fechado = motionValue(0);
const suave = [0.65, 0, 0.35, 1] as const;

type Desenho = ComponentType<{ p: MotionValue<number>; temperatura: MotionValue<string> }>;

// 1. quarto abafado: aparelho desligado e calor subindo
function Quente({ p, temperatura }: { p: MotionValue<number>; temperatura: MotionValue<string> }) {
  const desenho = useTransform(p, [0, 0.6], [0, 1]);
  const visor = useTransform(p, [0.55, 0.7], [0, 1]);
  const calor = useTraco(useTransform(p, [0.45, 1], [0, 1]));
  return (
    <>
      <Split desenho={desenho} aberto={fechado} visor={visor} temperatura={temperatura} x={70} y={16} />
      <g className="ondula">
        {[150, 210, 270].map((x) => (
          <motion.path key={x} d={`M ${x} 222 q 8 -12 0 -24 t 0 -24 t 0 -24`} {...linha} stroke={CALOR} style={calor} />
        ))}
      </g>
    </>
  );
}

// 2. instalação: aparelho na parede, tubulação atravessando até a condensadora lá fora
function Instalacao({ p, temperatura }: { p: MotionValue<number>; temperatura: MotionValue<string> }) {
  const desenho = useTransform(p, [0, 0.55], [0, 1]);
  const visor = useTransform(p, [0.5, 0.65], [0, 1]);
  const parede = useTraco(useTransform(p, [0.15, 0.45], [0, 1]));
  const tubo = useTraco(useTransform(p, [0.4, 0.7], [0, 1]));
  const caixa = useForma(useTransform(p, [0.6, 0.95], [0, 1]));
  const pas = useTransform(p, [0.85, 1], [0, 1]);
  return (
    <>
      <motion.path d="M 318 8 V 224" {...linha} stroke="#c8d5e2" style={parede} />
      <motion.path d="M 296 58 H 350 Q 364 58 364 72 V 128" {...linha} strokeWidth={4} style={tubo} />
      <motion.rect x={326} y={128} width={86} height={88} rx={12} {...linha} fill={BRANCO} style={caixa} />
      <motion.circle cx={360} cy={172} r={25} {...linha} fill={AZUL_CLARO} style={caixa} />
      <motion.path d="M 398 144 V 200" {...linha} stroke={AZUL_MEDIO} style={caixa} />
      <motion.g style={{ opacity: pas }}>
        <g className="gira" style={{ transformOrigin: "360px 172px" }}>
          {[0, 120, 240].map((a) => (
            <path key={a} d="M 360 172 q 14 -4 19 -19" {...linha} transform={`rotate(${a} 360 172)`} />
          ))}
        </g>
        <circle cx={360} cy={172} r={4.5} fill={AZUL} />
      </motion.g>
      <Split desenho={desenho} aberto={fechado} visor={visor} temperatura={temperatura} x={16} y={24} />
    </>
  );
}

// 3. higienização: o filtro sai, solta a sujeira e o aparelho fica limpo
function Higienizacao({ p, temperatura }: { p: MotionValue<number>; temperatura: MotionValue<string> }) {
  const desenho = useTransform(p, [0, 0.55], [0, 1]);
  const visor = useTransform(p, [0.5, 0.65], [0, 1]);
  const filtro = useForma(useTransform(p, [0.45, 0.85], [0, 1]));
  const grade = useTraco(useTransform(p, [0.7, 1], [0, 1]));
  const poeira = useTransform(p, [0.85, 1], [0, 1]);
  return (
    <>
      <g className="flutua">
        <motion.rect x={110} y={20} width={200} height={32} rx={7} {...linha} fill={BRANCO} style={filtro} />
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.path key={i} d={`M ${134 + i * 22} 26 V 46`} {...linha} stroke={AZUL_MEDIO} style={grade} />
        ))}
      </g>
      <motion.g style={{ opacity: poeira }}>
        {[140, 178, 214, 252, 286].map((x, i) => (
          <circle key={x} cx={x} cy={64 + (i % 2) * 6} r={2.6} fill="#9aa9b8" className="cai" style={{ animationDelay: `${-i * 0.5}s` }} />
        ))}
      </motion.g>
      <Split desenho={desenho} aberto={fechado} visor={visor} temperatura={temperatura} x={70} y={100} />
    </>
  );
}

// 4. resultado: aleta aberta e o ar frio saindo
const correntes = [0, 1, 2, 3, 4].map((i) => {
  const x0 = 120 + i * 45;
  const lado = i / 4 - 0.5;
  return `M ${x0} 128 C ${x0 + lado * 10} 160, ${x0 + lado * 50} 190, ${x0 + lado * 100} 226`;
});

function Resultado({ p, temperatura }: { p: MotionValue<number>; temperatura: MotionValue<string> }) {
  const desenho = useTransform(p, [0, 0.55], [0, 1]);
  const visor = useTransform(p, [0.5, 0.65], [0, 1]);
  const aberto = useTransform(p, [0.6, 0.8], [0, 1]);
  const ar = useTraco(useTransform(p, [0.75, 1], [0, 1]));
  const sopro = useTransform(p, [0.9, 1], [0, 0.85]);
  return (
    <>
      <Split desenho={desenho} aberto={aberto} visor={visor} temperatura={temperatura} x={70} y={12} />
      {correntes.map((d, i) => (
        <g key={d}>
          <motion.path d={d} {...linha} stroke="#c9e2f7" style={ar} />
          <motion.path d={d} {...linha} stroke={AZUL_MEDIO} strokeWidth={3} strokeDasharray="34 166" className="sopro" style={{ opacity: sopro, animationDuration: "4.5s", animationDelay: `${-i * 0.9}s` }} />
        </g>
      ))}
    </>
  );
}

const etapas: { de: number; temp: number; titulo: string; texto: string; Desenho: Desenho; rotulo: string }[] = [
  { de: 34, temp: 32, titulo: "Fim de tarde, quarto abafado.", texto: "Calor que não deixa dormir e ar que demora a gelar.", Desenho: Quente, rotulo: "Aparelho desligado com calor subindo no quarto" },
  { de: 32, temp: 30, titulo: "Instalação no ponto certo.", texto: "Vácuo na tubulação, dreno com caimento e suporte firme. O ar chega onde você está.", Desenho: Instalacao, rotulo: "Split na parede com a tubulação até a condensadora do lado de fora" },
  { de: 30, temp: 27, titulo: "Higienização completa.", texto: "Filtro, serpentina, turbina e bandeja limpos. Sai ar frio, sem cheiro de mofo.", Desenho: Higienizacao, rotulo: "Filtro fora do aparelho, soltando a sujeira" },
  { de: 27, temp: 23, titulo: "23° e a conta sob controle.", texto: "Aparelho limpo gela mais rápido e gasta menos energia para entregar o mesmo frio.", Desenho: Resultado, rotulo: "Aparelho ligado com o ar frio saindo" },
];

// distância da volta de vento até a borda do bloco
const FOLGA = 14;

function Parada({ i, etapa }: { i: number; etapa: (typeof etapas)[number] }) {
  const caixa = useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();
  const visto = useInView(caixa, { once: true, amount: 0.35 });
  const p = useMotionValue(reduzir ? 1 : 0);
  const volta = useMotionValue(reduzir ? 1 : 0);
  const t = useMotionValue(reduzir ? etapa.temp : etapa.de);
  const [tam, setTam] = useState({ w: 0, h: 0 });
  const esquerda = i % 2 === 0;

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTam({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!visto || reduzir) return;
    const passos = [
      animate(p, 1, { duration: 1.7, ease: suave }),
      animate(volta, 1, { duration: 1.6, delay: 0.1, ease: suave }),
      animate(t, etapa.temp, { duration: 1.4, delay: 0.3, ease: "easeOut" }),
    ];
    return () => passos.forEach((x) => x.stop());
  }, [visto, reduzir, p, volta, t, etapa.temp]);

  const temperatura = useTransform(t, (v) => `${Math.round(v)}°`);
  const cor = useTransform(t, [32, 27.5, 23], [CALOR, "#6b7c8f", AZUL]);
  const voltaTraco = useTraco(volta);
  const cometa = useTransform(volta, (v) => 0.07 - v);
  const cometaVe = useTransform(volta, [0, 0.05, 0.85, 1], [0, 1, 1, 0]);
  const W = tam.w + FOLGA * 2;
  const H = tam.h + FOLGA * 2;
  const { Desenho } = etapa;

  return (
    <div
      ref={caixa}
      data-parada-ar={esquerda ? "esq" : "dir"}
      className={`relative md:w-[46%] ${esquerda ? "md:self-start" : "md:self-end"} ${i > 0 ? "md:-mt-24" : ""}`}
    >
      {/* o vento dá uma volta no bloco: começa pelo canto de onde o vento principal chega */}
      {tam.w > 0 && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute overflow-visible" style={{ left: -FOLGA, top: -FOLGA }} aria-hidden="true">
          <g transform={esquerda ? `translate(${W} 0) scale(-1 1)` : undefined}>
            <motion.rect x={1.5} y={1.5} width={W - 3} height={H - 3} rx={32} fill="none" stroke="#c9e2f7" strokeWidth={2} strokeLinecap="round" style={voltaTraco} />
            <motion.rect x={1.5} y={1.5} width={W - 3} height={H - 3} rx={32} fill="none" stroke={AZUL_MEDIO} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray="0.07 0.93" style={{ strokeDashoffset: cometa, opacity: cometaVe }} />
          </g>
        </svg>
      )}
      <motion.article
        initial={reduzir ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-[24px] border border-texto/10 bg-fundo p-3 shadow-[0_24px_50px_-34px_rgba(16,42,72,0.35)] md:p-4"
      >
        <div className="rounded-[18px] bg-marinho">
          <svg viewBox="0 0 420 236" className="h-auto w-full" role="img" aria-label={etapa.rotulo}>
            <Desenho p={p} temperatura={temperatura} />
          </svg>
        </div>
        <div className="flex items-start gap-4 px-2 pb-2 pt-5 md:gap-5">
          <motion.span style={{ color: cor }} className="w-[2.6ch] shrink-0 text-[clamp(2.4rem,4vw,3.2rem)] font-bold leading-none tracking-[-0.04em] tabular-nums">
            {temperatura}
          </motion.span>
          <div>
            <h3 className="text-lg font-bold leading-snug tracking-[-0.01em] md:text-xl">{etapa.titulo}</h3>
            <p className="mt-1.5 text-[0.97rem] leading-relaxed text-texto-2">{etapa.texto}</p>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function Caminho() {
  return (
    <section id="como" aria-label="Como a Climatizar deixa o ar do jeito certo" className="relative pb-10 pt-24 md:pb-16 md:pt-32">
      <div className="mx-auto max-w-[1180px] px-5 md:px-8">
        <h2 className="max-w-[18ch] text-[clamp(2rem,4vw,3.2rem)] font-bold leading-[1.08] tracking-[-0.03em]">
          Do quarto abafado ao <em className="font-semibold text-ciano">ar do jeito certo</em>
        </h2>
        <div className="mt-14 flex flex-col gap-12 md:mt-6 md:gap-0">
          {etapas.map((e, i) => (
            <Parada key={e.titulo} i={i} etapa={e} />
          ))}
        </div>
      </div>
    </section>
  );
}
