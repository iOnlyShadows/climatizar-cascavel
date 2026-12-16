"use client";

import {
  animate,
  cubicBezier,
  motion,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AZUL_MEDIO } from "./Split";

// Altura da tela onde fica a ponta do vento enquanto a pessoa rola
const PONTA = 0.8;
const RAJADA = 64;

// ys: altura máxima já alcançada (para achar o comprimento pela rolagem); xs e yr: ponto real (para a bolinha)
type Tabela = { total: number; ys: Float32Array; ls: Float32Array; xs: Float32Array; yr: Float32Array };

// Monta a tabela comprimento -> ponto do caminho. As curvas C (quase tudo) são calculadas aqui mesmo,
// com a fórmula da Bézier: pedir ponto a ponto ao navegador (getPointAtLength) somava meio segundo
// de travada ao abrir a página. Só os poucos arcos A da espiral do botão ainda são medidos pelo navegador.
const NS = "http://www.w3.org/2000/svg";
function medir(caminho: SVGPathElement): Tabela {
  const d = caminho.getAttribute("d") ?? "";
  const comandos = d.match(/[MCA][^MCA]*/g) ?? [];
  let temp: SVGPathElement | null = null;
  const ys: number[] = [];
  const ls: number[] = [];
  const xs: number[] = [];
  const yr: number[] = [];
  let x0 = 0;
  let y0 = 0;
  let base = 0;
  const ponto = (x: number, y: number, l: number) => {
    ys.push(Math.max(y, ys[ys.length - 1] ?? -Infinity));
    ls.push(l);
    xs.push(x);
    yr.push(y);
  };
  for (const c of comandos) {
    const nums = c.slice(1).trim().split(/[\s,]+/).map(Number);
    const fx = nums[nums.length - 2];
    const fy = nums[nums.length - 1];
    if (c[0] === "M") {
      if (!ys.length) ponto(fx, fy, 0);
    } else if (c[0] === "C") {
      const [ax, ay, bx, by] = nums;
      const corda = Math.hypot(ax - x0, ay - y0) + Math.hypot(bx - ax, by - ay) + Math.hypot(fx - bx, fy - by);
      const n = Math.max(4, Math.ceil(corda / 6));
      let px = x0;
      let py = y0;
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        const u = 1 - t;
        const x = u * u * u * x0 + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * fx;
        const y = u * u * u * y0 + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * fy;
        base += Math.hypot(x - px, y - py);
        ponto(x, y, base);
        px = x;
        py = y;
      }
    } else {
      if (!temp) {
        temp = document.createElementNS(NS, "path");
        caminho.parentNode?.appendChild(temp);
      }
      temp.setAttribute("d", `M ${x0} ${y0} ${c}`);
      const tam = temp.getTotalLength();
      const n = Math.max(1, Math.ceil(tam / 12));
      for (let i = 1; i <= n; i++) {
        const l = (i / n) * tam;
        const pt = temp.getPointAtLength(l);
        ponto(pt.x, pt.y, base + l);
      }
      base += tam;
    }
    x0 = fx;
    y0 = fy;
  }
  temp?.remove();
  if (ys.length < 2) ponto(xs[0] ?? 0, yr[0] ?? 0, 0);
  return { total: base, ys: Float32Array.from(ys), ls: Float32Array.from(ls), xs: Float32Array.from(xs), yr: Float32Array.from(yr) };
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

// ponto do caminho no comprimento l, pela tabela (getPointAtLength num caminho longo custa caro a cada quadro)
function pontoEm(t: Tabela, l: number) {
  const { ls, xs, yr } = t;
  if (l <= 0) return { x: xs[0], y: yr[0] };
  const n = ls.length - 1;
  if (l >= ls[n]) return { x: xs[n], y: yr[n] };
  let a = 0;
  let b = n;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (ls[m] < l) a = m;
    else b = m;
  }
  const f = (l - ls[a]) / Math.max(1e-6, ls[b] - ls[a]);
  return { x: xs[a] + f * (xs[b] - xs[a]), y: yr[a] + f * (yr[b] - yr[a]) };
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
type Parada = Caixa & { esquerda: boolean };

