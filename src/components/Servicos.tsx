"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { AZUL_CLARO, AZUL_MEDIO, BRANCO, linha, useForma, useTraco } from "./Split";

// Seção 2: os quatro serviços da Climatizar, em blocos em ziguezague que rolam normal.
// Cada serviço tem um objeto próprio no traço de ícone. O desenho se faz uma vez quando o bloco aparece
// e depois fica uma animação curta e leve, que só roda enquanto o bloco está na tela.
// O vento dá uma volta em cada bloco e a corrente principal da página passa no vão entre eles.

const suave = [0.65, 0, 0.35, 1] as const;

type Desenho = ComponentType<{ p: MotionValue<number> }>;

// venda: caixa aberta e o frio saindo dela
function Venda({ p }: { p: MotionValue<number> }) {
  const abas = useForma(useTransform(p, [0, 0.5], [0, 1]));
  const caixa = useForma(useTransform(p, [0.15, 0.7], [0, 1]));
  const fita = useForma(useTransform(p, [0.5, 0.85], [0, 1]));
  const chao = useTraco(useTransform(p, [0.6, 1], [0, 1]));
  const frio = useTransform(p, [0.85, 1], [0, 1]);
  return (
    <>
      <motion.path d="M 120 186 H 300" {...linha} stroke="#c8d5e2" style={chao} />
      <motion.g style={{ opacity: frio }}>
        {[0, 1].map((i) => (
          <g key={i} className="laco sobe" style={{ animationDelay: `${-i * 1.7}s` }}>
            <g transform={`translate(${196 + i * 28} 82)`} {...linha} stroke={AZUL_MEDIO}>
              <path d="M 0 -11 V 11 M -9.5 -5.5 L 9.5 5.5 M -9.5 5.5 L 9.5 -5.5" />
            </g>
          </g>
        ))}
      </motion.g>
      <motion.path d="M 140 98 L 116 70 H 196 L 210 98" {...linha} fill={BRANCO} style={abas} />
      <motion.path d="M 280 98 L 304 70 H 224 L 210 98" {...linha} fill={BRANCO} style={abas} />
      <motion.rect x={140} y={98} width={140} height={86} rx={10} {...linha} fill={BRANCO} style={caixa} />
      <motion.rect x={196} y={98} width={28} height={86} {...linha} fill={AZUL_CLARO} style={fita} />
    </>
  );
}

// instalação: nível de bolha no suporte, a bolha vai até o meio
function Instalacao({ p }: { p: MotionValue<number> }) {
  const suporte = useTraco(useTransform(p, [0, 0.5], [0, 1]));
  const nivel = useForma(useTransform(p, [0.2, 0.75], [0, 1]));
  const visor = useForma(useTransform(p, [0.5, 0.9], [0, 1]));
  const marcas = useTraco(useTransform(p, [0.7, 1], [0, 1]));
  const bolha = useTransform(p, [0.85, 1], [0, 1]);
  return (
    <>
      <motion.path d="M 104 150 H 316 M 136 150 V 190 L 172 150 M 284 150 V 190 L 248 150" {...linha} stroke="#9fb3c7" style={suporte} />
      <motion.rect x={96} y={96} width={228} height={52} rx={14} {...linha} fill={BRANCO} style={nivel} />
      <motion.rect x={166} y={108} width={88} height={28} rx={14} {...linha} fill={AZUL_CLARO} style={visor} />
      <motion.path d="M 196 108 V 136 M 224 108 V 136" {...linha} stroke={AZUL_MEDIO} style={marcas} />
      <motion.g style={{ opacity: bolha }}>
        <g className="laco nivela">
          <ellipse cx={210} cy={122} rx={10} ry={7.5} {...linha} fill={BRANCO} stroke={AZUL_MEDIO} />
        </g>
      </motion.g>
      <motion.circle cx={124} cy={122} r={7} {...linha} style={marcas} />
      <motion.circle cx={296} cy={122} r={7} {...linha} style={marcas} />
    </>
  );
}

