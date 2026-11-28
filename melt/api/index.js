const express = require('express'), { Pool } = require('pg'), crypto = require('crypto'), path = require('path');
const conn = (process.env.DATABASE_URL || '').replace(/([?&])channel_binding=[^&]*&?/, '$1').replace(/[?&]$/, '');
const pool = new Pool({ connectionString: conn, ssl: { rejectUnauthorized: false }, max: 1 });
const SECRET = process.env.SECRET || 'artcine-troque-esse-segredo';
const app = express();
app.use(express.json({ limit: '12mb' }));

const q = (t, p) => pool.query(t, p).then(r => r.rows);
const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sign = id => { const b = Buffer.from(String(id)).toString('base64url'); return b + '.' + crypto.createHmac('sha256', SECRET).update(b).digest('base64url'); };
const verify = t => { const [b, h] = (t || '').split('.'); if (!b || !h) return null; return crypto.createHmac('sha256', SECRET).update(b).digest('base64url') === h ? Number(Buffer.from(b, 'base64url').toString()) : null; };
const hash = (pw, salt = crypto.randomBytes(16).toString('hex')) => salt + ':' + crypto.scryptSync(pw, salt, 32).toString('hex');
const check = (pw, st) => hash(pw, st.split(':')[0]) === st;

async function init() {
  await q(`CREATE TABLE IF NOT EXISTS users(id serial PRIMARY KEY,name text,email text UNIQUE,password text,photo text,created_at timestamptz DEFAULT now())`);
  await q(`CREATE TABLE IF NOT EXISTS banners(id serial PRIMARY KEY,title text,subtitle text,image text,movie_id int,color text,created_at timestamptz DEFAULT now())`);
  await q(`CREATE TABLE IF NOT EXISTS movies(id serial PRIMARY KEY,slug text UNIQUE,title text,synopsis text,classification text,rating numeric,year int,genre text,poster text,banner text,created_at timestamptz DEFAULT now())`);
  await q(`CREATE TABLE IF NOT EXISTS sessions(id serial PRIMARY KEY,movie_id int REFERENCES movies(id) ON DELETE CASCADE,date text,time text,price numeric,half_price numeric)`);
  await q(`CREATE TABLE IF NOT EXISTS purchases(id serial PRIMARY KEY,code text UNIQUE,user_id int,movie_id int,session_id int,people int,total numeric,method text,created_at timestamptz DEFAULT now())`);
  await q(`CREATE TABLE IF NOT EXISTS snacks(id serial PRIMARY KEY,code text UNIQUE,user_id int,itens jsonb,total numeric,method text,created_at timestamptz DEFAULT now())`);
  if ((await q('SELECT 1 FROM movies LIMIT 1')).length) return;
  const seed = [
    ['Lâmina Azul', 'Um espadachim solitário cruza montanhas nebulosas para devolver uma relíquia perdida e descobre que o caminho é mais perigoso que o destino.', '14', 8.4, 2026, 'Ação'],
    ['Noites em Lisboa', 'Dois desconhecidos se encontram por acaso numa viagem e têm apenas três noites para decidir se o destino também os quer juntos.', '12', 7.9, 2026, 'Romance'],
    ['O Pequeno Dragão', 'Um dragão que tem medo de altura aprende a voar com a ajuda de uma menina inventora e seu robô de lata.', 'L', 7.6, 2025, 'Animação'],
    ['A Casa do Vale', 'Uma família herda uma casa isolada e percebe que ela nunca esteve realmente vazia.', '16', 7.1, 2026, 'Terror'],
    ['Quatro Estações', 'A história de uma orquestra de bairro que luta para salvar seu teatro e redescobre o valor de tocar junto.', '10', 8.1, 2026, 'Especial'],
    ['Velocidade Final', 'Um ex-piloto volta às pistas por uma última corrida em que nada é o que parece.', '12', 6.8, 2025, 'Ação']
  ];
  const today = new Date(Date.now() - 3 * 3600e3);
  for (const [t, s, c, r, y, g] of seed) {
    const [m] = await q('INSERT INTO movies(slug,title,synopsis,classification,rating,year,genre) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id', [slugify(t), t, s, c, r, y, g]);
    for (const [d, h, p] of [[0, '19:30', 32], [1, '16:00', 30], [3, '20:45', 36]]) {
      const dt = new Date(today.getTime() + d * 864e5).toISOString().slice(0, 10);
      await q('INSERT INTO sessions(movie_id,date,time,price,half_price) VALUES($1,$2,$3,$4,$5)', [m.id, dt, h, p, p / 2]);
    }
  }
  const mv = await q('SELECT id,title FROM movies ORDER BY id LIMIT 3');
  const cols = ['#2f5fa8', '#7a8fd1', '#c0653a'];
  const subs = ['Aventura épica nos cinemas', 'Romance para quem acredita', 'Diversão para toda a família'];
  for (let i = 0; i < 3; i++) await q('INSERT INTO banners(title,subtitle,movie_id,color) VALUES($1,$2,$3,$4)', [mv[i].title, subs[i], mv[i].id, cols[i]]);
}
let ready = null;
app.use('/api', async (_, res, n) => {
  if (!process.env.DATABASE_URL) return res.status(500).json({ error: 'Variável DATABASE_URL não configurada na Vercel (depois de adicionar, faça um novo deploy)' });
  try { await (ready || (ready = init())); n(); }
  catch (e) { ready = null; console.error(e); res.status(500).json({ error: 'Erro no banco: ' + e.message }); }
});

