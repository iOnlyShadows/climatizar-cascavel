"use client";

import { motion, useTransform, type MotionValue } from "motion/react";

// Desenho do split no jeito de ícone: contorno grosso e arredondado, preenchimento chapado em dois tons.
// O azul é reservado para os objetos de ar; a interface em volta fica neutra.
// Ocupa 280 x 108 a partir de (x, y).
export const AZUL = "#1d5fa6";
export const AZUL_MEDIO = "#4ea3e8";
export const AZUL_CLARO = "#e3f0fc";
export const BRANCO = "#ffffff";
export const CALOR = "#f08a3c";
export const linha = {
  fill: "none",
  stroke: AZUL,
  strokeWidth: 2.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

// pathLength 0 com ponta redonda ainda deixa um pontinho: some junto com a opacidade
export function useTraco(p: MotionValue<number>) {
  const opacity = useTransform(p, [0, 0.015], [0, 1]);
  return { pathLength: p, opacity };
}

// contorno se desenha e o preenchimento entra no fim
export function useForma(p: MotionValue<number>) {
  const traco = useTraco(p);
  const fillOpacity = useTransform(p, [0.55, 1], [0, 1]);
  return { ...traco, fillOpacity };
}

export function Split({
  desenho,
  aberto,
  visor,
  temperatura,
  x = 0,
  y = 0,
  marcarSaida = false,
}: {
  desenho: MotionValue<number>;
  aberto: MotionValue<number>;
  visor: MotionValue<number>;
  temperatura: MotionValue<string> | string;
  x?: number;
  y?: number;
  marcarSaida?: boolean;
}) {
  const corpo = useForma(useTransform(desenho, [0, 0.7], [0, 1]));
  const faixa = useForma(useTransform(desenho, [0.3, 0.85], [0, 1]));
  const detalhe = useTraco(useTransform(desenho, [0.5, 1], [0, 1]));
  const aleta = useForma(useTransform(desenho, [0.6, 1], [0, 1]));
  const aletaDesce = useTransform(aberto, [0, 1], [0, 7]);
  const aletaInclina = useTransform(aberto, [0, 1], [1, 1.35]);

  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.rect x={2} y={2} width={276} height={86} rx={16} {...linha} fill={BRANCO} style={corpo} />
      <motion.path d="M2 62 H278 V72 a16 16 0 0 1 -16 16 H18 a16 16 0 0 1 -16 -16 Z" {...linha} fill={AZUL_CLARO} style={faixa} />
      <motion.path d="M118 20 H176" {...linha} stroke={AZUL_MEDIO} strokeOpacity={0.45} style={detalhe} />
      <motion.path d="M118 42 q9 -8 18 0 t18 0" {...linha} stroke={AZUL_MEDIO} style={detalhe} />

      <motion.rect x={196} y={28} width={62} height={24} rx={7} {...linha} fill={BRANCO} style={detalhe} />
      <motion.rect x={196} y={28} width={62} height={24} rx={7} fill={AZUL} style={{ opacity: visor }} />
      <motion.text x={227} y={45} textAnchor="middle" fontSize={13} fontWeight={600} fill={BRANCO} style={{ opacity: visor, fontFamily: "var(--font-poppins)" }}>
        {temperatura}
      </motion.text>
      <motion.circle cx={183} cy={40} r={3.6} fill={AZUL_MEDIO} style={{ opacity: visor }} />

      <motion.g style={{ y: aletaDesce, scaleY: aletaInclina, originY: 0 }}>
        <motion.rect x={34} y={91} width={212} height={10} rx={5} {...linha} fill={AZUL_MEDIO} style={aleta} />
      </motion.g>
      {/* ponto de onde o vento sai para percorrer a página */}
      {marcarSaida && <rect data-saida-ar x={50} y={104} width={180} height={1} fill="none" />}
    </g>
  );
}
