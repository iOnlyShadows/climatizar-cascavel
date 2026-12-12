// Climatizar Cascavel: comportamento da landing.
// Ligação com o CRM: preencha CONFIG.crmEndpoint com a URL que recebe o lead (POST JSON).
// Enquanto estiver vazio, o lead fica só numa fila local (localStorage) e segue pelo WhatsApp.

const CONFIG = {
  whatsapp: "5545991156828",
  crmEndpoint: "", // ex.: "https://SEU-PROJETO.supabase.co/functions/v1/novo-lead"
  filaLocal: "climatizar_leads_v1",
};

document.documentElement.classList.add("js");

// ---------- Revelar no scroll (IntersectionObserver, sem listener de scroll) ----------
(() => {
  const itens = document.querySelectorAll(".revela");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    itens.forEach((el) => el.classList.add("visivel"));
    return;
  }
  // atraso em cascata dentro de cada grupo
  itens.forEach((el) => {
    const irmaos = [...el.parentElement.children].filter((c) => c.classList.contains("revela"));
    el.style.setProperty("--i", irmaos.indexOf(el));
  });
  const io = new IntersectionObserver(
    (entradas) => entradas.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); }
    }),
    { threshold: 0.18, rootMargin: "0px 0px -40px 0px" }
  );
  itens.forEach((el) => io.observe(el));
})();

// ---------- Formulário de orçamento ----------
(() => {
  const form = document.getElementById("form-orcamento");
  if (!form) return;
  const tel = form.whatsapp;
  const status = document.getElementById("form-status");
  const chkLembrete = document.getElementById("quer-lembrete");
  const meses = document.getElementById("lembrete-meses");

  // máscara simples (45) 9 9115-6828
  tel.addEventListener("input", () => {
    const d = tel.value.replace(/\D/g, "").slice(0, 11);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 3) v = `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3)}`;
    if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
    tel.value = v;
  });

  chkLembrete.addEventListener("change", () => { meses.hidden = !chkLembrete.checked; });

  const mostrarErro = (campo, msg) => {
    const alvo = document.getElementById(`erro-${campo.name}`);
    campo.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) campo.setAttribute("aria-describedby", alvo.id); else campo.removeAttribute("aria-describedby");
    alvo.textContent = msg;
  };

  const validar = () => {
    let ok = true;
    const nome = form.nome.value.trim();
    const digitos = tel.value.replace(/\D/g, "");
    mostrarErro(form.nome, nome.length >= 2 ? "" : "Diga como podemos te chamar.");
    mostrarErro(tel, digitos.length >= 10 ? "" : "Confira o número, com DDD.");
    mostrarErro(form.servico, form.servico.value ? "" : "Escolha um serviço (ou \"Ainda não sei\").");
    if (nome.length < 2 || digitos.length < 10 || !form.servico.value) ok = false;
    return ok;
  };

  // lead no formato que o CRM vai consumir (ver README)
  const montarLead = () => {
    const querLembrete = chkLembrete.checked;
    const params = new URLSearchParams(location.search);
    return {
      nome: form.nome.value.trim(),
      whatsapp: "55" + tel.value.replace(/\D/g, ""),
      servico: form.servico.value,
      aparelhos: Number(form.aparelhos.value) || 1,
      btus: form.btus.value,
      bairro: form.bairro.value.trim(),
      mensagem: form.mensagem.value.trim(),
      lembrete: querLembrete,
      lembrete_meses: querLembrete ? Number(form.querySelector("[name=lembrete_meses]:checked")?.value || 12) : null,
      origem: params.get("utm_source") || (document.referrer ? new URL(document.referrer).hostname : "direto"),
      campanha: params.get("utm_campaign") || null,
      criado_em: new Date().toISOString(),
    };
  };

  const textoWhats = (l) => [
    `Olá, Climatizar! Vim pelo site e quero um orçamento.`,
    ``,
    `*Nome:* ${l.nome}`,
    `*Serviço:* ${l.servico}`,
    `*Aparelhos:* ${l.aparelhos} (${l.btus})`,
    l.bairro && `*Bairro:* ${l.bairro}`,
    l.mensagem && `*Detalhes:* ${l.mensagem}`,
    l.lembrete && `Quero lembrete da higienização a cada ${l.lembrete_meses} meses.`,
  ].filter((x, i) => i === 1 || (x !== false && x !== "")).join("\n");

  const guardarLocal = (lead) => {
    try {
      const fila = JSON.parse(localStorage.getItem(CONFIG.filaLocal) || "[]");
      fila.push(lead);
      localStorage.setItem(CONFIG.filaLocal, JSON.stringify(fila.slice(-50)));
    } catch { /* modo privado: segue sem fila */ }
  };

  const enviarCRM = async (lead) => {
    if (!CONFIG.crmEndpoint) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    try {
      await fetch(CONFIG.crmEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
        signal: ctrl.signal,
        keepalive: true,
      });
    } catch { /* o WhatsApp continua sendo o canal garantido */ }
    finally { clearTimeout(t); }
  };

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    status.textContent = "";
    if (!validar()) {
      form.querySelector("[aria-invalid=true]")?.focus();
      return;
    }
    const botao = form.querySelector("button[type=submit]");
    botao.disabled = true;
    status.textContent = "Abrindo o WhatsApp…";

    const lead = montarLead();
    guardarLocal(lead);
    // abre a janela já no clique (evita bloqueio de pop-up) e manda pro CRM em paralelo
    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(textoWhats(lead))}`;
    const janela = window.open(url, "_blank");
    if (janela) janela.opener = null;
    await enviarCRM(lead);
    if (!janela) location.href = url;

    status.textContent = "Pronto! É só tocar em enviar no WhatsApp.";
    botao.disabled = false;
  });

  // limpa o erro assim que a pessoa corrige
  ["nome", "whatsapp", "servico"].forEach((n) => {
    form[n].addEventListener("input", () => {
      if (form[n].getAttribute("aria-invalid") === "true") validar();
    });
  });
})();
