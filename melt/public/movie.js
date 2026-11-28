async function movie(slug) {
  shell('<p>Carregando…</p>', 'i');
  const { m, ss, all } = await getMovie(slug); if (!m) return;
  const s = ss[0], w = s && when(s), sim = all.filter(x => x.id !== m.id && x.genre === m.genre).slice(0, 6);
  document.getElementById('in').innerHTML = `<div class="hero" style="${bgw(m.banner, m.title, m.genre)}"><div class="pst" style="${bgi(m.poster, m.title, m.genre)}"></div>
  <div><h1 style="font-size:40px;font-weight:600">${esc(m.title)}</h1><div class="tags">${cls(m.classification)}<span>${stars(m.rating)} &nbsp;${Number(m.rating).toFixed(1)}</span><span>${esc(m.genre || '')}</span><span>${m.year || ''}</span></div>
  <p style="max-width:640px;opacity:.92;line-height:1.5">${esc(m.synopsis)}</p></div></div>
  <div class="box up">${s ? `<div class="big">${w.big} <small>por</small> ${pr(s)}${s.desconto ? ` <small>· ${s.desconto}% OFF</small>` : ''}</div><div style="opacity:.8;margin-top:4px">${w.small}</div>
  <div class="meia"><b>Estudantes e Funcionários pagam MEIA do INGRESSO</b><div style="font-size:24px;margin-top:4px">${R(s.half_price)}</div></div><br>
  <a href="/filmes/comprar/${m.slug}/checkout" class="btn">${ic('ticket', 20)} Comprar meu Ingresso</a>` : '<p>Nenhuma sessão disponível no momento. Volte em breve!</p>'}</div>
  ${ss.length > 1 ? `<div class="box"><h3 style="font-weight:500">Outros horários</h3><div class="ses">${ss.slice(1).map(x => `<a class="so" href="/filmes/comprar/${m.slug}/checkout?s=${x.id}"><b>${when(x).big}</b><br><small>${when(x).small} · ${R(x.price)}</small></a>`).join('')}</div></div>` : ''}
  ${sim.length ? `<div class="sec" style="margin-top:30px"><h3>Você também pode gostar</h3></div><div class="grid">${sim.map(card).join('')}</div>` : ''}`;
}
