# Climatizar Cascavel: landing de orçamento

Prévia de venda (sem contato com o negócio) no ar em https://ionlyshadows.github.io/climatizar-cascavel/ com `noindex` e `robots.txt` bloqueando buscadores. Ao ir para o domínio do cliente: tirar o `robots` de `src/app/layout.tsx`, apagar `public/robots.txt` e publicar sem `BASE_PATH`.

## Stack

- Next.js 16 (App Router) com exportação estática (`output: "export"`), Tailwind 4, Motion (`motion/react`), Lenis para rolagem suave, ícones Phosphor, Poppins via `next/font`.
- Direção visual: tema claro com pouco azul na interface; o azul fica para o aparelho e o ar. O aparelho é desenhado no jeito de ícone (contorno grosso arredondado, preenchimento chapado em dois tons) em `src/components/Split.tsx`, e na abertura fica atrás do texto.
- O vento (`src/components/Vento.tsx`) sai da aleta do aparelho da abertura e percorre a página inteira até o orçamento, crescendo conforme a rolagem. A bolinha na ponta é a única luz da página. No celular vira uma corrente só, pela margem.
- Três fios finos e claros saem junto: descem por baixo dos botões, dão uma volta em espiral no "Pedir orçamento" da abertura e depois seguem a rolagem pelo meio da página, com rajadas que aceleram quando a pessoa rola.
- Push na `main` publica pelo GitHub Actions (`.github/workflows/pages.yml`).

## Rodar

```
npm install
npm run dev
```

Capturas por ponto de rolagem: `node tools/cenas.cjs http://localhost:5178/ capturas 1440 900`.

## Seções e movimento

1. Abertura: o contorno do split se desenha atrás do texto, o visor acende, a aleta abre e o vento sai. Os três fios finos vão até o botão "Pedir orçamento" e dão a volta nele.
2. Do quarto abafado ao ar do jeito certo (`src/components/Caminho.tsx`): quatro blocos em ziguezague que rolam normalmente, sem prender a tela. Cada bloco se desenha quando aparece, a temperatura cai de 32° a 23° ao longo deles e o vento dá uma volta em torno de cada um. A corrente principal passa pelo vão entre os blocos.
3. Fio de ar: corrente com ponto de luz na margem esquerda (telas largas), acompanhando a rolagem até o formulário.
4. Serviços em mosaico, sinais de que precisa limpar, lembrete (linha do tempo percorrida pela rolagem), nota 5,0 / 188 com contagem, dúvidas, orçamento.

Tudo respeita `prefers-reduced-motion`.

## Formulário e CRM

O formulário valida, abre o WhatsApp da Climatizar com a mensagem pronta e guarda o lead no `localStorage` (`climatizar_leads_v1`, últimos 50). Se `CRM_ENDPOINT` em `src/lib/config.ts` tiver uma URL, o lead também vai por POST (JSON):

```json
{
  "nome": "Ana", "whatsapp": "5545999887766", "servico": "Higienização",
  "aparelhos": 2, "btus": "12.000 BTUs", "bairro": "Centro", "mensagem": "",
  "lembrete": true, "lembrete_meses": 6,
  "origem": "google-perfil", "campanha": null, "criado_em": "2026-12-12T18:00:00.000Z"
}
```

O lembrete conta a partir do serviço feito (não do pedido): o CRM marca a data quando o serviço é concluído e agenda o aviso para `lembrete_meses` depois.

## Pendências

- Trechos reais das avaliações do Google (hoje a seção mostra só a nota e o link).
- Fotos reais de serviços feitos (as dos cartões são do Unsplash, licença livre).
- Logo em arquivo original (a atual foi recortada do Instagram).