// higienização: borrifador soltando gotas e o brilho de limpo
const gotas = [
  { dx: 70, dy: -26 },
  { dx: 92, dy: -8 },
  { dx: 84, dy: 12 },
  { dx: 104, dy: 28 },
  { dx: 60, dy: 6 },
];

function Higienizacao({ p }: { p: MotionValue<number> }) {
  const frasco = useForma(useTransform(p, [0, 0.55], [0, 1]));
  const gatilho = useForma(useTransform(p, [0.3, 0.75], [0, 1]));
  const liquido = useForma(useTransform(p, [0.55, 0.9], [0, 1]));
  const spray = useTransform(p, [0.85, 1], [0, 1]);
  return (
    <>
      <motion.rect x={132} y={78} width={32} height={22} rx={5} {...linha} fill={BRANCO} style={gatilho} />
      <motion.path d="M 124 78 V 66 Q 124 56 134 56 H 196 L 204 66 H 176 V 78 Z" {...linha} fill={BRANCO} style={gatilho} />
      <motion.path d="M 172 80 q 12 12 0 26" {...linha} style={gatilho} />
      <motion.rect x={116} y={100} width={64} height={90} rx={16} {...linha} fill={BRANCO} style={frasco} />
      <motion.path d="M 118 146 H 178 V 174 a 14 14 0 0 1 -14 14 H 132 a 14 14 0 0 1 -14 -14 Z" {...linha} strokeWidth={0} fill={AZUL_CLARO} style={liquido} />
      <motion.g style={{ opacity: spray }}>
        {gotas.map((g, i) => (
          <g key={i} className="laco borrifa" style={{ ["--dx" as string]: `${g.dx}px`, ["--dy" as string]: `${g.dy}px`, animationDelay: `${-i * 0.32}s` }}>
            <circle cx={212} cy={62} r={3.4} fill={AZUL_MEDIO} />
          </g>
        ))}
        <g className="laco brilha" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <path d="M 318 64 q 2 12 12 14 q -10 2 -12 14 q -2 -12 -12 -14 q 10 -2 12 -14 Z" {...linha} fill={AZUL_CLARO} />
        </g>
      </motion.g>
    </>
  );
}

// manutenção: manômetro medindo, o ponteiro sobe até a faixa certa
function Manutencao({ p }: { p: MotionValue<number> }) {
  const corpo = useForma(useTransform(p, [0, 0.55], [0, 1]));
  const tubo = useTraco(useTransform(p, [0.3, 0.7], [0, 1]));
  const escala = useTraco(useTransform(p, [0.45, 0.85], [0, 1]));
  const faixa = useTraco(useTransform(p, [0.65, 0.95], [0, 1]));
  const ponteiro = useTransform(p, [0.85, 1], [0, 1]);
  return (
    <>
      <motion.path d="M 210 178 V 196 H 320" {...linha} strokeWidth={4} style={tubo} />
      <motion.circle cx={210} cy={112} r={66} {...linha} fill={BRANCO} style={corpo} />
      <motion.path d="M 172.2 149.8 A 53.5 53.5 0 1 1 247.8 149.8" {...linha} stroke="#c8d5e2" strokeWidth={5} style={escala} />
      <motion.path d="M 223.8 60.3 A 53.5 53.5 0 0 1 256.3 85.25" {...linha} stroke={AZUL_MEDIO} strokeWidth={5} style={faixa} />
      <motion.g style={{ opacity: ponteiro }}>
        <g className="laco mede" style={{ transformOrigin: "210px 112px" }}>
          <path d="M 210 112 L 210 72" {...linha} strokeWidth={3.4} />
        </g>
        <circle cx={210} cy={112} r={6} {...linha} fill={BRANCO} />
      </motion.g>
    </>
  );
}

