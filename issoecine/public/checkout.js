async function checkout(slug) {
  shell('<p>Carregando…</p>', 'i');
  const { m, ss } = await getMovie(slug); if (!m) return;
  let people = 1, sid = +new URLSearchParams(location.search).get('s') || ss[0]?.id;
  if (!ss.find(x => x.id === sid)) sid = ss[0]?.id;
  const draw = () => {
    const s = ss.find(x => x.id === sid);
    document.getElementById('in').innerHTML = `<div class="box up" style="margin-top:0"><h2 style="margin-bottom:6px">${esc(m.title)}</h2>
    <h3 style="font-weight:500">Quantas pessoas irão assistir a esse filme?</h3>
    <div class="cnt"><button id="mn">${ic('minus', 22)}</button><span>${people}</span><button id="pl">${ic('plus', 22)}</button></div>
    <div class="note"><b><u>Pagamento Meia para Estudantes e Funcionários Públicos:</u></b> Os pagamentos para estudantes e funcionários públicos são válidos apenas na bilheteria física.</div>
    <h3 style="font-weight:500">Escolha o dia e horário do Filme:</h3>
    <div class="ses">${ss.map(x => `<div class="so ${x.id === sid ? 'on' : ''}" data-s="${x.id}"><b>${when(x).big}</b><br><small>${when(x).small} · ${R(x.price)}</small></div>`).join('') || 'Sem sessões disponíveis.'}</div>
    ${s ? `<div class="sum"><span>Pessoas:</span><span>${people}</span><span>Filme:</span><span>${esc(m.title)}</span><span>Dia e Horário:</span><span>${when(s).full}</span><span>Total:</span><span class="tot">${R(people * s.price)}</span></div>
    <button class="btn" id="go">Continuar</button>` : ''}</div>`;
    mn.onclick = () => { people = Math.max(1, people - 1); draw(); }; pl.onclick = () => { people = Math.min(20, people + 1); draw(); };
    document.querySelectorAll('.so').forEach(e => e.onclick = () => { sid = +e.dataset.s; draw(); });
    if (s) document.getElementById('go').onclick = () => { sessionStorage.ck = JSON.stringify({ slug, people, sid }); go(`/filmes/comprar/${slug}/checkout/pague`); };
  };
  draw();
}