const auth = async (req, res, n) => {
  const id = verify((req.headers.authorization || '').replace('Bearer ', ''));
  const [u] = id ? await q('SELECT id,name,email,photo FROM users WHERE id=$1', [id]) : [];
  if (!u) return res.status(401).json({ error: 'Faça login para continuar' });
  req.user = u; n();
};
const admin = (req, res, n) => {
  if (process.env.ADMIN_EMAIL && req.user.email !== process.env.ADMIN_EMAIL.toLowerCase()) return res.status(403).json({ error: 'Sem permissão' });
  n();
};
const wrap = f => (req, res) => f(req, res).catch(e => { console.error(e); res.status(500).json({ error: 'Erro no servidor: ' + e.message }); });

app.post('/api/signup', wrap(async (req, res) => {
  const { name, email, password, photo } = req.body;
  if (!name || !email || !password || password.length < 4) return res.status(400).json({ error: 'Preencha nome, e-mail e uma senha de pelo menos 4 caracteres' });
  if ((await q('SELECT 1 FROM users WHERE email=$1', [email.toLowerCase()])).length) return res.status(400).json({ error: 'Este e-mail já tem conta' });
  const [u] = await q('INSERT INTO users(name,email,password,photo) VALUES($1,$2,$3,$4) RETURNING id,name,email,photo', [name, email.toLowerCase(), hash(password), photo || null]);
  res.json({ token: sign(u.id), user: u });
}));
app.post('/api/login', wrap(async (req, res) => {
  const [u] = await q('SELECT * FROM users WHERE email=$1', [(req.body.email || '').toLowerCase()]);
  if (!u || !check(req.body.password || '', u.password)) return res.status(400).json({ error: 'E-mail ou senha incorretos' });
  res.json({ token: sign(u.id), user: { id: u.id, name: u.name, email: u.email, photo: u.photo } });
}));
app.get('/api/me', auth, (req, res) => res.json(req.user));

// banners
app.get('/api/banners', wrap(async (_, res) => res.json(await q('SELECT b.*,m.slug FROM banners b LEFT JOIN movies m ON m.id=b.movie_id ORDER BY b.id'))));
app.post('/api/banners', auth, admin, wrap(async (req, res) => {
  const { title, subtitle, image, movie_id, color } = req.body;
  await q('INSERT INTO banners(title,subtitle,image,movie_id,color) VALUES($1,$2,$3,$4,$5)', [title, subtitle, image || null, movie_id || null, color || '#2f5fa8']);
  res.json({ ok: 1 });
}));
app.delete('/api/banners/:id', auth, admin, wrap(async (req, res) => { await q('DELETE FROM banners WHERE id=$1', [req.params.id]); res.json({ ok: 1 }); }));

