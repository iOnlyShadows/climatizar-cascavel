"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { AZUL, AZUL_CLARO, AZUL_MEDIO, BRANCO, CALOR, linha, useForma, useTraco } from "./Split";

// Seção 2: os quatro serviços da Climatizar, em blocos em ziguezague que rolam normal.
// Cada serviço mostra a cena que a pessoa reconhece de cara (caixa com preço, aparelho indo para a parede,
// borrifador limpando, condensadora com chave inglesa), no traço de ícone. O desenho se faz uma vez quando o bloco aparece
// e depois fica uma animação curta e leve, que só roda enquanto o bloco está na tela.
// O vento dá uma volta em cada bloco e a corrente principal da página passa no vão entre eles.

const suave = [0.65, 0, 0.35, 1] as const;

type Desenho = ComponentType<{ p: MotionValue<number> }>;

// cores de apoio, usadas pouco: laranja da página para preço e ferramenta, menta para limpo e pronto
const LARANJA_CLARO = "#fff1e6";
const MENTA = "#3a9e78";
const MENTA_CLARO = "#ddf2e8";
const SUJEIRA = "#b3a99c";
const CINZA = "#9fb3c7";

// split pequeno e simples, só para dar contexto ao serviço (200 x 74 a partir de x, y)
function SplitPequeno({ p, x, y }: { p: MotionValue<number>; x: number; y: number }) {
  const corpo = useForma(useTransform(p, [0, 0.6], [0, 1]));
  const faixa = useForma(useTransform(p, [0.3, 0.8], [0, 1]));
  const aleta = useForma(useTransform(p, [0.5, 1], [0, 1]));
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.rect x={0} y={0} width={200} height={62} rx={12} {...linha} fill={BRANCO} style={corpo} />
      <motion.path d="M 0 42 H 200 V 50 a 12 12 0 0 1 -12 12 H 12 a 12 12 0 0 1 -12 -12 Z" {...linha} fill={AZUL_CLARO} style={faixa} />
      <motion.rect x={146} y={14} width={34} height={14} rx={4} {...linha} fill={AZUL_CLARO} style={aleta} />
      <motion.rect x={24} y={66} width={152} height={8} rx={4} {...linha} fill={AZUL_MEDIO} style={aleta} />
    </g>
  );
}

// venda: caixa de aparelho novo com etiqueta de preço balançando
function Venda({ p }: { p: MotionValue<number> }) {
  const caixa = useForma(useTransform(p, [0, 0.55], [0, 1]));
  const tampa = useTraco(useTransform(p, [0.3, 0.65], [0, 1]));
  const estampa = useTraco(useTransform(p, [0.45, 0.85], [0, 1]));
  const chao = useTraco(useTransform(p, [0.5, 0.9], [0, 1]));
  const etiqueta = useTransform(p, [0.8, 1], [0, 1]);
  return (
    <>
      <motion.path d="M 106 198 H 314" {...linha} stroke="#c8d5e2" style={chao} />
      <motion.rect x={128} y={84} width={164} height={112} rx={10} {...linha} fill={BRANCO} style={caixa} />
      <motion.rect x={198} y={84} width={24} height={26} {...linha} fill={AZUL_CLARO} style={caixa} />
      <motion.path d="M 128 110 H 292" {...linha} style={tampa} />
      {/* o desenho de um split impresso na caixa */}
      <motion.path d="M 168 126 H 252 a 7 7 0 0 1 7 7 V 152 a 7 7 0 0 1 -7 7 H 168 a 7 7 0 0 1 -7 -7 V 133 a 7 7 0 0 1 7 -7 Z M 161 147 H 259" {...linha} stroke={AZUL_MEDIO} style={estampa} />
      <motion.path d="M 186 166 q 4 7 0 14 M 210 166 q 4 7 0 14 M 234 166 q 4 7 0 14" {...linha} stroke={AZUL_MEDIO} style={estampa} />
      <motion.g style={{ opacity: etiqueta }}>
        <path d="M 288 88 Q 300 74 312 70" {...linha} strokeWidth={2} />
        <g className="laco balanca" style={{ transformOrigin: "312px 70px" }}>
          <g transform="translate(312 70) rotate(24)">
            <path d="M -6 -1 L 12 -15 H 66 a 8 8 0 0 1 8 8 V 13 a 8 8 0 0 1 -8 8 H 12 Z" {...linha} stroke={CALOR} fill={LARANJA_CLARO} />
            <circle cx={6} cy={3} r={3} {...linha} stroke={CALOR} />
            <text x={42} y={9} textAnchor="middle" fontSize={15} fontWeight={700} fill={CALOR} style={{ fontFamily: "var(--font-poppins)" }}>R$</text>
          </g>
        </g>
      </motion.g>
    </>
  );
}

