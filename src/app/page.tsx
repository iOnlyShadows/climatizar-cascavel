import { Abertura } from "@/components/Abertura";
import { Duvidas } from "@/components/Duvidas";
import { FioDeAr } from "@/components/FioDeAr";
import { Ligando } from "@/components/Ligando";
import { Lembrete } from "@/components/Lembrete";
import { Nota } from "@/components/Nota";
import { Orcamento } from "@/components/Orcamento";
import { RolagemSuave } from "@/components/RolagemSuave";
import { Rodape, WhatsFlutuante } from "@/components/Rodape";
import { Servicos } from "@/components/Servicos";
import { Sinais } from "@/components/Sinais";
import { Topo } from "@/components/Topo";

export default function Home() {
  return (
    <>
      <RolagemSuave />
      <Topo />
      <main>
        <Abertura />
        <Ligando />
        <FioDeAr>
          <Servicos />
          <Sinais />
          <Lembrete />
          <Nota />
          <Duvidas />
          <Orcamento />
        </FioDeAr>
      </main>
      <Rodape />
      <WhatsFlutuante />
    </>
  );
}
