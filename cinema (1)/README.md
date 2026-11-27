# Cine Central: ingressos + API

Site de várias páginas + API serverless (Vercel) + banco Neon.

## Páginas
| Rota | O que é |
|---|---|
| `/` | Home com filmes em cartaz |
| `/filme/?id=farofeiros` | Escolher sessão e ingressos (inteira/meia) |
| `/carrinho/` | Carrinho |
| `/nome/` | Nome do cliente |
| `/pay/` | Forma de pagamento (Pix, Débito, Crédito) |
| `/pagando/` | Tela "processando pagamento" |
| `/parabens/` | Compra confirmada, mostra o **código** |
| `/api/` (ou `/painel/`) | Bilheteria: digita o código, acha a compra e imprime |

## Deploy
1. Suba esta pasta na Vercel (Framework: Other).
2. Na Vercel: Storage > Neon (ou crie em neon.tech) e confirme a variável `DATABASE_URL`.
3. Crie a variável `ADMIN_TOKEN` com uma senha forte (ex.: `openssl rand -hex 32`).
4. Redeploy. A tabela `cinema_orders` é criada sozinha na primeira compra.

## Filmes, horários e preços
Edite só `assets/filmes.json` (o site e a API leem o mesmo arquivo).

## API
- `POST /api/orders` público. Body: `{cliente, pagamento:"Pix|Débito|Crédito", itens:[{filme:"farofeiros", sessao:"19:00", inteira:2, meia:1}]}` → `{id, codigo, total}` (o preço é calculado no servidor).
- `GET /api/orders?codigo=ABC123` busca a compra pelo código.
- `GET /api/orders?status=pago` · `GET /api/orders?id=UUID`
- `PATCH /api/orders?codigo=ABC123 {"status":"utilizado"}` (status: pago, impresso, utilizado, cancelado)

Rotas protegidas exigem `Authorization: Bearer ADMIN_TOKEN`.

## Local
Com Live Server (só estático) o site funciona em **modo demo**, salvando as compras no navegador.
Para testar a API de verdade: `npm install` e `npx vercel dev`.

## Atenção
O pagamento aqui é **simulado** (a tela "processando" só espera alguns segundos). Para cobrar de verdade, integre um provedor (Mercado Pago, Stripe, Pix de um banco etc.) antes de marcar a compra como paga.