// instalação: o aparelho sobe e encaixa no lugar marcado na parede; a furadeira trabalha ao lado
function Instalacao({ p }: { p: MotionValue<number> }) {
  const marca = useTraco(useTransform(p, [0, 0.35], [0, 1]));
  const sobe = useTransform(p, [0.35, 0.85], [30, 0]);
  const furadeira = useForma(useTransform(p, [0.3, 0.8], [0, 1]));
  const detalhe = useTraco(useTransform(p, [0.6, 0.95], [0, 1]));
  const po = useTransform(p, [0.9, 1], [0, 1]);
  return (
    <>
      <motion.rect x={62} y={40} width={200} height={62} rx={12} fill="none" stroke={CINZA} strokeWidth={2} strokeDasharray="7 7" style={marca} />
      <motion.g style={{ y: sobe }}>
        <SplitPequeno p={p} x={62} y={40} />
      </motion.g>
      <motion.g style={{ opacity: po }}>
        {[0, 1, 2].map((i) => (
          <g key={i} className="laco cai" style={{ animationDelay: `${-i * 0.5}s` }}>
            <circle cx={286 - i * 6} cy={134} r={2.4} fill={CINZA} />
          </g>
        ))}
      </motion.g>
      <g className="laco treme">
        <motion.path d="M 290 130 H 314" {...linha} strokeWidth={3.4} style={detalhe} />
        <motion.rect x={314} y={122} width={14} height={16} rx={3} {...linha} fill={AZUL_CLARO} style={furadeira} />
        <motion.path d="M 348 148 L 340 188 H 366 L 374 148" {...linha} fill={LARANJA_CLARO} style={furadeira} />
        <motion.rect x={328} y={112} width={64} height={36} rx={12} {...linha} fill={LARANJA_CLARO} style={furadeira} />
        <motion.rect x={334} y={188} width={44} height={14} rx={4} {...linha} fill={AZUL_CLARO} style={furadeira} />
        <motion.path d="M 362 122 V 138 M 370 122 V 138" {...linha} stroke={CALOR} style={detalhe} />
        <motion.path d="M 347 154 q -9 3 -8 13" {...linha} style={detalhe} />
      </g>
    </>
  );
}

// higienização: borrifador limpando o aparelho, a sujeira some e fica o brilho de limpo
const nevoa = [
  { dx: 56, dy: -30 },
  { dx: 76, dy: -20 },
  { dx: 64, dy: -46 },
  { dx: 88, dy: -36 },
  { dx: 46, dy: -16 },
  { dx: 82, dy: -52 },
];
const brilhos = [
  { x: 356, y: 28, a: 0 },
  { x: 372, y: 104, a: -0.5 },
  { x: 134, y: 30, a: -1 },
];

