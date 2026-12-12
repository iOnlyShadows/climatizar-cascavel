"use client";

import { motion, useTransform, type MotionValue } from "motion/react";

// Desenho do split em traço único, no estilo de logo de linha.
// Sem preenchimento e sem brilho: só o contorno, que se desenha conforme `desenho` vai de 0 a 1.
// Ocupa 280 x 116 a partir de (x, y).
export const TRACO = "#dce8f3";
export const DESTAQUE = "#91d4f5";
export const linha = {
  fill: "none",
  stroke: TRACO,
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

// pathLength 0 com ponta redonda ainda deixa um pontinho: some junto com a opacidade
export function useTraco(p: MotionValue<number>) {
  const opacity = useTransform(p, [0, 0.015], [0, 1]);
  return { pathLength: p, opacity };
}

export function Split({
  desenho,
  aberto,
  visor,
  temperatura,
  x = 0,
  y = 0,
}: {
  desenho: MotionValue<number>;
  aberto: MotionValue<number>;
  visor: MotionValue<number>;
  temperatura: MotionValue<string> | string;
  x?: number;
  y?: number;
}) {
  const corpo = useTraco(useTransform(desenho, [0, 0.7], [0, 1]));
  const detalhe = useTraco(useTransform(desenho, [0.45, 1], [0, 1]));
  const aletaP = useTraco(useTransform(desenho, [0.6, 1], [0, 1]));
  const aleta = useTransform(aberto, (v) => `M34 ${96 + 7 * v} Q140 ${100 + 18 * v} 246 ${96 + 7 * v}`);

  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.path d="M16 4 H264 a12 12 0 0 1 12 12 V70 a16 16 0 0 1 -16 16 H20 a16 16 0 0 1 -16 -16 V16 a12 12 0 0 1 12 -12 Z" {...linha} style={corpo} />
      <motion.path d="M4 24 H276" {...linha} strokeOpacity={0.35} style={detalhe} />
      <motion.path d="M24 54 q9 -7 18 0 t18 0" {...linha} style={detalhe} />
      <motion.rect x={198} y={40} width={58} height={24} rx={7} {...linha} strokeOpacity={0.55} style={detalhe} />
      <motion.circle cx={187} cy={52} r={2.2} fill={DESTAQUE} style={{ opacity: visor }} />
      <motion.text
        x={227}
        y={57}
        textAnchor="middle"
        fontSize={13}
        fontWeight={600}
        fill={DESTAQUE}
        style={{ opacity: visor, fontFamily: "var(--font-poppins)" }}
      >
        {temperatura}
      </motion.text>
      <motion.path d={aleta} {...linha} style={aletaP} />
    </g>
  );
}
