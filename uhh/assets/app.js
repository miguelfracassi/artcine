const IC={
ticket:'<path d="M3 9V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6z"/><path d="M14 5v2M14 11v2M14 17v2"/>',
film:'<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 9l2.5-5 3.5 1.5L11.5 4l3.5 1.5L17.5 4 21 9"/>',
card:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
pix:'<path d="M12 2.8l4.6 4.6a2 2 0 0 1 0 2.8L12 12 7.4 10.2a2 2 0 0 1 0-2.8z"/><path d="M12 21.2l4.6-4.6a2 2 0 0 0 0-2.8L12 12l-4.6 1.8a2 2 0 0 0 0 2.8z"/><path d="M2.8 12l2.6-2.6M2.8 12l2.6 2.6M21.2 12l-2.6-2.6M21.2 12l-2.6 2.6"/>',
check:'<path d="M4.5 12.5l5 5L19.5 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
print:'<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>'};
const I=(n,s)=>`<svg class="i" viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:""}>${IC[n]}</svg>`;
const R=v=>"R$ "+Number(v).toFixed(2).replace(".",",");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const $=id=>document.getElementById(id);
const qs=new URLSearchParams(location.search);
let D,cart=ld("cart",[]),nome=ld("nome",""),pg="",sessao="",qi=1,qm=0;
const FM=id=>D.filmes.find(f=>f.id===id);
const sub=i=>i.inteira*D.preco.inteira+i.meia*D.preco.meia;
const tot=()=>cart.reduce((a,i)=>a+sub(i),0);
const nt=()=>cart.reduce((a,i)=>a+i.inteira+i.meia,0);

const hd=s=>`<div class="hd ${s?"s":""}"><a class="lg" href="/">${I("film",30)}${esc(D.cinema)}</a><nav><a href="/">Home</a><a href="/#filmes">Filmes</a><a class="cb" href="/carrinho/">${I("ticket")}<b>${nt()}</b></a></nav></div>`;
const stp=n=>`<div class="stepper">${["Carrinho","Nome","Pagamento"].map((s,i)=>`<span class="${i<n?"ok":i==n?"on":""}">${i<n?I("check"):""}${s}</span>`).join("")}</div>`;
const pst=f=>f.poster?`<div class="pst img" role="img" aria-label="${esc(f.nome)}" style="background-image:url('${esc(f.poster)}')"></div>`:`<div class="pst" style="--a:${f.cor[0]};--b:${f.cor[1]}"><span>${esc(f.nome)}</span><small>${esc(f.genero)}</small></div>`;
const MQ=()=>`<div class="mq"><div>${Array(12).fill(`<span>${esc(D.cinema).toUpperCase()} · EM CARTAZ</span>`).join("")}</div></div>`;
const ft=()=>`<div class="ft"><b>${esc(D.cinema)}</b><br>${esc(D.endereco)}</div>`;

