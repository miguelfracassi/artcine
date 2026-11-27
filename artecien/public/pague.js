async function pague(slug) {
  shell('<p>Carregando…</p>', 'i');
  const ck = JSON.parse(sessionStorage.ck || 'null'); if (!ck || ck.slug !== slug) return go(`/filmes/comprar/${slug}/checkout`);
  const { m, ss } = await getMovie(slug), s = ss.find(x => x.id === ck.sid); if (!s) return go(`/filmes/${slug}`);
  document.getElementById('in').innerHTML = `${steps(2)}<div class="box g up" style="margin-top:0"><small class="eyebrow">Pagamento</small><h2 class="ttl">Forma de pagamento</h2><p style="opacity:.8;margin-top:6px">${ck.people}× ${esc(m.title)} · ${when(s).full}</p><div class="totr" style="margin-top:14px"><span>Total</span><b>${R(ck.people * s.price)}</b></div>
  <div class="pay">${[['card', 'Débito'], ['gem', 'Crédito'], ['zap', 'PIX']].map(([i, n]) => `<div class="pm" data-m="${n}"><em>${ic(i, 38)}</em>${n}</div>`).join('')}</div></div>`;
  document.querySelectorAll('.pm').forEach(b => b.onclick = async () => {
    b.innerHTML = `<em>${ic('loader', 38)}</em>Processando…`;
    await new Promise(r => setTimeout(r, 1300));
    try {
      const p = await api('/purchases', { method: 'POST', body: { movie_id: m.id, session_id: s.id, people: ck.people, method: b.dataset.m } });
      sessionStorage.removeItem('ck');
      document.getElementById('in').innerHTML = `${steps(3)}<div class="box g" style="margin-top:0;text-align:center"><div class="ok">${ic('check', 44)}</div><h2>Ingressos Comprados!</h2>
      <p style="opacity:.85;margin-top:8px">O código do seu ingresso e compra para retirar os ingressos em nossa bilheteria é:</p>${ticket(p)}
      <p style="opacity:.85;margin:10px 0 16px">Você pode salvar em PDF clicando abaixo ou acesse <a data-l href="/minhascompras" >/minhascompras</a>.</p>
      <div class="noprint" style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn sm" onclick="print()">${ic('download', 16)} Salvar em PDF</button><a data-l href="/minhascompras" class="btn sm ghost">Minhas compras</a></div></div>`;
    } catch (x) { toast(x.message); }
  });
}
