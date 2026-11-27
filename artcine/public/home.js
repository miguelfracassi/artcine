async function home() {
  shell('<p>Carregando…</p>', 'i');
  const [bn, mv] = await Promise.all([api('/banners'), api('/movies')]);
  const G = ['Em alta', 'Ação', 'Romance', 'Animação', 'Terror', 'Especial']; let sel = 'Em alta';
  const icons = ['🔥', '⚔️', '💛', '🎬', '👻', '⭐'];
  const draw = () => {
    const list = sel === 'Em alta' ? mv : mv.filter(m => m.genre === sel);
    document.getElementById('in').innerHTML = `<div class="banners" id="bs">${bn.map(b => `<a ${b.slug ? `data-l href="/filmes/${b.slug}"` : ''} class="bn" style="${b.image ? `background-image:url(${b.image});background-size:cover;background-position:center` : `background:linear-gradient(135deg,${b.color},#10182a)`}"><h2>${esc(b.title)}<br><small style="font-size:16px;font-weight:300;opacity:.9">${esc(b.subtitle || '')}</small></h2><div class="play"><b>▶</b> Ver filme</div></a>`).join('') || '<p style="opacity:.7">Cadastre banners em /bannerspromocionais</p>'}</div>
    <div class="chips">${G.map((g, i) => `<div class="chip ${g === sel ? 'on' : ''}" data-g="${g}">${icons[i]} ${g}</div>`).join('')}</div>
    <div class="sec"><h3>${sel === 'Em alta' ? 'Em alta no Art Cine' : 'Em alta em ' + sel}</h3></div>
    <div class="grid">${list.map((m, i) => `<a data-l href="/filmes/${m.slug}" class="mv" style="animation-delay:${i * 70}ms"><div class="pst" style="${bgi(m.poster, m.title)}">${m.poster ? '' : esc(m.title)}</div><p>${esc(m.title)}</p><small>★ ${Number(m.rating).toFixed(1)} &nbsp;|&nbsp; ${m.year || ''}</small></a>`).join('') || '<p style="opacity:.7">Nenhum filme aqui ainda.</p>'}</div>`;
    document.querySelectorAll('.chip').forEach(c => c.onclick = () => { sel = c.dataset.g; draw(); });
  };
  draw();
  clearInterval(window.bt);
  window.bt = setInterval(() => { const b = document.getElementById('bs'); if (!b) return clearInterval(window.bt); b.scrollLeft + b.clientWidth >= b.scrollWidth - 5 ? b.scrollTo({ left: 0, behavior: 'smooth' }) : b.scrollBy({ left: b.clientWidth / 2, behavior: 'smooth' }); }, 4500);
}