const servicos: { titulo: string; texto: string; Desenho: Desenho; rotulo: string }[] = [
  { titulo: "Venda de ar-condicionado", texto: "Ajuda para escolher os BTUs certos para o cômodo, com a instalação feita pela própria Climatizar.", Desenho: Venda, rotulo: "Caixa de aparelho novo aberta, com o frio saindo" },
  { titulo: "Instalação", texto: "Suporte firme e no nível, vácuo na tubulação e dreno com caimento certo. Teste antes de ir embora.", Desenho: Instalacao, rotulo: "Nível de bolha sobre o suporte, com a bolha no centro" },
  { titulo: "Higienização", texto: "Filtro, serpentina, turbina e bandeja limpos. Acaba o cheiro de mofo e o ar volta a sair limpo.", Desenho: Higienizacao, rotulo: "Borrifador soltando gotas de limpeza" },
  { titulo: "Manutenção", texto: "Não gela, pinga ou faz barulho? A gente mede, encontra a causa e resolve.", Desenho: Manutencao, rotulo: "Manômetro com o ponteiro na faixa certa" },
];

// distância da volta de vento até a borda do bloco
const FOLGA = 14;

function Bloco({ i, servico }: { i: number; servico: (typeof servicos)[number] }) {
  const caixa = useRef<HTMLDivElement>(null);
  const reduzir = useReducedMotion();
  const visto = useInView(caixa, { once: true, amount: 0.35 });
  const naTela = useInView(caixa, { amount: 0 });
  const p = useMotionValue(reduzir ? 1 : 0);
  const volta = useMotionValue(reduzir ? 1 : 0);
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
    const passos = [animate(p, 1, { duration: 1.3, ease: suave }), animate(volta, 1, { duration: 1.6, delay: 0.1, ease: suave })];
    return () => passos.forEach((x) => x.stop());
  }, [visto, reduzir, p, volta]);

  const voltaTraco = useTraco(volta);
  const cometa = useTransform(volta, (v) => 0.07 - v);
  const cometaVe = useTransform(volta, [0, 0.05, 0.85, 1], [0, 1, 1, 0]);
  const W = tam.w + FOLGA * 2;
  const H = tam.h + FOLGA * 2;
  const { Desenho } = servico;

  return (
    <div
      ref={caixa}
      data-parada-ar={esquerda ? "esq" : "dir"}
      data-vivo={naTela ? "1" : "0"}
      className={`relative md:w-[44%] ${esquerda ? "md:self-start" : "md:self-end"} ${i > 0 ? "md:-mt-28" : ""}`}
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
        initial={reduzir ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-[24px] border border-texto/10 bg-fundo p-3 shadow-[0_24px_50px_-34px_rgba(16,42,72,0.35)] md:p-4"
      >
        <div className="rounded-[18px] bg-marinho">
          <svg viewBox="0 0 420 220" className="h-auto w-full" role="img" aria-label={servico.rotulo}>
            <Desenho p={p} />
          </svg>
        </div>
        <div className="px-2 pb-2 pt-5">
          <h3 className="text-lg font-bold leading-snug tracking-[-0.01em] md:text-xl">{servico.titulo}</h3>
          <p className="mt-1.5 text-[0.97rem] leading-relaxed text-texto-2">{servico.texto}</p>
        </div>
      </motion.article>
    </div>
  );
}

export function Servicos() {
  return (
    <section id="servicos" aria-label="Serviços da Climatizar" className="relative pb-10 pt-24 md:pb-16 md:pt-32">
      <div className="mx-auto max-w-[1180px] px-5 md:px-8">
        <h2 className="max-w-[20ch] text-[clamp(2rem,4vw,3.2rem)] font-bold leading-[1.08] tracking-[-0.03em]">
          Do aparelho novo à manutenção, <em className="font-semibold text-ciano">tudo em um só lugar</em>
        </h2>
        <div className="mt-14 flex flex-col gap-12 md:mt-6 md:gap-0">
          {servicos.map((s, i) => (
            <Bloco key={s.titulo} i={i} servico={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
