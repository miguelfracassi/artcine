const app = document.getElementById('app');
let me = null;
const pad = n => String(n).padStart(2, '0');
const R = v => 'R$ ' + Number(v).toFixed(2).replace('.', ',');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const grad = t => { let h = 0; for (const c of t || 'x') h = (h * 31 + c.charCodeAt(0)) % 360; return `linear-gradient(135deg,hsl(${h} 62% 38%),hsl(${(h + 55) % 360} 70% 18%))`; };
const bgi = (img, t) => img ? `background-image:url(${img})` : `background:${grad(t)}`;
const CLS = { L: '#2fa14f', 10: '#2f86d6', 12: '#e0b81f', 14: '#e88a1d', 16: '#d9402f', 18: '#222' };
const cls = c => `<b class="cls" style="background:${CLS[c] || '#555'}">${esc(c)}</b>`;
const logo = (h = 34, txt = true) => `<span style="display:inline-flex;align-items:center;gap:${h*.3}px;font-weight:700;font-size:${h * .72}px"><img class="lg" src="/logo-branco.png" alt="Art Cine" style="height:${h}px;width:auto">${txt ? 'Art Cine' : ''}</span>`;
const toast = m => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.append(d); setTimeout(() => d.remove(), 2800); };

async function api(p, o = {}) {
  const r = await fetch('/api' + p, { method: o.method || 'GET', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (localStorage.tk || '') }, body: o.body ? JSON.stringify(o.body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Erro');
  return j;
}
function fileData(file, max = 900) {
  return new Promise(res => {
    if (!file) return res('');
    const fr = new FileReader();
    fr.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .82)); }; im.src = fr.result; };
    fr.readAsDataURL(file);
  });
}
function when(s) {
  const [y, m, d] = s.date.split('-').map(Number), t = new Date();
  const n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5), hr = s.time.slice(0, 5);
  return { n, hr, big: n === 0 ? `Hoje, às ${hr}` : `Em ${n} ${n === 1 ? 'dia' : 'dias'} às ${hr}`, small: `${pad(d)}/${pad(m)}/${y} às ${hr}`, full: `${pad(d)}/${pad(m)}/${y} às ${hr}` };
}
const upcoming = ss => ss.filter(s => { const w = when(s); const t = new Date(); return w.n > 0 || (w.n === 0 && w.hr >= pad(t.getHours()) + ':' + pad(t.getMinutes())); });
const go = p => { location.href = p; };
function shell(inner, on) {
  app.innerHTML = `<div class="bgfix"><i style="width:420px;height:420px;background:#8fb4d9;left:-80px;top:-60px"></i><i style="width:380px;height:380px;background:#e8b04a;right:-60px;bottom:10%;animation-delay:-5s"></i><i style="width:340px;height:340px;background:#7f8fe0;left:40%;bottom:-120px;animation-delay:-9s"></i></div>
  <div class="wrap"><div class="frame glass up"><div class="top noprint"><a data-l href="/inicio">${logo(36)}</a>
  <div class="pill"><a data-l href="/inicio" class="${on === 'i' ? 'on' : ''}">Em cartaz</a><a data-l href="/minhascompras" class="${on === 'c' ? 'on' : ''}">Minhas compras</a><a data-l href="/filmesartcine" class="${on === 'a' ? 'on' : ''}">Painel</a></div>
  <div class="user" id="usr"><div class="av" style="${me.photo ? `background-image:url(${me.photo})` : ''}">${me.photo ? '' : esc(me.name[0]).toUpperCase()}</div><div><span>${esc(me.name)}</span><br><small style="opacity:.7">Sair</small></div></div></div>
  <div id="in">${inner}</div></div></div>`;
  document.getElementById('usr').onclick = () => { localStorage.removeItem('tk'); me = null; go('/'); };
}

function ticket(p) {
  return `<div class="tk"><div style="opacity:.8;font-size:13px">${logo(24)}</div><h2 style="margin:8px 0">${esc(p.title)}</h2>
  <div class="sum" style="margin:0"><span>Sessão:</span><span>${when(p).full}</span><span>Ingressos:</span><span>${p.people}</span><span>Total pago:</span><span>${R(p.total)} (${esc(p.method)})</span><span>Titular:</span><span>${esc(p.user_name)}</span></div>
  <div class="code">${p.code}</div></div>`;
}
const adminNav = on => `<div class="tags noprint" style="margin-bottom:18px">${[['/filmesartcine', 'Filmes'], ['/bannerspromocionais', 'Banners'], ['/venderartcine', 'Sessões e preços'], ['/comprasdefilmes', 'Compras']].map(([h, n]) => `<a data-l href="${h}" class="chip ${on === h ? 'on' : ''}" style="min-width:0;padding:9px 18px">${n}</a>`).join('')}</div>`;
async function getMovie(slug) {
  const m = (await api('/movies')).find(x => x.slug === slug);
  if (!m) { shell('<p>Filme não encontrado.</p>', 'i'); return {}; }
  return { m, ss: upcoming(await api('/sessions?movie_id=' + m.id)) };
}

async function boot(fn) {
  try { if (!localStorage.tk) throw 0; me = await api('/me'); }
  catch { localStorage.removeItem('tk'); return location.replace('/'); }
  fn();
}
const seg = i => decodeURIComponent(location.pathname.split('/')[i] || '');
