async function mine() {
  shell('<p>Carregando…</p>', 'c');
  const ps = await api('/purchases/mine');
  document.getElementById('in').innerHTML = `<h2 style="margin-bottom:14px">Minhas compras</h2>${ps.map(p => `<div class="box up" style="margin-top:0;margin-bottom:14px">${ticket(p)}<button class="btn sm noprint" onclick="print()">${ic('download', 16)} Salvar em PDF</button></div>`).join('') || '<p style="opacity:.8">Você ainda não comprou ingressos.</p>'}`;
}

