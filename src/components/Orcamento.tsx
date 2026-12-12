"use client";

import { CalendarCheck, ChatCircleText, MapPin, Receipt, WhatsappLogo } from "@phosphor-icons/react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CRM_ENDPOINT, FILA_LOCAL, WHATSAPP, WHATSAPP_VISIVEL, whatsLink } from "@/lib/config";
import { Revela, Titulo } from "./Revela";

type Erros = Partial<Record<"nome" | "whatsapp" | "servico", string>>;

export type Lead = {
  nome: string;
  whatsapp: string;
  servico: string;
  aparelhos: number;
  btus: string;
  bairro: string;
  mensagem: string;
  lembrete: boolean;
  lembrete_meses: number | null;
  origem: string;
  campanha: string | null;
  criado_em: string;
};

const passos = [
  { Icone: ChatCircleText, titulo: "Conte o que precisa", texto: "Se souber os BTUs e a marca, ajuda." },
  { Icone: Receipt, titulo: "Receba o orçamento", texto: "O que está incluso e o que não está. Sem surpresa no dia." },
  { Icone: CalendarCheck, titulo: "Agende a visita", texto: "No fim, a data da próxima limpeza fica anotada." },
];

const mascara = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
};

const textoWhats = (l: Lead) =>
  [
    "Olá, Climatizar! Vim pelo site e quero um orçamento.",
    "",
    `*Nome:* ${l.nome}`,
    `*Serviço:* ${l.servico}`,
    `*Aparelhos:* ${l.aparelhos} (${l.btus})`,
    l.bairro && `*Bairro:* ${l.bairro}`,
    l.mensagem && `*Detalhes:* ${l.mensagem}`,
    l.lembrete && `Quero lembrete da higienização a cada ${l.lembrete_meses} meses.`,
  ]
    .filter((x, i) => i === 1 || (x !== false && x !== ""))
    .join("\n");

const guardarLocal = (lead: Lead) => {
  try {
    const fila = JSON.parse(localStorage.getItem(FILA_LOCAL) || "[]");
    fila.push(lead);
    localStorage.setItem(FILA_LOCAL, JSON.stringify(fila.slice(-50)));
  } catch {
    /* modo privado: segue sem fila */
  }
};

const enviarCRM = async (lead: Lead) => {
  if (!CRM_ENDPOINT) return;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 4000);
  try {
    await fetch(CRM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead), signal: ctrl.signal, keepalive: true });
  } catch {
    /* o WhatsApp continua sendo o canal garantido */
  } finally {
    clearTimeout(t);
  }
};

const campo =
  "w-full min-h-[52px] rounded-xl border-[1.5px] border-ciano/20 bg-fundo px-4 py-3 text-base text-texto placeholder:text-[#8fa9c2] transition-[border-color,box-shadow] focus:border-ciano focus:shadow-[0_0_0_3px_rgba(145,212,245,0.25)] focus:outline-none aria-[invalid=true]:border-[#ffb4a9]";
const rotulo = "text-[0.92rem] font-semibold";

