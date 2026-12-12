# Climatizar Cascavel: landing de orçamento

Prévia de venda (sem contato com o negócio) no ar em https://ionlyshadows.github.io/climatizar-cascavel/ com `noindex` e `robots.txt` bloqueando buscadores. Ao ir para o domínio do cliente: tirar o `robots` de `src/app/layout.tsx`, apagar `public/robots.txt` e publicar sem `BASE_PATH`.

## Stack

- Next.js 16 (App Router) com exportação estática (`output: "export"`), Tailwind 4, Motion (`motion/react`), Lenis para rolagem suave, ícones Phosphor, Poppins via `next/font`.
- Vídeo de abertura feito em Remotion na pasta `video/` (desenho do split soprando ar, loop de 12 s). Formatos: `AberturaLarga` 1920x1080 e `AberturaAlta` 1080x1920. Render: `cd video && npx remotion render AberturaLarga ../public/video/abertura-larga.mp4 --codec=h264 --crf=26`.
- Push na `main` publica pelo GitHub Actions (`.github/workflows/pages.yml`).

## Rodar

```
npm install
npm run dev
```

Capturas por ponto de rolagem: `node tools/cenas.cjs http://localhost:5178/ capturas 1440 900`.

## Seções e movimento

1. Abertura: vídeo em tela cheia (recorte vertical abaixo de 1024 px), título entra com desfoque, vídeo aproxima ao rolar.
2. "Ligando" (fixa por 4 telas de rolagem): o desenho do split liga, a aleta abre, o leque de ar sai e o visor desce de 32° para 23°, com quatro etapas de texto (calor, instalação, higienização, conta de luz).
3. Fio de ar: corrente desenhada na margem esquerda (telas largas) que acompanha a rolagem até o formulário.
4. Serviços (bento com luz que segue o ponteiro), sinais de que precisa limpar, lembrete (linha do tempo percorrida pelo ar), nota 5,0 / 188 com contagem, dúvidas, orçamento.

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