// No computador, a corrente do meio atravessa a seção 2 pelo vão entre os blocos em ziguezague,
// passando pelo canto de cada bloco onde começa a volta de vento dele.
function tracar(w: number, h: number, saida: { x0: number; x1: number; y: number }, vh: number, paradas: Parada[]) {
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
    const principal = k === 1 && paradas.length > 0;
    const de = principal ? paradas[0].y - passo * 0.6 : Infinity;
    const ate = principal ? paradas[paradas.length - 1].y + paradas[paradas.length - 1].h + passo * 0.4 : -Infinity;
    let y = saida.y + vh * 0.3;
    let i = 0;
    while (y + passo < h - 300) {
      y += passo;
      i++;
      if (y > de && y < ate) continue;
      const base = i % 2 ? 0.07 : 0.92;
      pts.push([w * base + lado * Math.min(42, w * 0.06) + Math.sin(i * 1.7 + k) * w * 0.025, y]);
    }
    if (principal) {
      for (const pr of paradas) {
        // vão entre as colunas, puxando de leve para o lado do bloco
        const vao = pr.esquerda ? pr.x + pr.w + 46 : pr.x - 46;
        pts.push([vao, pr.y - 18], [vao + (pr.esquerda ? 14 : -14), pr.y + pr.h * 0.55]);
      }
      pts.sort((a, b) => a[1] - b[1]);
    }
    pts.push([w * 0.5 + lado * 46, h - 140]);
    return suavizar(pts);
  });
}

type Ponto = [number, number];
type Caixa = { x: number; y: number; w: number; h: number };