export function Orcamento() {
  const form = useRef<HTMLFormElement>(null);
  const [erros, setErros] = useState<Erros>({});
  const [tel, setTel] = useState("");
  const [lembrete, setLembrete] = useState(true);
  const [status, setStatus] = useState("");
  const [enviando, setEnviando] = useState(false);

  const validar = (f: HTMLFormElement): Erros => {
    const dados = new FormData(f);
    const e: Erros = {};
    if (String(dados.get("nome") || "").trim().length < 2) e.nome = "Diga como podemos te chamar.";
    if (String(dados.get("whatsapp") || "").replace(/\D/g, "").length < 10) e.whatsapp = "Confira o número, com DDD.";
    if (!dados.get("servico")) e.servico = 'Escolha um serviço (ou "Ainda não sei").';
    return e;
  };

  const montarLead = (f: HTMLFormElement): Lead => {
    const d = new FormData(f);
    const params = new URLSearchParams(location.search);
    return {
      nome: String(d.get("nome")).trim(),
      whatsapp: "55" + String(d.get("whatsapp")).replace(/\D/g, ""),
      servico: String(d.get("servico")),
      aparelhos: Number(d.get("aparelhos")) || 1,
      btus: String(d.get("btus")),
      bairro: String(d.get("bairro") || "").trim(),
      mensagem: String(d.get("mensagem") || "").trim(),
      lembrete,
      lembrete_meses: lembrete ? Number(d.get("lembrete_meses") || 12) : null,
      origem: params.get("utm_source") || (document.referrer ? new URL(document.referrer).hostname : "direto"),
      campanha: params.get("utm_campaign") || null,
      criado_em: new Date().toISOString(),
    };
  };

  const enviar = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = ev.currentTarget;
    setStatus("");
    const e = validar(f);
    setErros(e);
    if (Object.keys(e).length) {
      (f.querySelector(`[name=${Object.keys(e)[0]}]`) as HTMLElement | null)?.focus();
      return;
    }
    setEnviando(true);
    setStatus("Abrindo o WhatsApp…");
    const lead = montarLead(f);
    guardarLocal(lead);
    // abre a janela no próprio clique (evita bloqueio de pop-up) e manda pro CRM em paralelo
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(textoWhats(lead))}`;
    const janela = window.open(url, "_blank");
    if (janela) janela.opener = null;
    await enviarCRM(lead);
    if (!janela) location.href = url;
    setStatus("Pronto! É só tocar em enviar no WhatsApp.");
    setEnviando(false);
  };

  const revalidar = () => {
    if (form.current && Object.keys(erros).length) setErros(validar(form.current));
  };

  return (
    <section id="orcamento" className="relative overflow-hidden bg-[linear-gradient(170deg,#031327_0%,#062447_45%,#0a3a74_100%)] py-28 md:py-40">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-[80%] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(145,212,245,0.5),transparent)]" aria-hidden />
      <div className="relative mx-auto grid max-w-[1320px] gap-14 px-5 md:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <Titulo>
            Peça seu orçamento <em className="text-ciano">em menos de um minuto</em>
          </Titulo>
          <Revela atraso={0.1}>
            <p className="mt-6 max-w-[40ch] text-lg text-texto-2">Ao enviar, o WhatsApp abre com a mensagem pronta para a Climatizar.</p>
            <ol className="mt-10 grid gap-6">
              {passos.map(({ Icone, titulo, texto }) => (
                <li key={titulo} className="flex gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ciano/10 text-ciano">
                    <Icone size={24} weight="duotone" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold">{titulo}</h3>
                    <p className="text-texto-2">{texto}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ul className="mt-10 grid gap-3 font-medium">
              <li className="flex items-center gap-3">
                <WhatsappLogo size={22} className="text-ciano" aria-hidden />
                <a href={whatsLink()} target="_blank" rel="noopener" className="hover:underline">{WHATSAPP_VISIVEL}</a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin size={22} className="text-ciano" aria-hidden />
                Cascavel Velho. Atendemos Cascavel e região
              </li>
            </ul>
          </Revela>
        </div>

        <Revela atraso={0.15}>
          <form ref={form} onSubmit={enviar} noValidate className="grid gap-5 rounded-3xl border border-ciano/15 bg-marinho/85 p-6 shadow-[0_40px_80px_-40px_rgba(0,8,24,0.9)] backdrop-blur md:p-10">
            <div className="grid gap-2">
              <label htmlFor="nome" className={rotulo}>Seu nome</label>
              <input id="nome" name="nome" autoComplete="name" required className={campo} aria-invalid={!!erros.nome} aria-describedby="erro-nome" onInput={revalidar} />
              {erros.nome && <small id="erro-nome" className="text-sm text-[#ffb4a9]">{erros.nome}</small>}
            </div>
            <div className="grid gap-2">
              <label htmlFor="whatsapp" className={rotulo}>WhatsApp</label>
              <input
                id="whatsapp"
                name="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(45) 9 0000-0000"
                required
                value={tel}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setTel(mascara(e.target.value));
                  revalidar();
                }}
                className={campo}
                aria-invalid={!!erros.whatsapp}
                aria-describedby="erro-whatsapp"
              />
              {erros.whatsapp && <small id="erro-whatsapp" className="text-sm text-[#ffb4a9]">{erros.whatsapp}</small>}
            </div>
            <div className="grid gap-2">
              <label htmlFor="servico" className={rotulo}>Serviço</label>
              <select id="servico" name="servico" required defaultValue="" className={campo} aria-invalid={!!erros.servico} aria-describedby="erro-servico" onChange={revalidar}>
                <option value="">Escolha uma opção</option>
                <option>Instalação</option>
                <option>Higienização</option>
                <option>Manutenção ou conserto</option>
                <option>Compra de aparelho</option>
                <option>Desinstalação ou troca de lugar</option>
                <option>Ainda não sei</option>
              </select>
              {erros.servico && <small id="erro-servico" className="text-sm text-[#ffb4a9]">{erros.servico}</small>}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <label htmlFor="aparelhos" className={rotulo}>Quantos aparelhos</label>
                <input id="aparelhos" name="aparelhos" type="number" min={1} max={99} defaultValue={1} className={campo} />
              </div>
              <div className="grid gap-2">
                <label htmlFor="btus" className={rotulo}>Potência</label>
                <select id="btus" name="btus" defaultValue="Não sei" className={campo}>
                  <option>Não sei</option>
                  <option>9.000 BTUs</option>
                  <option>12.000 BTUs</option>
                  <option>18.000 BTUs</option>
                  <option>24.000 BTUs</option>
                  <option>30.000 BTUs ou mais</option>
                </select>
              </div>
            </div>
            <div className="grid gap-2">
              <label htmlFor="bairro" className={rotulo}>Bairro</label>
              <input id="bairro" name="bairro" autoComplete="address-level3" className={campo} />
            </div>
            <div className="grid gap-2">
              <label htmlFor="mensagem" className={rotulo}>
                Detalhes <span className="font-normal text-texto-2">(opcional)</span>
              </label>
              <textarea id="mensagem" name="mensagem" rows={3} placeholder="Ex.: split no quarto pingando desde a semana passada" className={`${campo} resize-y`} />
            </div>
            <fieldset className="rounded-xl border border-ciano/30 bg-ciano/[0.07] px-4 py-3.5">
              <legend className="sr-only">Lembrete da próxima higienização</legend>
              <label className="flex cursor-pointer items-center gap-3 font-semibold">
                <input type="checkbox" checked={lembrete} onChange={(e) => setLembrete(e.target.checked)} className="size-[18px] accent-ciano" />
                Quero ser avisado da próxima higienização
              </label>
              {lembrete && (
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-texto-2">
                  {[6, 12].map((m) => (
                    <label key={m} className="flex cursor-pointer items-center gap-2">
                      <input type="radio" name="lembrete_meses" value={m} defaultChecked={m === 12} className="size-[18px] accent-ciano" />A cada {m} meses
                    </label>
                  ))}
                </div>
              )}
            </fieldset>
            <button
              type="submit"
              disabled={enviando}
              className="inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-ciano font-semibold text-fundo shadow-[0_12px_40px_-12px_rgba(145,212,245,0.7)] transition-[background-color,transform] duration-300 hover:bg-ciano-forte active:scale-[0.98] disabled:cursor-progress disabled:opacity-60"
            >
              <WhatsappLogo size={22} weight="bold" aria-hidden />
              Enviar pelo WhatsApp
            </button>
            <p role="status" aria-live="polite" className="font-medium text-ciano empty:hidden">{status}</p>
            <p className="text-[0.8rem] text-texto-2">Seus dados vão só para a Climatizar, para responder o orçamento e enviar o lembrete que você escolher.</p>
          </form>
        </Revela>
      </div>
    </section>
  );
}
