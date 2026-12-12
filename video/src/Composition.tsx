import React from "react";
import { AbsoluteFill, Composition, random, useCurrentFrame, useVideoConfig } from "remotion";
import { SplitDesenho } from "./SplitDesenho";

// Abertura da landing da Climatizar: split desenhado soprando ar frio.
// Loop perfeito: tudo que se move é periódico em LOOP quadros.
const LOOP = 360;
const CIANO = "#91d4f5";

type Props = { formato: "largo" | "alto" };

export const MyComposition = () => (
  <>
    <Composition id="AberturaLarga" component={Abertura} durationInFrames={LOOP} fps={30} width={1920} height={1080} defaultProps={{ formato: "largo" as const }} />
    <Composition id="AberturaAlta" component={Abertura} durationInFrames={LOOP} fps={30} width={1080} height={1920} defaultProps={{ formato: "alto" as const }} />
  </>
);

const TAU = Math.PI * 2;

const Abertura: React.FC<Props> = ({ formato }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const t = frame / LOOP; // 0..1
  const largo = formato === "largo";

  // posição do split
  const acW = largo ? 760 : 780;
  const acX = largo ? W * 0.7 - acW / 2 : W / 2 - acW / 2;
  const acY = largo ? H * 0.14 : H * 0.13;
  const flutua = Math.sin(t * TAU) * 6;
  const escala = acW / 640;
  // boca de saída do ar (em coordenadas do quadro)
  const bocaY = acY + flutua + 168 * escala;
  const bocaX0 = acX + 70 * escala;
  const bocaX1 = acX + 570 * escala;
  const centroX = (bocaX0 + bocaX1) / 2;

  // faixas de ar: longas, curvas, abrindo em leque como vento
  const faixas = Array.from({ length: 18 }).map((_, i) => {
    const u = i / 17; // 0..1 ao longo da boca
    const x0 = bocaX0 + u * (bocaX1 - bocaX0);
    const lado = u - 0.5;
    const fase = random(`f${i}`) * TAU;
    const onda = Math.sin(t * TAU + fase) * 34;
    const curva = Math.cos(t * TAU + fase) * 50;
    const fimY = H + 160;
    const espalha = largo ? 1.25 : 1.9;
    const x1 = x0 + lado * 140 + onda;
    const x2 = x0 + lado * 760 * espalha - Math.sign(lado || 1) * 120 + curva;
    const x3 = centroX + lado * W * 1.5 * espalha + curva * 1.6;
    const d = `M ${x0} ${bocaY} C ${x1} ${bocaY + H * 0.18}, ${x2} ${bocaY + H * 0.32}, ${x3} ${fimY}`;
    const ciclo = 1100;
    const voltas = 1 + (i % 2);
    return {
      d,
      larg: 1.4 + random(`w${i}`) * 2.4,
      opac: 0.3 + random(`o${i}`) * 0.5,
      dash: `${220 + random(`d${i}`) * 260} ${ciclo}`,
      offset: -((t * voltas + random(`k${i}`)) * (ciclo + 400)),
    };
  });

  // partículas de frio
  const particulas = Array.from({ length: largo ? 120 : 110 }).map((_, i) => {
    const r0 = random(`p${i}`);
    const vel = 1 + Math.floor(random(`v${i}`) * 2); // 1 ou 2 voltas por loop
    const prog = (r0 + t * vel) % 1; // 0..1 descendo
    const lado = (random(`x${i}`) - 0.5) * 2;
    const x = centroX + lado * (bocaX1 - bocaX0) * (0.35 + prog * (largo ? 1.6 : 1.1)) + Math.sin((t * vel + r0) * TAU * 2) * 18;
    const y = bocaY + prog * (H - bocaY + 80);
    const tam = 1 + random(`s${i}`) * 3.2 * (0.4 + prog);
    const op = Math.sin(prog * Math.PI) * (0.35 + random(`a${i}`) * 0.55);
    return { x, y, tam, op, blur: random(`b${i}`) > 0.7 ? 2.5 : 0 };
  });

  // orbes de luz desfocados
  const orbes = Array.from({ length: 7 }).map((_, i) => ({
    x: W * random(`ox${i}`) + Math.sin(t * TAU + i) * 40,
    y: H * (0.35 + random(`oy${i}`) * 0.65) + Math.cos(t * TAU + i * 2) * 30,
    r: 60 + random(`or${i}`) * 160,
    op: 0.05 + random(`oo${i}`) * 0.1,
  }));

  const respira = 0.75 + Math.sin(t * TAU * 2) * 0.12;

  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 70% 10%, #0d3f7a 0%, #062447 45%, #020d1f 100%)", overflow: "hidden" }}>
      {/* orbes */}
      {orbes.map((o, i) => (
        <div key={i} style={{ position: "absolute", left: o.x - o.r, top: o.y - o.r, width: o.r * 2, height: o.r * 2, borderRadius: "50%", background: CIANO, opacity: o.op, filter: "blur(60px)" }} />
      ))}

      {/* cone de luz fria */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={CIANO} stopOpacity={0.32 * respira} />
            <stop offset="0.55" stopColor={CIANO} stopOpacity={0.06} />
            <stop offset="1" stopColor={CIANO} stopOpacity={0} />
          </linearGradient>
          <filter id="brilho" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d={`M ${bocaX0} ${bocaY} L ${bocaX1} ${bocaY} L ${centroX + W * (largo ? 0.75 : 0.9)} ${H} L ${centroX - W * (largo ? 0.75 : 0.9)} ${H} Z`}
          fill="url(#cone)"
          style={{ filter: "blur(30px)" }}
        />
        <g style={{ filter: "blur(10px)" }}>
          {faixas.map((f, i) => (
            <path key={`n${i}`} d={f.d} fill="none" stroke={CIANO} strokeWidth={f.larg * 9} strokeOpacity={0.07} strokeLinecap="round" strokeDasharray={f.dash} strokeDashoffset={f.offset} />
          ))}
        </g>
        <g filter="url(#brilho)">
          {faixas.map((f, i) => (
            <path key={i} d={f.d} fill="none" stroke={CIANO} strokeWidth={f.larg} strokeOpacity={f.opac} strokeLinecap="round" strokeDasharray={f.dash} strokeDashoffset={f.offset} />
          ))}
        </g>
        {/* faixas contínuas, bem suaves, para dar corpo ao fluxo */}
        {faixas.filter((_, i) => i % 2 === 0).map((f, i) => (
          <path key={`c${i}`} d={f.d} fill="none" stroke={CIANO} strokeWidth={0.8} strokeOpacity={0.12} />
        ))}
        {particulas.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.tam} fill="#e9f7fe" opacity={p.op} style={p.blur ? { filter: `blur(${p.blur}px)` } : undefined} />
        ))}
      </svg>

      {/* split */}
      <div
        style={{
          position: "absolute",
          left: acX,
          top: acY + flutua,
          width: acW,
          filter: `drop-shadow(0 0 ${14 + respira * 10}px rgba(145,212,245,0.55)) drop-shadow(0 30px 60px rgba(0,0,0,0.5))`,
        }}
      >
        <SplitDesenho aberto={1} ligado={1} temperatura={23} style={{ width: "100%", height: "auto", display: "block" }} />
      </div>

      {/* vinheta */}
      <AbsoluteFill style={{ background: "radial-gradient(130% 100% at 55% 30%, transparent 55%, rgba(2,10,24,0.75) 100%)" }} />
      {/* granulado */}
      <AbsoluteFill style={{ opacity: 0.08, mixBlendMode: "overlay" }}>
        <svg width={W} height={H}>
          <filter id="grao">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 6} />
          </filter>
          <rect width="100%" height="100%" filter="url(#grao)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