// Três fios finos saem da aleta, descem por baixo dos botões, voltam pela direita e dão uma volta em espiral
// em torno do botão de orçamento da abertura (sentido horário). Depois descem a página serpenteando de leve.
// O trecho até o fim da volta é a "ida"; o resto, a "cauda".
function tracarFios(w: number, h: number, saida: { x0: number; x1: number; y: number }, alvo: Caixa, vh: number) {
  const cx = alvo.x + alvo.w / 2;
  const cy = alvo.y + alvo.h / 2;
  const celular = w < 768;
  const f = (p: Ponto) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  return [0, 1, 2].map((k) => {
    const giro = [60, 150, 240, 330, 360];
    // a volta abre um pouco a cada quarto, como espiral
    const raio = (i: number): [number, number] => [alvo.w / 2 + 12 + k * 8 + i * 4, alvo.h / 2 + 10 + k * 7 + i * 3];
    const em = (graus: number, i: number): Ponto => {
      const t = (graus * Math.PI) / 180;
      const [rx, ry] = raio(i);
      return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
    };
    const inicio: Ponto = [saida.x0 + (saida.x1 - saida.x0) * (0.2 + 0.22 * k), saida.y + 2];
    const entrada = em(giro[0], 0);
    const c1: Ponto = celular ? [Math.min(w - 12, inicio[0] + 60 + k * 12), inicio[1] + vh * 0.3] : [inicio[0] - 30 + k * 20, inicio[1] + 230 + k * 18];
    const c2: Ponto = celular ? [w - 14 - k * 8, entrada[1] + 70 + k * 10] : [entrada[0] + 260 + k * 30, entrada[1] + 120 + k * 14];
    let ida = `M ${f(inicio)} C ${f(c1)}, ${f(c2)}, ${f(entrada)}`;
    for (let i = 1; i < giro.length; i++) {
      const [rx, ry] = raio(i);
      ida += ` A ${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 1 ${f(em(giro[i], i))}`;
    }

    const saidaFio = em(360, giro.length - 1);
    const passo = vh * 0.55;
    const cauda: Ponto[] = [saidaFio, [saidaFio[0] + 6, saidaFio[1] + 110]];
    const amplitude = celular ? 0.36 : 0.26 - k * 0.04;
    for (let y = saidaFio[1] + 110 + passo, i = 1; y < h - 160; y += passo, i++) {
      cauda.push([w * (0.5 + amplitude * Math.sin(i * 0.85 + k * 2.1)), y]);
    }
    const resto = suavizar(cauda).replace(/^M [^C]+/, "");
    return { ida, d: `${ida} ${resto}` };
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
    if (!principal || !tabela.current) return;
    const p = pontoEm(tabela.current, h);
    bx.set(p.x);
    by.set(p.y);
  });

  return (
    <g>
      <motion.path ref={ref} d={d} fill="none" stroke={principal ? "#a9d2f3" : "#c9e2f7"} strokeWidth={principal ? 2.6 : 2} strokeLinecap="round" style={{ strokeDasharray: desenhado }} />
      {!reduzir &&
        [0, 1, 2].map((j) => <RajadaPath key={j} d={d} cab={cab} fase={fase} j={j} total={total} principal={principal} />)}
      {principal && (
        // halo em círculo chapado: filtro de sombra num elemento que se move repinta a cada quadro
        <motion.g style={{ opacity: bolinha }}>
          <motion.circle cx={bx} cy={by} r={13} fill={AZUL_MEDIO} fillOpacity={0.16} />
          <motion.circle cx={bx} cy={by} r={6} fill={AZUL_MEDIO} stroke="#ffffff" strokeWidth={2.5} />
        </motion.g>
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

// Padrão de traços (traço, vão, traço, vão...) deslocado por `deslocamento` e cortado no comprimento `ate`:
// equivale a strokeDashoffset, mas sem desenhar nada depois da ponta do fio.
function tracosAte(padrao: number[], deslocamento: number, ate: number) {
  const periodo = padrao.reduce((a, b) => a + b, 0);
  let fase = ((deslocamento % periodo) + periodo) % periodo;
  let i = 0;
  while (fase >= padrao[i]) {
    fase -= padrao[i];
    i = (i + 1) % padrao.length;
  }
  const lista: number[] = [];
  if (i % 2 === 1) lista.push(0); // começa dentro de um vão: traço vazio antes
  let resto = padrao[i] - fase;
  let feito = 0;
  while (feito + resto < ate) {
    lista.push(resto);
    feito += resto;
    i = (i + 1) % padrao.length;
    resto = padrao[i];
  }
  const ultimo = Math.max(0, ate - feito);
  if (i % 2 === 0) lista.push(ultimo, 1e6);
  else lista.push(ultimo + 1e6);
  return lista.map((n) => n.toFixed(1)).join(" ");
}

// a ida dos três fios: cada um leva IDA segundos e sai DEFASAGEM depois do anterior
const IDA = 2.3;
const DEFASAGEM = 0.3;
const LARGADA = IDA + DEFASAGEM * 2;
const curvaIda = cubicBezier(0.45, 0, 0.2, 1);

function Fio({ ida, d, k, topo, fluxo, largada, reduzir }: { ida: string; d: string; k: number; topo: MotionValue<number>; fluxo: MotionValue<number>; largada: MotionValue<number>; reduzir: boolean }) {
  const refIda = useRef<SVGPathElement>(null);
  const ref = useRef<SVGPathElement>(null);
  const tabela = useRef<Tabela | null>(null);
  const [total, setTotal] = useState(0);
  const idaMV = useMotionValue(0);
  const totalMV = useMotionValue(0);
  const { scrollY } = useScroll();
  const prog = useTransform(largada, [DEFASAGEM * k, DEFASAGEM * k + IDA], [0, 1], { ease: curvaIda });
  const cru = useMotionValue(0);

  const atualizar = useCallback(() => {
    if (tabela.current) cru.set(ate(tabela.current, scrollY.get() + window.innerHeight * (0.6 + k * 0.07) - topo.get()));
  }, [cru, scrollY, topo, k]);

  useEffect(() => {
    if (!ref.current || !refIda.current) return;
    tabela.current = medir(ref.current);
    idaMV.set(refIda.current.getTotalLength());
    totalMV.set(tabela.current.total);
    setTotal(tabela.current.total);
    atualizar();
  }, [d, atualizar, idaMV, totalMV]);
  useMotionValueEvent(scrollY, "change", atualizar);

  const suave = useSpring(cru, { stiffness: 38, damping: 18 });
  const cab = useTransform(() => {
    const p = prog.get();
    const ida = idaMV.get();
    const rolagem = reduzir ? cru.get() : suave.get();
    return p < 1 ? ida * p : Math.max(ida, rolagem);
  });
  const revelado = useTransform(() => `${cab.get()} ${totalMV.get() + 10}`);
  const cometa = useTransform(cab, (c) => -(c - 70));
  const cometaVisivel = useTransform(prog, [0, 0.04, 0.9, 1], [0, 1, 1, 0]);
  // rajadas finas só no trecho já revelado: o padrão de traços é montado até a ponta do fio e acaba num vão
  // longo. (Uma máscara do tamanho da página fazia o mesmo, mas custava quadros lentos ao rolar.)
  const padrao = [26, 110 + k * 30, 8, 150 - k * 20];
  const rajadas = useTransform(() => tracosAte(padrao, fluxo.get(), cab.get()));

  return (
    <g>
      <path ref={refIda} d={ida} fill="none" stroke="none" />
      <motion.path ref={ref} d={d} fill="none" stroke="#cfe3f5" strokeWidth={1.4} strokeLinecap="round" style={{ strokeDasharray: revelado }} />
      {!reduzir && (
        <>
          {/* rajadas finas correndo dentro do fio, mais rápidas quando a pessoa rola */}
          <motion.path d={d} fill="none" stroke="#9ccbef" strokeWidth={1.5} strokeLinecap="round" style={{ strokeDasharray: rajadas, opacity: 0.85 }} />
          <motion.path d={d} fill="none" stroke="#86bdea" strokeWidth={1.9} strokeLinecap="round" strokeDasharray={`70 ${total + 200}`} style={{ strokeDashoffset: cometa, opacity: cometaVisivel }} />
        </>
      )}
    </g>
  );
}

export function VentoDaPagina({ children }: { children: ReactNode }) {
  const reduzir = !!useReducedMotion();
  const caixa = useRef<HTMLDivElement>(null);
  const alvo = useRef<HTMLElement | null>(null);
  const ultima = useRef("");
  const [geo, setGeo] = useState<{ w: number; h: number; caminhos: string[]; fios: { ida: string; d: string }[] } | null>(null);
  const topo = useMotionValue(0);
  const liberado = useMotionValue(reduzir ? 1 : 0);
  const fase = useMotionValue(0);
  const fluxo = useMotionValue(0);
  // tempo da ida dos fios, em segundos: começa logo depois que a aleta abre, uma vez só
  const largada = useMotionValue(reduzir ? LARGADA : 0);
  const { scrollY } = useScroll();
  const velocidade = useVelocity(scrollY);

  // desenha o vento de acordo com o tamanho real da página (refaz quando ela muda)
  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el) return;
    let quadro = 0;
    const refazer = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const s = el.querySelector("[data-saida-ar]")?.getBoundingClientRect();
        alvo.current = el.querySelector<HTMLElement>("[data-alvo-ar]");
        const b = alvo.current?.getBoundingClientRect();
        if (!s || !b) return;
        topo.set(r.top + window.scrollY);
        const saida = { x0: s.left - r.left, x1: s.right - r.left, y: s.top - r.top };
        // o botão entra subindo 22px: mede pela posição final
        const emMovimento = parseFloat(getComputedStyle(alvo.current!.parentElement!).transform.split(",")[5] ?? "0") || 0;
        const botao = { x: b.left - r.left, y: b.top - r.top - emMovimento, w: b.width, h: b.height };
        const vh = window.innerHeight;
        const paradas: Parada[] = [...el.querySelectorAll<HTMLElement>("[data-parada-ar]")].map((p) => {
          const c = p.getBoundingClientRect();
          return { x: c.left - r.left, y: c.top - r.top, w: c.width, h: c.height, esquerda: p.dataset.paradaAr === "esq" };
        });
        const caminhos = tracar(r.width, r.height, saida, vh, paradas);
        const fios = tracarFios(r.width, r.height, saida, botao, vh);
        // só redesenha (e remede) quando o traçado mudou de fato
        const chave = caminhos.join("") + fios.map((f) => f.d).join("");
        if (chave === ultima.current) return;
        ultima.current = chave;
        setGeo({ w: r.width, h: r.height, caminhos, fios });
      });
    };
    const ro = new ResizeObserver(refazer);
    ro.observe(el);
    refazer();
    const depois = setTimeout(refazer, 1600);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(quadro);
      clearTimeout(depois);
    };
  }, [topo]);

  // o vento só sai depois que a aleta abre
  useEffect(() => {
    if (reduzir) return;
    const a = animate(liberado, 1, { duration: 1.6, delay: 2.8, ease: [0.65, 0, 0.35, 1] });
    const r = animate(fase, [0, 1], { duration: 2.6, ease: "linear", repeat: Infinity });
    const l = animate(largada, LARGADA, { duration: LARGADA, delay: 2.9, ease: "linear" });
    return () => {
      a.stop();
      r.stop();
      l.stop();
    };
  }, [reduzir, liberado, fase, largada]);

  // fluxo das rajadas dos fios: corre sempre devagar e acelera com a velocidade da rolagem
  useAnimationFrame((_, dt) => {
    if (reduzir) return;
    const extra = Math.min(Math.abs(velocidade.get()), 4000) * 0.35;
    fluxo.set(fluxo.get() - ((55 + extra) * Math.min(dt, 64)) / 1000);
  });

  return (
    <div ref={caixa} className="relative">
      {geo && (
        <svg width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          {geo.fios.map((f, k) => (
            <Fio key={`f${k}`} ida={f.ida} d={f.d} k={k} topo={topo} fluxo={fluxo} largada={largada} reduzir={reduzir} />
          ))}
          {geo.caminhos.map((d, k) => (
            <Corrente key={k} d={d} principal={geo.caminhos.length === 1 || k === 1} liberado={liberado} fase={fase} topo={topo} reduzir={reduzir} />
          ))}
        </svg>
      )}
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}
