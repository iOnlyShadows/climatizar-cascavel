"use client";

import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AZUL_MEDIO } from "./Split";

// Estado do aparelho da abertura. O controle de lá manda no vento da página inteira.
type Estado = { ligado: boolean; setLigado: (v: boolean | ((a: boolean) => boolean)) => void; temp: number; setTemp: (v: number | ((a: number) => number)) => void };
const Contexto = createContext<Estado | null>(null);
export const useVento = () => useContext(Contexto)!;
export const TEMP_MIN = 17;
export const TEMP_MAX = 30;

// Altura da tela onde fica a ponta do vento enquanto a pessoa rola
const PONTA = 0.8;
const RAJADA = 64;

type Tabela = { total: number; ys: Float32Array; ls: Float32Array };

function medir(caminho: SVGPathElement): Tabela {
  const total = caminho.getTotalLength();
  const n = Math.max(2, Math.ceil(total / 12));
  const ys = new Float32Array(n);
  const ls = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const l = (i / (n - 1)) * total;
    ls[i] = l;
    ys[i] = Math.max(caminho.getPointAtLength(l).y, i ? ys[i - 1] : -Infinity);
  }
  return { total, ys, ls };
}

// comprimento do caminho até a altura y (o vento só desce)
function ate(t: Tabela, y: number) {
  const { ys, ls } = t;
  if (y <= ys[0]) return 0;
  if (y >= ys[ys.length - 1]) return t.total;
  let a = 0;
  let b = ys.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (ys[m] < y) a = m;
    else b = m;
  }
  const f = (y - ys[a]) / Math.max(1e-6, ys[b] - ys[a]);
  return ls[a] + f * (ls[b] - ls[a]);
}