const V={
home:()=>`<div class="hero">${hd()}<div class="glow"></div><div class="t"><div class="big">BORA PRO</div><div class="big y">CINEMA</div><span class="sc">${esc(D.cinema)}</span></div>
<div class="fp">${D.filmes.slice(0,3).map((f,i)=>`<a href="/filme/?id=${f.id}" class="fpst" style="--r:${(i-1)*8}deg">${pst(f)}</a>`).join("")}</div></div>${MQ()}
<div class="sec" id="filmes"><div class="top"><h2>Em cartaz</h2><div class="sub">escolha seu filme</div></div><div class="pcs">${D.filmes.map(f=>`<a class="bc" href="/filme/?id=${f.id}">${pst(f)}<h3>${esc(f.nome)}</h3><p>${esc(f.genero)} · ${esc(f.duracao)} · ${esc(f.classificacao)}</p><span class="pill sm">Ver sessões ${I("arrow")}</span></a>`).join("")}</div></div>
<div class="sec"><div class="top"><h2>Como funciona</h2><div class="sub">simples e rápido</div></div><div class="stp"><div>${I("film")}<h3>1. Escolha</h3><p>Filme, sessão e quantos ingressos você quer.</p></div><div>${I("card")}<h3>2. Pague</h3><p>Pix, débito ou crédito, direto no site.</p></div><div>${I("ticket")}<h3>3. Retire</h3><p>Você recebe um código. Mostre na bilheteria e imprimimos seu ingresso.</p></div></div></div>${ft()}`,

filme:()=>{const f=FM(qs.get("id"));if(!f)return hd(1)+`<div class="pg c"><h2>Filme não encontrado</h2><br><a class="pill" href="/">Ver filmes</a></div>`;
 const s=qi*D.preco.inteira+qm*D.preco.meia;
 return hd(1)+`<div class="pg" style="max-width:1000px"><div class="pd"><div>${pst(f)}</div><div><h1>${esc(f.nome)}</h1><p class="sub" style="margin:6px 0">${esc(f.genero)} · ${esc(f.duracao)} · ${esc(f.classificacao)} · ${esc(f.sala)}</p><p>${esc(f.sinopse)}</p>
<div class="lb">Sessão</div><div class="ses">${f.sessoes.map(x=>`<button class="opt ${sessao==x?"on":""}" onclick="sessao='${x}';page()">${I("clock")} ${x}</button>`).join("")}</div>
<div class="lb">Ingressos</div>
<div class="qr"><span>Inteira<small>${R(D.preco.inteira)}</small></span><div><button onclick="q('i',-1)">−</button><span class="n">${qi}</span><button onclick="q('i',1)">+</button></div></div>
<div class="qr"><span>Meia<small>${R(D.preco.meia)}</small></span><div><button onclick="q('m',-1)">−</button><span class="n">${qm}</span><button onclick="q('m',1)">+</button></div></div>
<button class="pill w" onclick="add('${f.id}')">${I("ticket")} Adicionar · ${R(s)}</button></div></div></div>`},

carrinho:()=>hd(1)+`<div class="pg">${stp(0)}<h1>Carrinho</h1><br>${cart.length?cart.map((i,x)=>`<div class="row"><div class="in"><b>${esc(i.nome)}</b><br><small>${esc(i.sala)} · Sessão ${esc(i.sessao)}<br>Inteira ${i.inteira} · Meia ${i.meia}</small></div><b>${R(sub(i))}</b><button class="pill o sm" onclick="cart.splice(${x},1);sv('cart',cart);page()">${I("x")}</button></div>`).join("")+`<div class="tt"><span>Total</span><span>${R(tot())}</span></div><a class="pill w" href="/nome/">Continuar ${I("arrow")}</a>`:`<p class="sub">Seu carrinho está vazio.</p><a class="pill" href="/">Ver filmes</a>`}</div>`,

nome:()=>hd(1)+`<div class="pg">${stp(1)}<h1>Qual o seu nome?</h1><input type="text" id="nm" maxlength="80" placeholder="Digite seu nome" value="${esc(nome)}"><button class="pill w" onclick="nome=$('nm').value.trim();if(!nome)return alert('Digite seu nome');sv('nome',nome);location='/pay/'">Continuar ${I("arrow")}</button></div>`,

pay:()=>hd(1)+`<div class="pg">${stp(2)}<h1>Pagamento</h1><br>${[["Pix","pix"],["Débito","card"],["Crédito","card"]].map(([n,e])=>`<button class="opt ${pg==n?"on":""}" onclick="pg='${n}';page()"><span>${I(e,26)} ${n}</span>${pg==n?I("check"):""}</button>`).join("")}<div class="tt"><span>Total</span><span>${R(tot())}</span></div><button class="pill w" onclick="goPay()">Pagar ${I("arrow")}</button></div>`,

pagando:()=>`<div class="pg c" style="padding-top:120px"><div class="spin"></div><h2>Processando pagamento…</h2><p class="sub" id="st">Não feche esta página.</p></div>`,

parabens:()=>{const o=JSON.parse(sessionStorage.getItem("last")||"null");if(!o)return hd(1)+`<div class="pg c"><h2>Nenhuma compra recente</h2><br><a class="pill" href="/">Ver filmes</a></div>`;
 return `<div class="c" style="padding:60px 20px"><h2>Parabéns${o.cliente?", "+esc(o.cliente):""}!</h2><p>Compra confirmada. Seu código:</p><div class="cod">${esc(o.codigo)}</div>
<div class="tkt">${o.itens.map(i=>`<p><b>${esc(i.nome)}</b></p><p class="sub">${esc(i.sala)} · Sessão ${esc(i.sessao)} · Inteira ${i.inteira} · Meia ${i.meia}</p>`).join("<hr>")}<hr><p><b>Total ${R(o.total)}</b></p></div>
<p class="sub">Mostre este código na bilheteria para imprimir seu ingresso.</p><br><a class="pill" href="/">Nova compra</a></div><canvas id="cf"></canvas>`},

painel:()=>hd(1)+`<div class="pg" style="max-width:960px"><h1>Bilheteria · API</h1><p class="sub">As compras ficam no banco Neon. Qualquer sistema (impressora, bot, validador de entrada) lê pela API:</p>
<pre>POST   /api/orders                    (público: cria a compra e devolve o código)
GET    /api/orders?codigo=ABC123      (acha a compra pelo código)
GET    /api/orders?status=pago        (lista)      GET /api/orders?id=UUID
PATCH  /api/orders?codigo=ABC123  {"status":"utilizado"}
Header nas rotas protegidas:  Authorization: Bearer ADMIN_TOKEN</pre>
<div class="lb">Bilheteria + impressão</div><input type="password" id="key" placeholder="ADMIN_TOKEN" value="${esc(sessionStorage.getItem("tk")||"")}">
<input type="text" id="cod" placeholder="Código da compra" maxlength="6" style="text-transform:uppercase" onkeydown="if(event.key=='Enter')buscar()">
<div class="act"><button class="pill" onclick="buscar()">${I("print")} Buscar e imprimir</button><button class="pill o" onclick="loadO()">Listar compras</button><label><input type="checkbox" onchange="auto(this.checked)"> imprimir novas a cada 5s</label></div>
<div id="ol"></div></div><div id="tk"></div>`};

