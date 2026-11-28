async function mine() {
  shell('<p>Carregando…</p>', 'c');
  const [ps, sn] = await Promise.all([api('/purchases/mine'), api('/snacks/mine')]);
  document.getElementById('in').innerHTML = `<h2 style="margin-bottom:14px">Minhas compras</h2>${ps.map(p => `<div class="box up" style="margin-top:0;margin-bottom:14px">${ticket(p)}<button class="btn sm noprint" onclick="print()">${ic('download', 16)} Salvar em PDF</button></div>`).join('') || '<p style="opacity:.8">Você ainda não comprou ingressos.</p>'}${sn.length ? '<h2 style="margin:26px 0 14px">Bombonière</h2>' + sn.map(p => `<div class="box up" style="margin-top:0;margin-bottom:14px">${snackTk(p)}<button class="btn sm noprint" onclick="print()">${ic('download', 16)} Salvar em PDF</button></div>`).join('') : ''}`;
}

