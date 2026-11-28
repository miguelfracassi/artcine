async function filmes() {
  shell('<p>…</p>', 'a');
  const mv = await api('/movies'); let ed = null;
  const draw = () => {
    document.getElementById('in').innerHTML = adminNav('/filmesartcine') + `<div class="adm"><form class="box" id="fm" style="margin:0"><h3>${ed ? 'Editar filme' : 'Novo filme'}</h3><br>
    <label class="f">Nome<input id="t" required value="${esc(ed?.title)}"></label><label class="f">Sinopse<textarea id="s" rows="3">${esc(ed?.synopsis)}</textarea></label>
    <label class="f">Classificação<select id="c">${['L', '10', '12', '14', '16', '18'].map(c => `<option ${ed?.classification === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label class="f">Avaliação (0 a 10)<input id="r" type="number" step=".1" min="0" max="10" value="${ed?.rating ?? 8}"></label><label class="f">Ano<input id="y" type="number" value="${ed?.year ?? new Date().getFullYear()}"></label>
    <label class="f">Gênero<select id="g">${['Ação', 'Romance', 'Animação', 'Terror', 'Especial'].map(c => `<option ${ed?.genre === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label class="f">Foto (cartaz)<input id="p" type="file" accept="image/*"></label><label class="f">Banner (horizontal)<input id="b" type="file" accept="image/*"></label>
    <button class="btn">${ed ? 'Salvar alterações' : 'Adicionar filme'}</button></form>
    <div>${mv.map(m => `<div class="row"><div class="th" style="${bgi(m.poster, m.title)}"></div><div><b>${esc(m.title)}</b><br><small>${esc(m.genre)} · ${m.classification}</small></div><button class="btn sm ghost" data-e="${m.id}">Editar</button><button class="btn sm red" data-d="${m.id}">Excluir</button></div>`).join('')}</div></div>`;
    fm.onsubmit = async e => { e.preventDefault(); try { await api('/movies', { method: 'POST', body: { id: ed?.id, title: t.value, synopsis: s.value, classification: c.value, rating: r.value, year: y.value, genre: g.value, poster: await fileData(p.files[0], 700), banner: await fileData(b.files[0], 1400) } }); toast('Filme salvo!'); filmes(); } catch (x) { toast(x.message); } };
    document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { ed = mv.find(m => m.id == b.dataset.e); draw(); window.scrollTo(0, 0); });
    document.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (confirm('Excluir este filme?')) { await api('/movies/' + b.dataset.d, { method: 'DELETE' }); filmes(); } });
  };
  draw();
}
async function banners() {
  shell('<p>…</p>', 'a');
  const [bn, mv] = await Promise.all([api('/banners'), api('/movies')]);
  document.getElementById('in').innerHTML = adminNav('/bannerspromocionais') + `<div class="adm"><form class="box" id="fm" style="margin:0"><h3>Novo banner</h3><br>
  <label class="f">Título<input id="t" required></label><label class="f">Subtítulo<input id="s"></label>
  <label class="f">Filme ao clicar<select id="m"><option value="">Nenhum</option>${mv.map(m => `<option value="${m.id}">${esc(m.title)}</option>`).join('')}</select></label>
  <label class="f">Cor (sem imagem)<input id="c" type="color" value="#2f5fa8"></label><label class="f">Imagem do banner<input id="i" type="file" accept="image/*"></label><button class="btn">Adicionar banner</button></form>
  <div>${bn.map(b => `<div class="row"><div class="th" style="${b.image ? `background-image:url(${b.image})` : `background:${b.color}`}"></div><div><b>${esc(b.title)}</b><br><small>${esc(b.subtitle || '')}</small></div><button class="btn sm red" data-d="${b.id}">Excluir</button></div>`).join('')}</div></div>`;
  fm.onsubmit = async e => { e.preventDefault(); await api('/banners', { method: 'POST', body: { title: t.value, subtitle: s.value, movie_id: m.value, color: c.value, image: await fileData(i.files[0], 1400) } }); toast('Banner adicionado!'); banners(); };
  document.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { await api('/banners/' + b.dataset.d, { method: 'DELETE' }); banners(); });
}
async function vender() {
  shell('<p>…</p>', 'a');
  const [mv, ss] = await Promise.all([api('/movies'), api('/sessions')]);
  const today = new Date(); const td = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  document.getElementById('in').innerHTML = adminNav('/venderartcine') + `<div class="adm"><form class="box" id="fm" style="margin:0"><h3>Nova sessão</h3><br>
  <label class="f">Filme<select id="m">${mv.map(m => `<option value="${m.id}">${esc(m.title)}</option>`).join('')}</select></label>
  <label class="f">Dia<input id="d" type="date" value="${td}" required></label><label class="f">Horário<input id="h" type="time" value="19:30" required></label>
  <label class="f">Valor do ingresso (R$)<input id="p" type="number" step=".01" required></label><label class="f">Valor da meia (R$)<input id="hp" type="number" step=".01" placeholder="vazio = metade"></label><button class="btn">Adicionar sessão</button></form>
  <div>${ss.map(s => `<div class="row"><div><b>${esc(s.title)}</b><br><small>${when(s).small} · ${R(s.price)} · meia ${R(s.half_price)}</small></div><button class="btn sm red" data-d="${s.id}">Excluir</button></div>`).join('')}</div></div>`;
  fm.onsubmit = async e => { e.preventDefault(); try { await api('/sessions', { method: 'POST', body: { movie_id: m.value, date: d.value, time: h.value, price: p.value, half_price: hp.value || null } }); toast('Sessão criada!'); vender(); } catch (x) { toast(x.message); } };
  document.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { await api('/sessions/' + b.dataset.d, { method: 'DELETE' }); vender(); });
}
async function compras() {
  shell('<p>…</p>', 'a');
  const ps = await api('/purchases').catch(x => { toast(x.message); return []; }), sn = await api('/snacks').catch(() => []);
  document.getElementById('in').innerHTML = adminNav('/comprasdefilmes') + `<div class="box" style="margin:0;overflow-x:auto"><table><tr><th>Código</th><th>Cliente</th><th>Filme</th><th>Sessão</th><th>Qtd</th><th>Total</th><th>Pagamento</th></tr>${ps.map(p => `<tr><td><b>${p.code}</b></td><td>${esc(p.user_name)}<br><small>${esc(p.email)}</small></td><td>${esc(p.title)}</td><td>${when(p).full}</td><td>${p.people}</td><td>${R(p.total)}</td><td>${esc(p.method)}</td></tr>`).join('') || '<tr><td colspan="7">Nenhuma compra ainda.</td></tr>'}</table></div>` + (sn.length ? `<div class="box" style="margin-top:18px;overflow-x:auto"><h3 style="margin-bottom:10px">Bombonière (Melt)</h3><table><tr><th>Código</th><th>Cliente</th><th>Itens</th><th>Total</th><th>Pagamento</th></tr>${sn.map(p => `<tr><td><b>${p.code}</b></td><td>${esc(p.user_name)}</td><td>${p.itens.map(i => i.qtd + '× ' + esc(i.nome) + ' ' + esc(i.opcao)).join('<br>')}</td><td>${R(p.total)}</td><td>${esc(p.method)}</td></tr>`).join('')}</table></div>` : '');;
}

