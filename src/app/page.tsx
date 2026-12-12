import { Abertura } from "@/components/Abertura";
import { Duvidas } from "@/components/Duvidas";
import { Ligando } from "@/components/Ligando";
import { Lembrete } from "@/components/Lembrete";
import { Nota } from "@/components/Nota";
import { Orcamento } from "@/components/Orcamento";
import { RolagemSuave } from "@/components/RolagemSuave";
import { Rodape, WhatsFlutuante } from "@/components/Rodape";
import { Servicos } from "@/components/Servicos";
import { Sinais } from "@/components/Sinais";
import { Topo } from "@/components/Topo";
import { VentoDaPagina } from "@/components/Vento";

export default function Home() {
  return (
    <>
      <RolagemSuave />
      <Topo />
      <main>
        <VentoDaPagina>
          <Abertura />
          <Ligando />
          <Servicos />
          <Sinais />
          <Lembrete />
          <Nota />
          <Duvidas />
          <Orcamento />
        </VentoDaPagina>
      </main>
      <Rodape />
      <WhatsFlutuante />
    </>
  );
}
