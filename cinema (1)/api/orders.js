const crypto = require("crypto");
const { neon } = require("@neondatabase/serverless");
const { CINEMA, PRECO, FILMES } = require("./_dados");

const sql = neon(process.env.DATABASE_URL);
const ALF = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O/1/I para não confundir
const novoCodigo = () => Array.from({ length: 6 }, () => ALF[crypto.randomInt(ALF.length)]).join("");
const STATUS = ["pago", "impresso", "utilizado", "cancelado"];

let ready;
const init = () =>
  ready ||
  (ready = sql`create table if not exists cinema_orders (
    id uuid primary key default gen_random_uuid(),
    codigo text not null unique,
    cliente text not null,
    cinema text not null,
    pagamento text not null,
    total numeric(10,2) not null,
    itens jsonb not null,
    status text not null default 'pago',
    criado timestamptz not null default now())`);

const admin = (req) => {
  const t = process.env.ADMIN_TOKEN;
  if (!t) return false;
  const a = Buffer.from(req.headers.authorization || "");
  const b = Buffer.from("Bearer " + t);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const corpo = (req) => (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {});
const qtd = (v) => (Number.isInteger(v) && v >= 0 && v <= 10 ? v : null);
const COD = (c) => String(c).trim().toUpperCase();

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    await init();

    // Compra (pública). O preço é sempre calculado aqui, no servidor.
    if (req.method === "POST") {
      const b = corpo(req);
      const cliente = String(b.cliente || "").trim().slice(0, 80);
      const pagamento = ["Pix", "Débito", "Crédito"].includes(b.pagamento) ? b.pagamento : null;
      const itens = (Array.isArray(b.itens) ? b.itens : []).slice(0, 10).map((i) => {
        const f = FILMES.find((x) => x.id === i.filme);
        const inteira = qtd(i.inteira), meia = qtd(i.meia);
        if (!f || !f.sessoes.includes(i.sessao) || inteira === null || meia === null || inteira + meia < 1) return null;
        return { filme: f.id, nome: f.nome, sala: f.sala, sessao: i.sessao, inteira, meia,
                 subtotal: inteira * PRECO.inteira + meia * PRECO.meia };
      });
      if (!cliente || !pagamento || !itens.length || itens.some((x) => !x))
        return res.status(400).json({ error: "compra inválida" });
      const total = itens.reduce((a, i) => a + i.subtotal, 0);
      for (let t = 0; t < 5; t++) {
        try {
          const r = await sql`insert into cinema_orders (codigo, cliente, cinema, pagamento, total, itens)
            values (${novoCodigo()}, ${cliente}, ${CINEMA}, ${pagamento}, ${total}, ${JSON.stringify(itens)}::jsonb)
            returning id, codigo, total`;
          return res.status(201).json(r[0]);
        } catch (e) {
          if (e.code !== "23505") throw e; // código repetido: tenta outro
        }
      }
      return res.status(500).json({ error: "não foi possível gerar o código" });
    }

    // Daqui para baixo: só com  Authorization: Bearer ADMIN_TOKEN
    if (!admin(req)) return res.status(401).json({ error: "não autorizado" });
    const { id, codigo, status, limit } = req.query;

    if (req.method === "GET") {
      const n = Math.min(parseInt(limit) || 50, 200);
      if (codigo) return res.status(200).json((await sql`select * from cinema_orders where codigo = ${COD(codigo)}`)[0] || null);
      if (id) return res.status(200).json((await sql`select * from cinema_orders where id = ${id}`)[0] || null);
      const r = status
        ? await sql`select * from cinema_orders where status = ${status} order by criado desc limit ${n}`
        : await sql`select * from cinema_orders order by criado desc limit ${n}`;
      return res.status(200).json(r);
    }

    if (req.method === "PATCH") {
      const b = corpo(req);
      if ((!id && !codigo) || !STATUS.includes(b.status))
        return res.status(400).json({ error: "informe id ou codigo e um status válido: " + STATUS.join(", ") });
      const r = id
        ? await sql`update cinema_orders set status = ${b.status} where id = ${id} returning *`
        : await sql`update cinema_orders set status = ${b.status} where codigo = ${COD(codigo)} returning *`;
      return res.status(200).json(r[0] || null);
    }

    res.status(405).json({ error: "método não permitido" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "erro interno" });
  }
};