// curva suave passando pelos pontos (Catmull-Rom convertida em Bézier)
function suavizar(p: [number, number][]) {
  let d = `M ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i];
    const b = p[i];
    const c = p[i + 1];
    const e = p[i + 2] ?? c;
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
}

// três correntes saem da aleta, descem a abertura e cruzam a página de um lado ao outro até o orçamento
// no celular, uma corrente só, serpenteando pela margem para não cruzar o texto
function tracar(w: number, h: number, saida: { x0: number; x1: number; y: number }, vh: number) {
  const passo = Math.max(620, vh * 1.05);
  if (w < 768) {
    const pts: [number, number][] = [[(saida.x0 + saida.x1) / 2, saida.y], [w * 0.06, saida.y + vh * 0.35]];
    for (let y = saida.y + vh * 0.35 + vh * 0.5, i = 0; y < h - 200; y += vh * 0.5, i++) pts.push([w * (i % 2 ? 0.025 : 0.065), y]);
    return [suavizar(pts)];
  }
  return [0, 1, 2].map((k) => {
    const lado = k - 1;
    const x = saida.x0 + (saida.x1 - saida.x0) * (0.2 + 0.3 * k);
    const pts: [number, number][] = [[x, saida.y], [x + lado * w * 0.05, saida.y + vh * 0.3]];
    let y = saida.y + vh * 0.3;
    let i = 0;
    while (y + passo < h - 300) {
      y += passo;
      i++;
      const base = i % 2 ? 0.07 : 0.92;
      pts.push([w * base + lado * Math.min(42, w * 0.06) + Math.sin(i * 1.7 + k) * w * 0.025, y]);
    }
    pts.push([w * 0.5 + lado * 46, h - 140]);
    return suavizar(pts);
  });
}

function useRajada(cab: MotionValue<number>, fase: MotionValue<number>, j: number) {
  const deslocamento = useTransform(() => {
    const h = cab.get();
    const trecho = Math.min(h, 1100);
    const f = (fase.get() + j / 3) % 1;
    return -(h - trecho + f * Math.max(0, trecho - RAJADA));
  });
  const opacidade = useTransform(() => {
    if (cab.get() < RAJADA * 2) return 0;
    const f = (fase.get() + j / 3) % 1;
    return Math.min(1, f / 0.12, (1 - f) / 0.18);
  });
  return { deslocamento, opacidade };
}

function Corrente({ d, principal, liberado, fase, topo, reduzir }: { d: string; principal: boolean; liberado: MotionValue<number>; fase: MotionValue<number>; topo: MotionValue<number>; reduzir: boolean }) {
  const ref = useRef<SVGPathElement>(null);
  const tabela = useRef<Tabela | null>(null);
  const [total, setTotal] = useState(0);
  const { scrollY } = useScroll();
  const cru = useMotionValue(0);

  const atualizar = useCallback(() => {
    const t = tabela.current;
    if (!t) return;
    cru.set(ate(t, scrollY.get() + window.innerHeight * PONTA - topo.get()));
  }, [cru, scrollY, topo]);

  useEffect(() => {
    if (!ref.current) return;
    tabela.current = medir(ref.current);
    setTotal(tabela.current.total);
    atualizar();
  }, [d, atualizar]);
  useMotionValueEvent(scrollY, "change", atualizar);

  const suave = useSpring(cru, { stiffness: 80, damping: 24 });
  const cab = useTransform(() => (reduzir ? cru.get() : suave.get()) * liberado.get());
  const desenhado = useTransform(cab, (h) => `${h} ${total + 10}`);

  // bolinha na ponta da corrente principal
  const bx = useMotionValue(-50);
  const by = useMotionValue(-50);
  const bolinha = useTransform(cab, (h) => (h > 6 ? 1 : 0));
  useMotionValueEvent(cab, "change", (h) => {
    if (!principal || !ref.current) return;
    const p = ref.current.getPointAtLength(h);
    bx.set(p.x);
    by.set(p.y);
  });

  return (
    <g>
      <motion.path ref={ref} d={d} fill="none" stroke={principal ? "#a9d2f3" : "#c9e2f7"} strokeWidth={principal ? 2.6 : 2} strokeLinecap="round" style={{ strokeDasharray: desenhado }} />
      {!reduzir &&
        [0, 1, 2].map((j) => <RajadaPath key={j} d={d} cab={cab} fase={fase} j={j} total={total} principal={principal} />)}
      {principal && (
        <motion.circle cx={bx} cy={by} r={6} fill={AZUL_MEDIO} stroke="#ffffff" strokeWidth={2.5} style={{ opacity: bolinha, filter: "drop-shadow(0 0 8px rgba(78,163,232,0.65))" }} />
      )}
    </g>
  );
}

function RajadaPath({ d, cab, fase, j, total, principal }: { d: string; cab: MotionValue<number>; fase: MotionValue<number>; j: number; total: number; principal: boolean }) {
  const { deslocamento, opacidade } = useRajada(cab, fase, j);
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={AZUL_MEDIO}
      strokeWidth={principal ? 3.4 : 2.8}
      strokeLinecap="round"
      strokeDasharray={`${RAJADA} ${total + RAJADA + 10}`}
      style={{ strokeDashoffset: deslocamento, opacity: opacidade }}
    />
  );
}

export function VentoDaPagina({ children }: { children: ReactNode }) {
  const [ligado, setLigado] = useState(true);
  const [temp, setTemp] = useState(23);
  const reduzir = !!useReducedMotion();
  const caixa = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; caminhos: string[] } | null>(null);
  const topo = useMotionValue(0);
  const liberado = useMotionValue(0);
  const fase = useMotionValue(0);
  const primeira = useRef(true);

  // desenha as correntes de acordo com o tamanho real da página (refaz quando ela muda)
  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el) return;
    let quadro = 0;
    const refazer = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const s = el.querySelector("[data-saida-ar]")?.getBoundingClientRect();
        if (!s) return;
        topo.set(r.top + window.scrollY);
        const saida = { x0: s.left - r.left, x1: s.right - r.left, y: s.top - r.top };
        setGeo({ w: r.width, h: r.height, caminhos: tracar(r.width, r.height, saida, window.innerHeight) });
      });
    };
    const ro = new ResizeObserver(refazer);
    ro.observe(el);
    refazer();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(quadro);
    };
  }, [topo]);

  // o vento só sai depois que a aleta abre; desligar recolhe tudo
  useEffect(() => {
    if (reduzir) {
      liberado.set(ligado ? 1 : 0);
      return;
    }
    const atraso = primeira.current ? 2.8 : ligado ? 0.5 : 0;
    primeira.current = false;
    const a = animate(liberado, ligado ? 1 : 0, { duration: ligado ? 1.6 : 0.9, delay: atraso, ease: [0.65, 0, 0.35, 1] });
    return () => a.stop();
  }, [ligado, reduzir, liberado]);

  // rajadas mais rápidas quanto mais frio
  useEffect(() => {
    if (reduzir) return;
    const dur = 1.5 + ((temp - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)) * 2.5;
    const inicio = fase.get() % 1;
    const a = animate(fase, [inicio, inicio + 1], { duration: dur, ease: "linear", repeat: Infinity });
    return () => a.stop();
  }, [temp, reduzir, fase]);

  return (
    <Contexto.Provider value={{ ligado, setLigado, temp, setTemp }}>
      <div ref={caixa} className="relative">
        {geo && (
          <svg width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
            {geo.caminhos.map((d, k) => (
              <Corrente key={k} d={d} principal={geo.caminhos.length === 1 || k === 1} liberado={liberado} fase={fase} topo={topo} reduzir={reduzir} />
            ))}
          </svg>
        )}
        <div className="relative z-[1]">{children}</div>
      </div>
    </Contexto.Provider>
  );
}