// filmes
app.get('/api/movies', wrap(async (_, res) => res.json(await q('SELECT * FROM movies ORDER BY id DESC'))));
app.post('/api/movies', auth, admin, wrap(async (req, res) => {
  const { id, title, synopsis, classification, rating, year, genre, poster, banner } = req.body;
  if (!title) return res.status(400).json({ error: 'Informe o nome do filme' });
  if (id) await q(`UPDATE movies SET title=$2,synopsis=$3,classification=$4,rating=$5,year=$6,genre=$7,poster=COALESCE(NULLIF($8,''),poster),banner=COALESCE(NULLIF($9,''),banner) WHERE id=$1`, [id, title, synopsis, classification, rating || 0, year || null, genre, poster || '', banner || '']);
  else {
    let slug = slugify(title); if ((await q('SELECT 1 FROM movies WHERE slug=$1', [slug])).length) slug += '-' + Date.now().toString(36);
    await q('INSERT INTO movies(slug,title,synopsis,classification,rating,year,genre,poster,banner) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)', [slug, title, synopsis, classification, rating || 0, year || null, genre, poster || null, banner || null]);
  }
  res.json({ ok: 1 });
}));
app.delete('/api/movies/:id', auth, admin, wrap(async (req, res) => { await q('DELETE FROM movies WHERE id=$1', [req.params.id]); res.json({ ok: 1 }); }));

// desconto do site todo (padrão: 30% a partir de 28/11/2026 06:00 de Brasília; mude com DESCONTO_PCT, DESCONTO_INICIO, DESCONTO_FIM)
const descPct = () => { const n = Date.now(), i = new Date(process.env.DESCONTO_INICIO || '2026-11-28T06:00:00-03:00'), f = process.env.DESCONTO_FIM && new Date(process.env.DESCONTO_FIM); const d = Number(process.env.DESCONTO_PCT ?? 30); return d > 0 && n >= i && (!f || n < f) ? d : 0; };
const adj = s => { const d = descPct(); if (!d) return s; const k = 1 - d / 100, r = v => v == null ? v : Math.round(Number(v) * k * 100) / 100; return { ...s, orig_price: s.price, orig_half: s.half_price, price: r(s.price), half_price: r(s.half_price), desconto: d }; };

// sessões
app.get('/api/sessions', wrap(async (req, res) => res.json((req.query.movie_id
  ? await q('SELECT * FROM sessions WHERE movie_id=$1 ORDER BY date,time', [req.query.movie_id])
  : await q('SELECT s.*,m.title FROM sessions s JOIN movies m ON m.id=s.movie_id ORDER BY date,time')).map(adj))));
app.post('/api/sessions', auth, admin, wrap(async (req, res) => {
  const { movie_id, date, time, price, half_price } = req.body;
  if (!movie_id || !date || !time || !price) return res.status(400).json({ error: 'Preencha filme, data, horário e valor' });
  await q('INSERT INTO sessions(movie_id,date,time,price,half_price) VALUES($1,$2,$3,$4,$5)', [movie_id, date, time, price, half_price || price / 2]);
  res.json({ ok: 1 });
}));
app.delete('/api/sessions/:id', auth, admin, wrap(async (req, res) => { await q('DELETE FROM sessions WHERE id=$1', [req.params.id]); res.json({ ok: 1 }); }));