function Higienizacao({ p }: { p: MotionValue<number> }) {
  const frasco = useForma(useTransform(p, [0.3, 0.8], [0, 1]));
  const detalhe = useTraco(useTransform(p, [0.55, 0.9], [0, 1]));
  const vivo = useTransform(p, [0.85, 1], [0, 1]);
  return (
    <>
      <SplitPequeno p={p} x={158} y={38} />
      <motion.g style={{ opacity: vivo }}>
        {[
          [190, 58],
          [236, 52],
          [282, 64],
          [318, 54],
        ].map(([x, y], i) => (
          <g key={i} className="laco sujeira">
            <circle cx={x} cy={y} r={3.2} fill={SUJEIRA} />
          </g>
        ))}
        {nevoa.map((g, i) => (
          <g key={i} className="laco nevoa" style={{ ["--dx" as string]: `${g.dx}px`, ["--dy" as string]: `${g.dy}px`, animationDelay: `${i * 0.1}s` }}>
            <circle cx={150} cy={128} r={3.8} fill={AZUL_MEDIO} />
          </g>
        ))}
        {brilhos.map((b, i) => (
          <g key={i} className="laco cintila" style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${b.a * 0.3}s` }}>
            <path d={`M ${b.x} ${b.y - 11} q 1.6 9.4 11 11 q -9.4 1.6 -11 11 q -1.6 -9.4 -11 -11 q 9.4 -1.6 11 -11 Z`} {...linha} stroke={MENTA} fill={MENTA_CLARO} />
          </g>
        ))}
      </motion.g>
      <motion.rect x={88} y={138} width={28} height={18} rx={4} {...linha} fill={BRANCO} style={frasco} />
      <motion.path d="M 82 138 V 128 Q 82 118 92 118 H 140 L 148 126 H 122 V 138 Z" {...linha} fill={BRANCO} style={frasco} />
      <motion.path d="M 118 140 q 10 10 0 22" {...linha} style={detalhe} />
      <motion.rect x={74} y={156} width={56} height={52} rx={14} {...linha} fill={BRANCO} style={frasco} />
      <motion.path d="M 76 180 H 128 V 194 a 12 12 0 0 1 -12 12 H 88 a 12 12 0 0 1 -12 -12 Z" fill={MENTA_CLARO} style={{ opacity: vivo }} />
    </>
  );
}

// manutenção: condensadora com a hélice girando, chave inglesa trabalhando e o sinal de pronto
function Manutencao({ p }: { p: MotionValue<number> }) {
  const caixa = useForma(useTransform(p, [0, 0.55], [0, 1]));
  const grade = useTraco(useTransform(p, [0.3, 0.75], [0, 1]));
  const helice = useForma(useTransform(p, [0.45, 0.85], [0, 1]));
  const chave = useForma(useTransform(p, [0.6, 0.95], [0, 1]));
  const pronto = useTransform(p, [0.9, 1], [0, 1]);
  return (
    <>
      <motion.path d="M 138 186 V 196 H 162 V 186 M 258 186 V 196 H 282 V 186" {...linha} style={grade} />
      <motion.rect x={120} y={44} width={180} height={142} rx={12} {...linha} fill={BRANCO} style={caixa} />
      <motion.circle cx={190} cy={115} r={50} {...linha} fill={AZUL_CLARO} style={caixa} />
      <motion.path d="M 258 72 H 284 M 258 88 H 284 M 258 104 H 284 M 258 120 H 284 M 258 136 H 284 M 258 152 H 284" {...linha} stroke={AZUL_MEDIO} style={grade} />
      <motion.g style={helice}>
        <g className="laco gira" style={{ transformOrigin: "190px 115px" }}>
          {[0, 120, 240].map((a) => (
            <path key={a} d="M 190 115 C 196 96, 214 88, 222 100 C 214 108, 202 112, 190 115 Z" {...linha} fill={BRANCO} transform={`rotate(${a} 190 115)`} />
          ))}
        </g>
        <circle cx={190} cy={115} r={7} fill={AZUL} />
      </motion.g>
      <motion.g style={chave}>
        <g className="laco aperta" style={{ transformOrigin: "300px 160px" }}>
          <g transform="translate(300 160) rotate(-38)">
            <path d="M -33 -6 L -24 -6 L -24 6 L -33 6 A 15 15 0 0 0 -8 9 L 58 7 A 7 7 0 0 0 58 -7 L -8 -9 A 15 15 0 0 0 -33 -6 Z" {...linha} fill="#e9eef3" />
          </g>
        </g>
      </motion.g>
      <motion.g style={{ opacity: pronto }}>
        <g className="laco pronto" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <circle cx={304} cy={48} r={18} {...linha} stroke={MENTA} fill={MENTA_CLARO} />
          <path d="M 295 48 l 6 6 l 12 -13" {...linha} stroke={MENTA} strokeWidth={3} />
        </g>
      </motion.g>
    </>
  );
}

const servicos: { titulo: string; texto: string; Desenho: Desenho; rotulo: string }[] = [
  { titulo: "Venda de ar-condicionado", texto: "Ajuda para escolher os BTUs certos para o cômodo, com a instalação feita pela própria Climatizar.", Desenho: Venda, rotulo: "Caixa de ar-condicionado novo com etiqueta de preço" },
  { titulo: "Instalação", texto: "Suporte firme e no nível, vácuo na tubulação e dreno com caimento certo. Teste antes de ir embora.", Desenho: Instalacao, rotulo: "Ar-condicionado encaixando na parede, com uma furadeira ao lado" },
  { titulo: "Higienização", texto: "Filtro, serpentina, turbina e bandeja limpos. Acaba o cheiro de mofo e o ar volta a sair limpo.", Desenho: Higienizacao, rotulo: "Borrifador limpando o ar-condicionado, a sujeira saindo e o aparelho brilhando" },
  { titulo: "Manutenção", texto: "Não gela, pinga ou faz barulho? A gente mede, encontra a causa e resolve.", Desenho: Manutencao, rotulo: "Condensadora com chave inglesa e sinal de pronto" },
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
