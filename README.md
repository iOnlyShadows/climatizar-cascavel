# Climatizar Cascavel: landing de orçamento

Página estática (HTML + CSS + JS puro, sem build) para a **Climatizar Cascavel Ar-condicionado** (Cascavel Velho, Cascavel-PR).
Status: **prévia de venda no ar em https://ionlyshadows.github.io/climatizar-cascavel/** (GitHub Pages, push na `main` publica). Nenhum contato foi feito com o negócio.

A prévia está com `noindex` e `robots.txt` bloqueando indexação, porque ainda não foi autorizada pela Climatizar. **Remover os dois ao publicar no domínio do cliente**, senão o site não aparece no Google.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `index.html` | Página, SEO (title, description, Open Graph, schema `HVACBusiness` com nota 5,0 / 188 avaliações) |
| `styles.css` | Visual: tema claro/escuro automático, 1 cor de destaque (petróleo), raio 14px |
| `app.js` | Animação de entrada, máscara do telefone, validação, envio pelo WhatsApp e gancho do CRM |
| `img/` | 4 fotos ilustrativas do Unsplash (licença livre) em WebP |
| `tools/captura.cjs` | Tira prints desktop/celular/escuro com o servidor local rodando na porta 5178 |

Rodar local: servidor `climatizar` no `D:\Projetos\.claude\launch.json` (ou `python -m http.server 5178` dentro desta pasta).

## Seções

1. Hero (manchete, orçamento, WhatsApp) → 2. Nota 5,0 no Google → 3. Serviços (bento: instalação, higienização, manutenção, troca de lugar, empresas) → 4. Sinais de que precisa de limpeza → 5. **Lembrete de higienização** (6 ou 12 meses) → 6. Como funciona → 7. Avaliações (placeholders) → 8. Dúvidas → 9. Formulário de orçamento.

## Como o formulário funciona hoje

Ao enviar: valida nome, WhatsApp e serviço → monta o lead → guarda numa fila local (`localStorage`, chave `climatizar_leads_v1`, últimos 50) → abre o WhatsApp `5545991156828` com a mensagem pronta → se `CONFIG.crmEndpoint` estiver preenchido em `app.js`, manda o lead por POST em paralelo (timeout de 4 s; se falhar, o WhatsApp segue sendo o canal garantido).

### Formato do lead (o que o CRM recebe)

```json
{
  "nome": "Rosana Kuhn",
  "whatsapp": "5545999887766",
  "servico": "Instalação | Higienização | Manutenção ou conserto | Desinstalação ou troca de lugar | Ainda não sei",
  "aparelhos": 1,
  "btus": "Não sei | 9.000 BTUs | ...",
  "bairro": "",
  "mensagem": "",
  "lembrete": true,
  "lembrete_meses": 6,
  "origem": "utm_source, domínio de origem ou 'direto'",
  "campanha": null,
  "criado_em": "2026-12-12T17:42:03.383Z"
}
```

## Ligar ao CRM (próximo passo, não feito)

1. Criar a tabela de clientes/serviços (ex.: Supabase) com `ultimo_servico_em` e `proximo_lembrete_em`.
2. Uma função (edge function) recebe o POST acima e grava o lead.
3. Quando o serviço for **feito**, marcar `ultimo_servico_em`; `proximo_lembrete_em = ultimo_servico_em + lembrete_meses`.
4. Rotina diária lista quem vence nos próximos 7 dias e gera a mensagem de lembrete (envio manual por link `wa.me` ou API oficial do WhatsApp).
5. Colocar a URL da função em `CONFIG.crmEndpoint` no `app.js`.

Importante: o lembrete conta a partir do **serviço feito**, não do pedido de orçamento.

## Pendências antes de mostrar/publicar

- [ ] 3 trechos **reais** de avaliações do Google (seção Avaliações está com `[INSERIR]`)
- [ ] Área atendida (FAQ "Quais bairros", está com `[CONFIRMAR]`)
- [ ] Confirmar se fazem **todos** os serviços listados (conserto/carga de gás, desinstalação, empresas)
- [ ] Confirmar frases de processo: teste antes de ir embora, diagnóstico antes de trocar peça, "sem perder gás"
- [ ] Endereço completo (hoje só "Cascavel Velho") e mapa, se quiserem
- [ ] Fotos reais de serviços da Climatizar no lugar das do Unsplash; logo, se existir
- [ ] Domínio: trocar `SEU-DOMINIO.com.br` no `canonical` e usar URL absoluta no `og:image`
- [ ] Fontes e ícones vêm de CDN (Google Fonts e unpkg); para produção, hospedar localmente
- [ ] Texto de privacidade (LGPD) revisado se o lembrete for automatizado
