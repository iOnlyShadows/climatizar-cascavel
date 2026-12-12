"use client";

import Lenis from "lenis";
import { useEffect } from "react";

// Rolagem com inércia; desligada para quem pede menos movimento.
export function RolagemSuave() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -72 } });
    let id = 0;
    const quadro = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, []);
  return null;
}
