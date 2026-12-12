import React from "react";

// Desenho em traço do split da Climatizar. Mesmo desenho usado na landing page.
// aberto: 0 (aleta fechada) a 1 (aleta aberta). ligado: 0 a 1 (visor e LED).
export const SplitDesenho: React.FC<{
  aberto: number;
  ligado: number;
  temperatura: number;
  cor?: string;
  style?: React.CSSProperties;
}> = ({ aberto, ligado, temperatura, cor = "#91d4f5", style }) => {
  const traco = { fill: "none", stroke: cor, strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const fino = { ...traco, strokeWidth: 1.3, opacity: 0.55 };
  return (
    <svg viewBox="0 0 640 220" style={style}>
      <defs>
        <linearGradient id="corpo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f3d73" stopOpacity="0.55" />
          <stop offset="1" stopColor="#041a36" stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id="visorBrilho" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor={cor} stopOpacity="0.45" />
          <stop offset="1" stopColor={cor} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* corpo */}
      <path d="M40 22 H600 a28 28 0 0 1 28 28 V128 a34 34 0 0 1 -34 34 H46 a34 34 0 0 1 -34 -34 V50 a28 28 0 0 1 28 -28 Z" {...traco} fill="url(#corpo)" />
      {/* grelha superior */}
      {Array.from({ length: 22 }).map((_, i) => (
        <line key={i} x1={78 + i * 22} y1={34} x2={70 + i * 22} y2={52} {...fino} />
      ))}
      {/* frente do painel */}
      <path d="M28 66 H612" {...fino} />
      <path d="M28 120 Q320 128 612 120" {...traco} strokeWidth={1.6} opacity={0.8} />
      {/* onda da marca */}
      <path d="M62 92 q18 -12 36 0 t36 0" {...traco} strokeWidth={2} />
      <path d="M74 102 q14 -8 28 0 t28 0" {...traco} strokeWidth={1.4} opacity={0.6} />
      {/* visor */}
      <rect x="488" y="78" width="96" height="32" rx="9" fill="url(#visorBrilho)" opacity={ligado} />
      <rect x="488" y="78" width="96" height="32" rx="9" {...fino} />
      <text
        x="536"
        y="101"
        textAnchor="middle"
        fontFamily="Poppins, Arial, sans-serif"
        fontWeight={600}
        fontSize="20"
        fill={cor}
        opacity={0.25 + 0.75 * ligado}
      >
        {`${Math.round(temperatura)}°`}
      </text>
      {/* LED */}
      <circle cx="470" cy="94" r="3.4" fill={cor} opacity={0.2 + 0.8 * ligado} />
      {/* saída de ar */}
      <path d="M58 140 Q320 150 582 140" {...fino} />
      {/* aleta: gira em torno da borda de cima */}
      <g transform={`translate(0 ${146 + aberto * 8}) scale(1 ${1 + aberto * 1.1}) translate(0 -146)`}>
        <path d="M64 146 Q320 158 576 146 L572 160 Q320 174 68 160 Z" {...traco} fill="#0a3060" strokeWidth={2} />
      </g>
    </svg>
  );
};