// compras
const SNK = `SELECT s.*,u.name AS user_name,u.email FROM snacks s JOIN users u ON u.id=s.user_id`;
const newCode = () => Array.from(crypto.randomBytes(6), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');
const SEL = `SELECT p.*,m.title,m.slug,s.date,s.time,u.name AS user_name,u.email FROM purchases p JOIN movies m ON m.id=p.movie_id JOIN sessions s ON s.id=p.session_id JOIN users u ON u.id=p.user_id`;
app.post('/api/purchases', auth, wrap(async (req, res) => {
  const { movie_id, session_id, method } = req.body, people = Math.max(1, Math.min(20, parseInt(req.body.people) || 1));
  const [s] = await q('SELECT * FROM sessions WHERE id=$1 AND movie_id=$2', [session_id, movie_id]);
  if (!s) return res.status(400).json({ error: 'Sessão inválida' });
  let code;
  for (let i = 0; i < 6 && !code; i++) {
    const c = newCode();
    try { await q('INSERT INTO purchases(code,user_id,movie_id,session_id,people,total,method) VALUES($1,$2,$3,$4,$5,$6,$7)', [c, req.user.id, movie_id, session_id, people, people * adj(s).price, method]); code = c; }
    catch (e) { if (e.code !== '23505') throw e; }
  }
  if (!code) return res.status(500).json({ error: 'Não foi possível gerar o código, tente de novo' });
  res.json((await q(SEL + ' WHERE p.code=$1', [code]))[0]);
}));
app.get('/api/purchases/mine', auth, wrap(async (req, res) => res.json(await q(SEL + ' WHERE p.user_id=$1 ORDER BY p.id DESC', [req.user.id]))));
app.get('/api/purchases', auth, admin, wrap(async (_, res) => res.json(await q(SEL + ' ORDER BY p.id DESC'))));

// bombonière /melt
const MELT = { agua: { nome: 'Água sem gás', op: { Gelada: 6, Mista: 5, Quente: 3 } }, pipoca: { nome: 'Pipoca', op: { Pequena: 10, Média: 15, Grande: 30, Refil: 40 } } };
const dk = () => { const d = descPct(); return { d, k: 1 - d / 100 }; };
app.get('/api/melt', wrap(async (_, res) => { const { d } = dk(); res.json({ produtos: MELT, desconto: d }); }));
app.post('/api/snacks', auth, wrap(async (req, res) => {
  const { k } = dk(), method = ['Débito', 'Crédito', 'PIX'].includes(req.body.method) ? req.body.method : null;
  const itens = (Array.isArray(req.body.itens) ? req.body.itens : []).slice(0, 30).map(i => {
    const p = MELT[i.produto], v = p && p.op[i.opcao], n = Math.max(1, Math.min(20, parseInt(i.qtd) || 1));
    return v ? { produto: i.produto, nome: p.nome, opcao: i.opcao, qtd: n, preco: Math.round(v * k * 100) / 100 } : null;
  });
  if (!method || !itens.length || itens.includes(null)) return res.status(400).json({ error: 'Pedido inválido' });
  const total = itens.reduce((a, i) => a + i.preco * i.qtd, 0);
  let code;
  for (let i = 0; i < 6 && !code; i++) {
    const c = 'B' + newCode().slice(0, 5);
    try { await q('INSERT INTO snacks(code,user_id,itens,total,method) VALUES($1,$2,$3::jsonb,$4,$5)', [c, req.user.id, JSON.stringify(itens), total, method]); code = c; }
    catch (e) { if (e.code !== '23505') throw e; }
  }
  if (!code) return res.status(500).json({ error: 'Não foi possível gerar o código' });
  res.json((await q(SNK + ' WHERE s.code=$1', [code]))[0]);
}));
app.get('/api/snacks/mine', auth, wrap(async (req, res) => res.json(await q(SNK + ' WHERE s.user_id=$1 ORDER BY s.id DESC', [req.user.id]))));
app.get('/api/snacks', auth, admin, wrap(async (_, res) => res.json(await q(SNK + ' ORDER BY s.id DESC'))));

// API pública para outros sistemas: GET /api/ingresso/K7M2QX  (header x-api-key: PARTNER_KEY, ou ?key=)
app.get('/api/ingresso/:code', (req, res, n) => {
  res.set('Access-Control-Allow-Origin', '*');
  const k = (process.env.PARTNER_KEY || '').trim(), got = String(req.headers['x-api-key'] || req.query.key || (req.headers.authorization || '').replace(/^Bearer\s+/i, '')).trim();
  if (!k) return res.status(503).json({ error: 'Defina PARTNER_KEY na Vercel para habilitar esta API' });
  const a = Buffer.from(String(got)), b = Buffer.from(k);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Chave de API inválida' });
  n();
}, wrap(async (req, res) => {
  const code = String(req.params.code).trim().toUpperCase().replace(/\s/g, '');
  const [p] = code[0] === 'B' && code.length === 6 ? (await q(SNK + ' WHERE s.code=$1', [code])).map(({ email, user_id, id, ...r }) => ({ tipo: 'bomboniere', ...r })) : await q(SEL + ' WHERE p.code=$1', [code]);
  if (!p) return res.status(404).json({ found: false, error: 'Ingresso não encontrado' });
  const { email, user_id, movie_id, session_id, ...pub } = p;
  res.json({ found: true, ...pub });
}));
app.options('/api/ingresso/:code', (_, res) => res.set({ 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'x-api-key, authorization' }).sendStatus(204));

module.exports = app;
