async function melt() {
  shell('<p>Carregando…</p>', 'm');
  const { produtos: P, desconto: D } = await api('/melt'), k = 1 - D / 100, v = x => Math.round(x * k * 100) / 100;
  const IMG = { agua: '/melt-agua.jpg', pipoca: '/melt-pipoca.jpg' }, ask = { agua: 'Gelada, Quente ou Mista?', pipoca: 'Escolha o tamanho' };
  const cart = []; let step = 'shop';
  const pr = x => D ? `<s style="opacity:.5;font-weight:400;font-size:.7em">${R(x)}</s> ${R(v(x))}` : R(x);
  const total = () => cart.reduce((a, i) => a + v(P[i.produto].op[i.opcao]) * i.qtd, 0);
  const cartHtml = () => `<aside class="box g side up"><small class="eyebrow">Seu pedido</small>${cart.length ? `<div class="sum">${cart.map((i, n) => `<span>${i.qtd}× ${P[i.produto].nome} ${i.opcao}</span><span>${R(v(P[i.produto].op[i.opcao]) * i.qtd)} <a data-x="${n}" style="opacity:.6;cursor:pointer">✕</a></span>`).join('')}</div><div class="line"></div><div class="totr"><span>Total</span><b>${R(total())}</b></div>
    <small class="eyebrow">Pagamento</small><div class="ses" style="grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0 16px">${['Débito', 'Crédito', 'PIX'].map((m, n) => `<div class="so ${n === 2 ? 'on' : ''}" data-m="${m}" style="padding:12px;text-align:center"><small>${m}</small></div>`).join('')}</div>
    <button class="btn" id="buy">Finalizar compra</button>` : '<p style="opacity:.6;font-size:14px">Escolha um produto para começar.</p>'}</aside>`;
  const draw = () => {
    document.getElementById('in').innerHTML = `${step === 'shop' ? `<div style="text-align:center;margin:4px 0 24px" class="up"><img src="/melt-logo.png" alt="Melt" style="height:64px;width:auto"><p style="opacity:.65;margin-top:10px">Bombonière · ${D ? D + '% OFF em tudo' : 'peça e retire no balcão'}</p></div>
    <div class="co"><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${Object.entries(P).map(([id, p], i) => `<div class="box g up mp" data-p="${id}" style="margin:0;padding:14px;cursor:pointer;animation-delay:${i * 80}ms;transition:transform .45s var(--ease)"><div style="background:rgba(255,255,255,.92);border-radius:18px;aspect-ratio:1;display:grid;place-items:center;overflow:hidden"><img src="${IMG[id]}" alt="${p.nome}" style="width:82%;height:82%;object-fit:contain"></div><h3 style="margin:14px 4px 2px;font-weight:500">${p.nome}</h3><small style="opacity:.7;margin-left:4px">A partir de ${pr(Math.min(...Object.values(p.op)))}</small></div>`).join('')}</div>${cartHtml()}</div>` : ''}`;
    document.querySelectorAll('.mp').forEach(e => { e.onmouseenter = () => e.style.transform = 'translateY(-6px)'; e.onmouseleave = () => e.style.transform = ''; e.onclick = () => pick(e.dataset.p); });
    document.querySelectorAll('[data-x]').forEach(e => e.onclick = () => { cart.splice(+e.dataset.x, 1); draw(); });
    let m = 'PIX'; document.querySelectorAll('[data-m]').forEach(e => e.onclick = () => { m = e.dataset.m; document.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === e)); });
    const b = document.getElementById('buy'); if (b) b.onclick = async () => {
      b.innerHTML = ic('loader', 18) + ' Processando…';
      try {
        const p = await api('/snacks', { method: 'POST', body: { method: m, itens: cart } });
        step = 'done'; document.getElementById('in').innerHTML = `${steps(3)}<div class="box g" style="margin-top:0;text-align:center"><div class="ok">${ic('check', 44)}</div><h2>Pedido confirmado!</h2><p style="opacity:.85;margin-top:8px">Apresente este código no balcão da bombonière:</p>${snackTk(p)}
        <div class="noprint" style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button class="btn sm" onclick="print()">${ic('download', 16)} Salvar em PDF</button><a href="/minhascompras" class="btn sm ghost">Minhas compras</a><a href="/melt" class="btn sm ghost">Novo pedido</a></div></div>`;
      } catch (x) { toast(x.message); draw(); }
    };
  };
  const pick = id => {
    const p = P[id]; let sel = null, qtd = 1;
    const o = document.createElement('div'); o.className = 'noprint'; o.style.cssText = 'position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:20px;background:rgba(5,7,11,.55);backdrop-filter:blur(8px);animation:pg .3s both';
    const r = () => {
      o.innerHTML = `<div class="box g up" style="margin:0;width:min(460px,100%)"><small class="eyebrow">${p.nome}</small><h2 class="ttl" style="font-size:24px">${ask[id]}</h2>
      <div class="ses" style="grid-template-columns:1fr 1fr">${Object.entries(p.op).map(([n, x]) => `<div class="so ${sel === n ? 'on' : ''}" data-o="${n}"><small>${n}</small><strong>${pr(x)}</strong></div>`).join('')}</div>
      <div class="cnt" style="justify-content:center"><button id="a1">${ic('minus', 22)}</button><span>${qtd}</span><button id="a2">${ic('plus', 22)}</button></div>
      <div style="display:flex;gap:10px"><button class="btn ghost" id="cx">Cancelar</button><button class="btn" id="ad" ${sel ? '' : 'disabled style="opacity:.5"'}>Adicionar</button></div></div>`;
      o.querySelectorAll('[data-o]').forEach(e => e.onclick = () => { sel = e.dataset.o; r(); });
      o.querySelector('#a1').onclick = () => { qtd = Math.max(1, qtd - 1); r(); }; o.querySelector('#a2').onclick = () => { qtd = Math.min(20, qtd + 1); r(); };
      o.querySelector('#cx').onclick = () => o.remove();
      o.querySelector('#ad').onclick = () => { if (!sel) return; const f = cart.find(i => i.produto === id && i.opcao === sel); f ? f.qtd = Math.min(20, f.qtd + qtd) : cart.push({ produto: id, opcao: sel, qtd }); o.remove(); draw(); };
    };
    r(); o.onclick = e => { if (e.target === o) o.remove(); }; document.body.append(o);
  };
  draw();
}
