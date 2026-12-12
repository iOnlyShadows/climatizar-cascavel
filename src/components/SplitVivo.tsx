"use client";

import { motion, useTransform, type MotionValue } from "motion/react";

// Mesmo desenho do vídeo de abertura, animado por valores de movimento (sem re-render do React).
// ligado e aberto vão de 0 a 1; temperatura é o texto do visor.
export function SplitVivo({
  ligado,
  aberto,
  temperatura,
  className,
}: {
  ligado: MotionValue<number>;
  aberto: MotionValue<number>;
  temperatura: MotionValue<string>;
  className?: string;
}) {
  const cor = "#91d4f5";
  const traco = { fill: "none", stroke: cor, strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const fino = { ...traco, strokeWidth: 1.3, opacity: 0.55 };

  const brilhoVisor = useTransform(ligado, [0, 1], [0, 1]);
  const textoVisor = useTransform(ligado, [0, 1], [0.2, 1]);
  const aletaEscala = useTransform(aberto, [0, 1], [1, 2.1]);
  const aletaDesce = useTransform(aberto, [0, 1], [0, 8]);
  const contorno = useTransform(ligado, [0, 1], [0.55, 1]);

  return (
    <svg viewBox="0 0 640 220" className={className} role="img" aria-label="Desenho de um ar-condicionado split">
      <defs>
        <linearGradient id="sv-corpo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f3d73" stopOpacity="0.6" />
          <stop offset="1" stopColor="#041a36" stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id="sv-visor" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor={cor} stopOpacity="0.5" />
          <stop offset="1" stopColor={cor} stopOpacity="0" />
        </radialGradient>
      </defs>
      <motion.g style={{ opacity: contorno }}>
        <path d="M40 22 H600 a28 28 0 0 1 28 28 V128 a34 34 0 0 1 -34 34 H46 a34 34 0 0 1 -34 -34 V50 a28 28 0 0 1 28 -28 Z" {...traco} fill="url(#sv-corpo)" />
        {Array.from({ length: 22 }).map((_, i) => (
          <line key={i} x1={78 + i * 22} y1={34} x2={70 + i * 22} y2={52} {...fino} />
        ))}
        <path d="M28 66 H612" {...fino} />
        <path d="M28 120 Q320 128 612 120" {...traco} strokeWidth={1.6} opacity={0.8} />
        <path d="M62 92 q18 -12 36 0 t36 0" {...traco} strokeWidth={2} />
        <path d="M74 102 q14 -8 28 0 t28 0" {...traco} strokeWidth={1.4} opacity={0.6} />
        <path d="M58 140 Q320 150 582 140" {...fino} />
      </motion.g>
      <motion.rect x="488" y="78" width="96" height="32" rx="9" fill="url(#sv-visor)" style={{ opacity: brilhoVisor }} />
      <rect x="488" y="78" width="96" height="32" rx="9" {...fino} />
      <motion.text x="536" y="101" textAnchor="middle" fontWeight={600} fontSize="20" fill={cor} style={{ opacity: textoVisor, fontFamily: "var(--font-poppins)" }}>
        {temperatura}
      </motion.text>
      <motion.circle cx="470" cy="94" r="3.4" fill={cor} style={{ opacity: textoVisor }} />
      <motion.g style={{ scaleY: aletaEscala, y: aletaDesce, originY: 0 }}>
        <path d="M64 146 Q320 158 576 146 L572 160 Q320 174 68 160 Z" {...traco} fill="#0a3060" strokeWidth={2} />
      </motion.g>
    </svg>
  );
}
