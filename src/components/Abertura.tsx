"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { WhatsappLogo } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { asset, whatsLink, WHATSAPP_VISIVEL } from "@/lib/config";

const sobe = {
  oculto: { opacity: 0, y: 28, filter: "blur(8px)" },
  visivel: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1.1, delay: 0.25 + i * 0.14, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export function Abertura() {
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduzir = useReducedMotion();
  const [alto, setAlto] = useState(false);

  // escolhe o recorte do vídeo pelo formato da tela (só baixa um dos dois)
  useEffect(() => {
    const mq = window.matchMedia("(max-aspect-ratio: 1/1), (max-width: 1023px)");
    const aplicar = () => setAlto(mq.matches);
    aplicar();
    mq.addEventListener("change", aplicar);
    return () => mq.removeEventListener("change", aplicar);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (reduzir) v.pause();
    else v.play().catch(() => {});
  }, [reduzir, alto]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const zoom = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const someTexto = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const desceTexto = useTransform(scrollYProgress, [0, 0.55], [0, 90]);
  const escurece = useTransform(scrollYProgress, [0, 1], [0, 0.7]);

  const formato = alto ? "alta" : "larga";

  return (
    <section ref={ref} id="topo" className="relative h-[100dvh] min-h-[620px] overflow-hidden bg-marinho">
      <motion.div style={reduzir ? undefined : { scale: zoom }} className="absolute inset-0">
        <video
          key={formato}
          ref={video}
          className="h-full w-full object-cover"
          style={{ objectPosition: alto ? "50% 0%" : "60% 30%" }}
          src={asset(`/video/abertura-${formato}.mp4`)}
          poster={asset(`/video/abertura-${formato}.jpg`)}
          muted
          loop
          playsInline
          autoPlay={!reduzir}
          preload="auto"
          aria-hidden="true"
        />
      </motion.div>
      {/* leitura do texto sobre o vídeo */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,19,39,0.88)_0%,rgba(3,19,39,0.5)_38%,rgba(3,19,39,0)_65%)] max-lg:bg-[linear-gradient(0deg,rgba(3,19,39,0.95)_0%,rgba(3,19,39,0.65)_45%,rgba(3,19,39,0)_70%)]" />
      <motion.div style={{ opacity: escurece }} className="absolute inset-0 bg-marinho" />

      <motion.div
        style={reduzir ? undefined : { opacity: someTexto, y: desceTexto }}
        className="relative mx-auto flex h-full max-w-[1320px] flex-col justify-end px-5 pb-[12vh] md:px-8 lg:justify-center lg:pb-0"
      >
        <motion.h1
          custom={0}
          initial={reduzir ? false : "oculto"}
          animate="visivel"
          variants={sobe}
          className="max-w-[18ch] text-[clamp(2.5rem,5vw,4.4rem)] font-bold leading-[1.06] tracking-[-0.03em]"
        >
          Ar gelado e limpo, <em className="inline-block pb-1 font-semibold text-ciano">do jeito certo</em>
        </motion.h1>
        <motion.p
          custom={1}
          initial={reduzir ? false : "oculto"}
          animate="visivel"
          variants={sobe}
          className="mt-6 max-w-[40ch] text-[1.08rem] leading-relaxed text-texto-2 md:text-lg"
        >
          Venda, instalação, higienização e manutenção de ar-condicionado em Cascavel e região. Orçamento rápido pelo WhatsApp.
        </motion.p>
        <motion.div custom={2} initial={reduzir ? false : "oculto"} animate="visivel" variants={sobe} className="mt-9 flex flex-wrap gap-3">
          <a
            href="#orcamento"
            className="inline-flex h-14 items-center rounded-full bg-ciano px-7 font-semibold text-fundo shadow-[0_12px_40px_-12px_rgba(145,212,245,0.7)] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-ciano-forte active:scale-[0.97]"
          >
            Pedir orçamento
          </a>
          <a
            href={whatsLink()}
            target="_blank"
            rel="noopener"
            className="inline-flex h-14 items-center gap-2.5 rounded-full border border-ciano/40 bg-marinho/40 px-6 font-semibold backdrop-blur-sm transition-colors duration-300 hover:border-ciano"
          >
            <WhatsappLogo size={22} weight="bold" className="text-ciano" aria-hidden />
            {WHATSAPP_VISIVEL}
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
