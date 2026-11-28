async function checkout(slug) {
  shell('<p>Carregando…</p>', 'i');
  const { m, ss } = await getMovie(slug); if (!m) return;
  let people = 1, sid = +new URLSearchParams(location.search).get('s') || ss[0]?.id;
  if (!ss.find(x => x.id === sid)) sid = ss[0]?.id;
  const draw = () => {
    const s = ss.find(x => x.id === sid);
    document.getElementById('in').innerHTML = `${steps(1)}<div class="co">
    <div class="up"><div class="box g" style="margin-top:0"><small class="eyebrow">Seu ingresso</small><h2 class="ttl">${esc(m.title)}</h2>
    <h3 class="lbl">Quantas pessoas irão assistir?</h3>
    <div class="cnt"><button id="mn">${ic('minus', 22)}</button><span>${people}</span><button id="pl">${ic('plus', 22)}</button></div>
    <div class="note">${ic('ticket', 18)}<div><b>Meia para estudantes e funcionários públicos</b><br>Válida apenas na bilheteria física.</div></div>
    <h3 class="lbl">Escolha o dia e o horário</h3>
    <div class="ses">${ss.map(x => `<div class="so ${x.id === sid ? 'on' : ''}" data-s="${x.id}"><small>${when(x).big}</small><strong>${pr(x)}</strong><small>${when(x).small}${x.half_price ? ` · meia ${R(x.half_price)}${x.desconto ? ` · ${x.desconto}% OFF` : ''}` : ''}</small></div>`).join('') || 'Sem sessões disponíveis.'}</div></div></div>
    ${s ? `<aside class="box g side up" style="animation-delay:.1s"><small class="eyebrow">Resumo</small>
    <div class="sum"><span>Filme</span><span>${esc(m.title)}</span><span>Pessoas</span><span>${people}</span><span>Sessão</span><span>${when(s).full}</span></div>
    <div class="line"></div><div class="totr"><span>Total</span><b>${R(people * s.price)}</b></div>
    <button class="btn" id="go">Continuar ${ic('play', 14)}</button></aside>` : ''}</div>`;
    mn.onclick = () => { people = Math.max(1, people - 1); draw(); }; pl.onclick = () => { people = Math.min(20, people + 1); draw(); };
    document.querySelectorAll('.so').forEach(e => e.onclick = () => { sid = +e.dataset.s; draw(); });
    if (s) document.getElementById('go').onclick = () => { sessionStorage.ck = JSON.stringify({ slug, people, sid }); go(`/filmes/comprar/${slug}/checkout/pague`); };
  };
  draw();
}