/* ---- ações ---- */
function q(t,d){const v=(t=="i"?qi:qm)+d;if(v<0||qi+qm+d>10)return;if(t=="i")qi=v;else qm=v;page()}
function add(id){if(!sessao)return alert("Escolha a sessão");if(qi+qm<1)return alert("Escolha ao menos 1 ingresso");
 const f=FM(id),e=cart.find(i=>i.id==id&&i.sessao==sessao);
 if(e){if(e.inteira+e.meia+qi+qm>10)return alert("Máximo de 10 ingressos por sessão");e.inteira+=qi;e.meia+=qm}
 else cart.push({id,nome:f.nome,sala:f.sala,sessao,inteira:qi,meia:qm});
 sv("cart",cart);toast(I("check")+" Adicionado ao carrinho");setTimeout(()=>location="/carrinho/",800)}
function goPay(){if(!pg)return alert("Selecione a forma de pagamento");
 sessionStorage.setItem("pend",JSON.stringify({cliente:nome,pagamento:pg,itens:cart.map(i=>({filme:i.id,sessao:i.sessao,inteira:i.inteira,meia:i.meia}))}));location="/pagando/"}
const cod6=()=>Array.from({length:6},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.random()*32|0]).join("");
async function save(o){
 let r;try{r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o)})}catch(e){r=null}
 if(r&&r.ok)return r.json();
 if(r&&r.status!=404)throw new Error("O servidor recusou a compra ("+r.status+")");
 /* modo demo: sem API (ex.: Live Server), salva no navegador */
 const itens=o.itens.map(i=>{const f=FM(i.filme);return{filme:i.filme,nome:f.nome,sala:f.sala,sessao:i.sessao,inteira:i.inteira,meia:i.meia,subtotal:i.inteira*D.preco.inteira+i.meia*D.preco.meia}});
 const total=itens.reduce((a,i)=>a+i.subtotal,0),a=ld("orders",[]),c=cod6();
 a.push({id:crypto.randomUUID(),codigo:c,cliente:o.cliente,cinema:D.cinema,pagamento:o.pagamento,total,itens,status:"pago",criado:new Date().toISOString()});sv("orders",a);return{codigo:c,total}}
function pagando(){const o=JSON.parse(sessionStorage.getItem("pend")||"null");if(!o)return location="/carrinho/";
 setTimeout(async()=>{try{const r=await save(o);
  const itens=cart.map(i=>({...i,subtotal:sub(i)}));
  sessionStorage.setItem("last",JSON.stringify({codigo:r.codigo,cliente:o.cliente,total:r.total,itens}));
  sessionStorage.removeItem("pend");sv("cart",[]);location="/parabens/"}
 catch(e){$("root").innerHTML=`<div class="pg c" style="padding-top:120px"><h2>Não foi possível concluir</h2><p class="sub">${esc(e.message)}</p><br><a class="pill" href="/carrinho/">Voltar ao carrinho</a></div>`}},3500)}

