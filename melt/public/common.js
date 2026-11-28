const app = document.getElementById('app');
let me = null;
const pad = n => String(n).padStart(2, '0');
const R = v => 'R$ ' + Number(v).toFixed(2).replace('.', ',');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const grad = t => { let h = 0; for (const c of t || 'x') h = (h * 31 + c.charCodeAt(0)) % 360; return `linear-gradient(135deg,hsl(${h} 62% 38%),hsl(${(h + 55) % 360} 70% 18%))`; };
const bgi = (img, t, g) => `background-image:url(${img || gen(t, g)})`;
const bgw = (img, t, g) => `background-image:url(${img || gen(t, g, true)})`;
const cls = c => `<b class="cls">${esc(c)}</b>`;
const logo = (h = 34, txt = true) => `<span class="lg" style="font-size:${h * .8}px">Art<em>+</em></span>`;
const pr = s => s.orig_price ? `<s style="opacity:.5;font-weight:400;font-size:.6em">${R(s.orig_price)}</s> ${R(s.price)}` : R(s.price);
const bg = () => `<div class="wall"><i></i><b class="orb o1"></b><b class="orb o2"></b></div>`;
const steps = n => `<div class="steps">${['Ingresso', 'Pagamento', 'Confirmação'].map((t, i) => `<div class="${i < n ? 'on' : ''}${i === n - 1 ? ' now' : ''}"><b>${i < n - 1 ? ic('check', 13) : i + 1}</b>${t}</div>`).join('<hr>')}</div>`;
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
const IC = {
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  sword: '<path d="m11 19-6-6"/><path d="m5 21-2-2"/><path d="m8 16-4 4"/><path d="M9.5 17.5 21 6V3h-3L6.5 14.5"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  clap: '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  ghost: '<path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  gem: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  cup: '<path d="M6 9h12l-1.5 12h-9z"/><path d="M7.5 9a2.5 2.5 0 0 1 3-3.5 2.5 2.5 0 0 1 3.5 0 2.5 2.5 0 0 1 2.5 3.5"/>',
  minus: '<path d="M5 12h14"/>'
};
const ic = (n, s, f) => `<svg class="ic${f ? ' f' : ''}${n === 'loader' ? ' spin' : ''}" viewBox="0 0 24 24"${s ? ` style="width:${s}px;height:${s}px"` : ''}>${IC[n] || ''}</svg>`;
const stars = r => [1, 2, 3, 4, 5].map(i => ic('star', 16, r / 2 >= i - .5)).join('');
function gen(t, g, wide) {
  let h = 0; for (const ch of t || 'x') h = (h * 31 + ch.charCodeAt(0)) % 360;
  const base = { 'Ação': 8, Romance: 335, 'Animação': 185, Terror: 265, Especial: 215 }[g], hu = base == null ? h : base + h % 40;
  const W = wide ? 1280 : 600, H = wide ? 520 : 840, cx = W * .62, cy = H * .3, r = Math.min(W, H) * .2;
  const c1 = `hsl(${hu} 72% 44%)`, c2 = `hsl(${(hu + 45) % 360} 78% 14%)`, ac = `hsl(${(hu + 25) % 360} 95% 72%)`;
  const m1 = `<path d="M0 ${H} V${H * .74} L${W * .18} ${H * .6} L${W * .36} ${H * .72} L${W * .6} ${H * .54} L${W * .82} ${H * .7} L${W} ${H * .62} V${H}Z" fill="#000" opacity=".35"/><path d="M0 ${H} V${H * .84} L${W * .25} ${H * .72} L${W * .5} ${H * .85} L${W * .78} ${H * .74} L${W} ${H * .83} V${H}Z" fill="#000" opacity=".5"/>`;
  let sc;
  if (g === 'Romance') sc = `<circle cx="${W * .42}" cy="${H * .34}" r="${r}" fill="${ac}" opacity=".85"/><circle cx="${W * .58}" cy="${H * .34}" r="${r}" fill="#fff" opacity=".3"/>` + [0, 1, 2, 3, 4].map(i => `<rect x="${W * .2 + i * W * .03}" y="${H * .62 + i * H * .03}" width="${W * .6 - i * W * .06}" height="${H * .012}" rx="4" fill="#fff" opacity=".18"/>`).join('') + m1;
  else if (g === 'Animação') sc = [[.2, .2, .9], [.7, .16, 1.1], [.5, .42, .8]].map(([x, y, k]) => `<g fill="#fff" opacity=".9"><circle cx="${W * x}" cy="${H * y}" r="${r * .3 * k}"/><circle cx="${W * x + r * .35 * k}" cy="${H * y + r * .06}" r="${r * .26 * k}"/><circle cx="${W * x - r * .35 * k}" cy="${H * y + r * .08}" r="${r * .22 * k}"/></g>`).join('') + `<circle cx="${cx}" cy="${H * .5}" r="${r * .7}" fill="${ac}"/>` + m1;
  else if (g === 'Terror') sc = `<circle cx="${cx}" cy="${cy}" r="${r * 1.15}" fill="#e6ecf5" opacity=".92"/>` + m1 + `<g fill="#05060a"><rect x="${W * .3}" y="${H * .6}" width="${W * .24}" height="${H * .13}"/><polygon points="${W * .28},${H * .6} ${W * .42},${H * .5} ${W * .56},${H * .6}"/><rect x="${W * .36}" y="${H * .63}" width="${W * .04}" height="${H * .05}" fill="#cfe0ff"/></g>`;
  else if (g === 'Especial') sc = Array.from({ length: 14 }, (_, i) => `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(i * Math.PI / 7) * W}" y2="${cy + Math.sin(i * Math.PI / 7) * W}" stroke="#fff" stroke-opacity=".1" stroke-width="${W * .03}"/>`).join('') + [1, 1.7, 2.4].map(k => `<circle cx="${cx}" cy="${cy}" r="${r * k * .6}" fill="none" stroke="${ac}" stroke-opacity="${.9 - k * .25}" stroke-width="3"/>`).join('') + `<circle cx="${cx}" cy="${cy}" r="${r * .5}" fill="${ac}"/>` + m1;
  else sc = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${ac}" opacity=".9"/>` + [0, 1, 2].map(i => `<polygon points="${W * (.15 + i * .3)},0 ${W * (.24 + i * .3)},0 ${W * (.04 + i * .3)},${H} ${W * (-.05 + i * .3)},${H}" fill="#fff" opacity=".07"/>`).join('') + m1;
  let tx = '';
  if (!wide) {
    const lines = []; let cur = '';
    for (const w of String(t).split(' ')) { if (cur && (cur + ' ' + w).length > 10) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } lines.push(cur);
    const fs = lines.length > 3 ? 54 : 66;
    tx = `<rect y="${H * .45}" width="${W}" height="${H * .55}" fill="url(#f)"/><text x="44" y="72" fill="#fff" fill-opacity=".8" font-size="22" letter-spacing="7" font-family="Outfit,Arial,sans-serif" font-weight="600">ART+</text>` + lines.map((l, i) => `<text x="44" y="${H - 64 - (lines.length - 1 - i) * (fs + 6)}" fill="#fff" font-size="${fs}" font-weight="800" font-family="Outfit,Arial,sans-serif">${esc(l)}</text>`).join('');
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="a" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#a)"/>${sc}${tx}</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
}
const card = (m, i = 0) => `<a href="/filmes/${m.slug}" class="mv" style="animation-delay:${i * 60}ms"><div class="pst" style="${bgi(m.poster, m.title, m.genre)}"><span class="rt">${ic('star', 12, 1)} ${Number(m.rating).toFixed(1)}</span>${cls(m.classification)}<div class="ov"><span class="btn sm">${ic('ticket', 16)} Comprar</span></div></div><p>${esc(m.title)}</p><small>${esc(m.genre || '')} · ${m.year || ''}</small></a>`;
const logout = () => { localStorage.removeItem('tk'); me = null; go('/'); };
function shell(inner, on) {
  const nav = [['i', '/inicio', 'Início', 'home'], ['m', '/melt', 'Melt', 'cup'], ['c', '/minhascompras', 'Compras', 'ticket'], ['a', '/filmesartcine', 'Painel', 'clap']];
  app.innerHTML = `${bg()}
  <div class="wrap"><div class="frame glass up"><div class="top noprint"><a href="/inicio">${logo(36)}</a>
  <div class="pill">${nav.map(([k, h, n, i]) => `<a href="${h}" class="${on === k ? 'on' : ''}">${ic(i, 16)} ${n}</a>`).join('')}</div>
  <div class="user" id="usr"><div class="av" style="${me.photo ? `background-image:url(${me.photo})` : ''}">${me.photo ? '' : esc(me.name[0]).toUpperCase()}</div><div><span>${esc(me.name)}</span><br><small style="opacity:.7">${ic('logout', 12)} Sair</small></div></div></div>
  <div id="in">${inner}</div></div></div>
  <nav class="tabbar glass noprint">${nav.map(([k, h, n, i]) => `<a href="${h}" class="${on === k ? 'on' : ''}">${ic(i)}${n}</a>`).join('')}<a id="out">${ic('logout')}Sair</a></nav>`;
  document.getElementById('usr').onclick = logout; document.getElementById('out').onclick = logout;
}
function ticket(p) {
  return `<div class="tk"><div style="opacity:.8;font-size:13px">${logo(24)}</div><h2 style="margin:8px 0">${esc(p.title)}</h2>
  <div class="sum" style="margin:0"><span>Sessão:</span><span>${when(p).full}</span><span>Ingressos:</span><span>${p.people}</span><span>Total pago:</span><span>${R(p.total)} (${esc(p.method)})</span><span>Titular:</span><span>${esc(p.user_name)}</span></div>
  <div class="code">${p.code}</div></div>`;
}
const snackTk = p => `<div class="tk"><div style="opacity:.8;font-size:13px">${logo(24)} · Melt</div><h2 style="margin:8px 0">Bombonière</h2>
  <div class="sum" style="margin:0">${(p.itens || []).map(i => `<span>${i.qtd}× ${esc(i.nome)}</span><span>${esc(i.opcao)} · ${R(i.preco * i.qtd)}</span>`).join('')}<span>Total pago:</span><span>${R(p.total)} (${esc(p.method)})</span><span>Titular:</span><span>${esc(p.user_name)}</span></div>
  <div class="code">${p.code}</div></div>`;
const adminNav = on => `<div class="tags noprint" style="margin-bottom:18px">${[['/filmesartcine', 'Filmes'], ['/bannerspromocionais', 'Banners'], ['/venderartcine', 'Sessões e preços'], ['/comprasdefilmes', 'Compras']].map(([h, n]) => `<a data-l href="${h}" class="chip ${on === h ? 'on' : ''}" style="min-width:0;padding:9px 18px">${n}</a>`).join('')}</div>`;
async function getMovie(slug) {
  const all = await api('/movies'), m = all.find(x => x.slug === slug);
  if (!m) { shell('<p>Filme não encontrado.</p>', 'i'); return {}; }
  return { m, all, ss: upcoming(await api('/sessions?movie_id=' + m.id)) };
}

async function boot(fn) {
  try { if (!localStorage.tk) throw 0; me = await api('/me'); }
  catch { localStorage.removeItem('tk'); return location.replace('/'); }
  fn();
}
const seg = i => decodeURIComponent(location.pathname.split('/')[i] || '');

document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="/"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return; e.preventDefault(); document.body.classList.add('leave'); setTimeout(() => { location.href = a.getAttribute('href'); }, 220); });
addEventListener('pageshow', () => document.body.classList.remove('leave'));
