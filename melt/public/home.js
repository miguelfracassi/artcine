async function home() {
  shell('<p>Carregando…</p>', 'i');
  const [bn, mv, ss] = await Promise.all([api('/banners'), api('/movies'), api('/sessions')]);
  const G = [['Em alta', 'flame'], ['Ação', 'sword'], ['Romance', 'heart'], ['Animação', 'clap'], ['Terror', 'ghost'], ['Especial', 'sparkles']];
  let sel = 'Em alta', q = '';
  const byM = {}; upcoming(ss).filter(s => when(s).n === 0).forEach(s => (byM[s.movie_id] ||= []).push(s));
  const today = Object.keys(byM).map(id => { const m = mv.find(x => x.id == id); return m ? `<div class="tcard"><a href="/filmes/${m.slug}" class="tp" style="${bgi(m.poster, m.title, m.genre)}"></a><div><b>${esc(m.title)}</b><small>${esc(m.genre || '')} · ${m.year || ''}</small><div class="times">${byM[id].map(s => `<a href="/filmes/comprar/${m.slug}/checkout?s=${s.id}" class="tm">${s.time.slice(0, 5)}<small>${R(s.price)}</small></a>`).join('')}</div></div></div>` : ''; }).join('');
  const top = [...mv].sort((a, b) => b.rating - a.rating).slice(0, 6).map((m, i) => `<a href="/filmes/${m.slug}" class="rk"><span class="num">${i + 1}</span><div class="pst" style="${bgi(m.poster, m.title, m.genre)}"></div></a>`).join('');
  document.getElementById('in').innerHTML = `
  <div class="hi"><div><small class="eyebrow">Art+ Cinema</small><h2>Olá, ${esc(me.name.split(' ')[0])}.</h2><p>O que vamos assistir hoje?${ss.some(x => x.desconto) ? ` <span class="tags" style="display:inline-flex;margin:0 0 0 8px"><span>${ss.find(x => x.desconto).desconto}% OFF em todos os ingressos</span></span>` : ''}</p></div><div class="search">${ic('search')}<input id="q" placeholder="Buscar filmes…" autocomplete="off"></div></div>
  <div class="banners up" id="bs" style="--d:120">${bn.map(b => `<a ${b.slug ? `href="/filmes/${b.slug}"` : ''} class="bn" style="${b.image ? `background-image:url(${b.image});background-size:cover;background-position:center` : `background:linear-gradient(135deg,${b.color},#10182a)`}"><h2>${esc(b.title)}<br><small style="font-size:16px;font-weight:300;opacity:.9">${esc(b.subtitle || '')}</small></h2><div class="play"><span class="pl">${ic('play', 12, 1)}</span> Ver filme</div></a>`).join('') || '<p style="opacity:.7">Cadastre banners em /bannerspromocionais</p>'}</div>
  <div class="chips up" style="--d:220">${G.map(([g, i]) => `<div class="chip ${g === sel ? 'on' : ''}" data-g="${g}">${ic(i, 18)} ${g}</div>`).join('')}</div>
  <div id="sec"></div>
  ${today ? `<div class="sec" style="margin-top:34px"><h3>Sessões de hoje</h3></div><div class="row2">${today}</div>` : ''}
  <div class="sec" style="margin-top:34px"><h3>Top avaliados</h3></div><div class="row2">${top}</div>`;
  const sec = () => {
    const list = mv.filter(m => (sel === 'Em alta' || m.genre === sel) && m.title.toLowerCase().includes(q));
    document.getElementById('sec').innerHTML = `<div class="sec"><h3>${sel === 'Em alta' ? 'Em alta no Art+' : 'Em alta em ' + sel}</h3></div><div class="grid">${list.map(card).join('') || '<p style="opacity:.7">Nenhum filme encontrado.</p>'}</div>`;
  };
  sec();
  document.getElementById('q').oninput = e => { q = e.target.value.toLowerCase().trim(); sec(); };
  document.querySelectorAll('.chip').forEach(c => c.onclick = () => { sel = c.dataset.g; document.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); sec(); });
  clearInterval(window.bt);
  window.bt = setInterval(() => { const b = document.getElementById('bs'); if (!b) return clearInterval(window.bt); b.scrollLeft + b.clientWidth >= b.scrollWidth - 5 ? b.scrollTo({ left: 0, behavior: 'smooth' }) : b.scrollBy({ left: b.clientWidth / 2, behavior: 'smooth' }); }, 4500);
}