/* ---- painel / bilheteria ---- */
const H=()=>{const k=$("key").value.trim();sessionStorage.setItem("tk",k);return{Authorization:"Bearer "+k,"Content-Type":"application/json"}};
async function getO(){try{const r=await fetch("/api/orders?limit=50",{headers:H()});if(r.status==401){alert("Token inválido");return[]}if(r.ok)return r.json()}catch(e){}return ld("orders",[]).slice().reverse()}
async function buscar(){const c=$("cod").value.trim().toUpperCase();if(!c)return alert("Digite o código da compra");
 let o=null;
 try{const r=await fetch("/api/orders?codigo="+encodeURIComponent(c),{headers:H()});
  if(r.status==401)return alert("Token inválido");
  if(r.ok)o=await r.json();else throw 0}
 catch(e){o=ld("orders",[]).find(x=>x.codigo==c)||null}
 if(!o)return alert("Compra não encontrada");prt(o)}
async function loadO(){const o=await getO();window._o=o;
 $("ol").innerHTML=`<table><tr><th>Código</th><th>Cliente</th><th>Filmes</th><th>Pgto</th><th>Total</th><th>Status</th><th></th></tr>${o.map((x,i)=>`<tr><td><b>${esc(x.codigo)}</b></td><td>${esc(x.cliente)}</td><td>${(typeof x.itens=="string"?JSON.parse(x.itens):x.itens).map(i=>esc(i.nome)+" "+esc(i.sessao)).join("<br>")}</td><td>${esc(x.pagamento)}</td><td>${R(x.total)}</td><td>${esc(x.status)}</td><td><button class="pill o sm" onclick="prt(_o[${i}])">${I("print")}</button></td></tr>`).join("")}</table>`}
function prt(o){const it=typeof o.itens=="string"?JSON.parse(o.itens):o.itens;
 $("tk").innerHTML=`<b>${esc(o.cinema)}</b><br>Compra: <b>${esc(o.codigo)}</b><br>Cliente: ${esc(o.cliente)}<br>Pgto: ${esc(o.pagamento)}<hr>${it.map(i=>`<b>${esc(i.nome)}</b><br>${esc(i.sala)} · Sessão ${esc(i.sessao)}<br>Inteira ${i.inteira} · Meia ${i.meia}`).join("<hr>")}<hr><b>Total ${R(o.total)}</b>`;
 print();
 fetch("/api/orders?id="+o.id,{method:"PATCH",headers:H(),body:JSON.stringify({status:"impresso"})}).then(r=>{if(r.status==404)throw 0}).catch(()=>{const a=ld("orders",[]),x=a.find(y=>y.id==o.id);if(x){x.status="impresso";sv("orders",a)}})}
let poll;function auto(on){clearInterval(poll);if(on)poll=setInterval(async()=>{for(const x of (await getO()).filter(x=>x.status=="pago"))prt(x);loadO()},5000)}

/* ---- efeitos ---- */
function toast(m){const t=document.createElement("div");t.className="toast";t.innerHTML=m;document.body.appendChild(t);requestAnimationFrame(()=>t.classList.add("on"))}
function confetti(){const c=$("cf");if(!c)return;const x=c.getContext("2d");c.width=innerWidth;c.height=innerHeight;const cl=["#f5b301","#d7263d","#fff","#ffd966","#ff7a18"];
 const p=Array.from({length:180},()=>({x:innerWidth/2,y:innerHeight/2,vx:(Math.random()-.5)*20,vy:Math.random()*-17-4,s:Math.random()*9+5,c:cl[Math.random()*5|0],r:Math.random()*6}));let f=0;
 (function a(){x.clearRect(0,0,c.width,c.height);p.forEach(q=>{q.vy+=.35;q.x+=q.vx;q.y+=q.vy;q.r+=.2;x.fillStyle=q.c;x.save();x.translate(q.x,q.y);x.rotate(q.r);x.fillRect(-q.s/2,-q.s/2,q.s,q.s*.6);x.restore()});if(++f<240)requestAnimationFrame(a)})()}

async function page(){const pn=document.body.dataset.page;
 if(!D){try{D=await(await fetch("/assets/filmes.json")).json()}catch(e){$("root").innerHTML="<p style='padding:40px'>Não foi possível carregar os filmes.</p>";return}}
 $("root").innerHTML=V[pn]();
 if(pn=="pagando"&&!window._pg){window._pg=1;pagando()}
 if(pn=="parabens"&&!window._cf){window._cf=1;setTimeout(confetti,300)}}
page();
