export const WHATSAPP = "5545991156828";
export const WHATSAPP_VISIVEL = "(45) 99115-6828";
export const GOOGLE_URL = "https://www.google.com/search?q=Climatizar+Cascavel+Ar-condicionado";
export const CRM_ENDPOINT = ""; // gancho do CRM de lembrete (ver README)
export const FILA_LOCAL = "climatizar_leads_v1";

export const whatsLink = (texto = "Olá! Vim pelo site e quero um orçamento.") =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

// caminho de arquivo em public/ respeitando o basePath da prévia
export const asset = (caminho: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${caminho}`;
