const NAMES = ['Lâmina Azul', 'Noites em Lisboa', 'O Pequeno Dragão', 'A Casa do Vale', 'Quatro Estações', 'Velocidade Final', 'Eclipse', 'Horizonte', 'Cidade Vazia', 'Rota 66', 'Mar de Vidro', 'O Último Verão', 'Sombra', 'Aurora', 'Fantasma', 'Contramão', 'Ilha Secreta', 'Cinzas', 'Maré Alta', 'Nômades', 'Ferro e Fogo', 'Sétimo Dia', 'Vento Sul', 'Coração Selvagem', 'Alvorada', 'Labirinto', 'Dois Mundos', 'Estrela Cadente', 'Rastro', 'Pulso', 'Origem Zero', 'Noite Eterna', 'Brasa', 'Miragem', 'Cais', 'Faróis', 'Linha Tênue', 'Atlântico', 'Rubi', 'Silêncio', 'Trilha', 'Pó de Estrela', 'Veneno', 'Bússola', 'Quimera', 'Lume', 'Raízes', 'Cobalto', 'Vertigem', 'Âmbar'];
function entry(mode) {
  const signup = mode === 'signup';
  app.innerHTML = `<div class="wall"><div class="tilt">${NAMES.map(n => `<div class="t" style="background:${grad(n)}">${n}</div>`).join('')}</div></div>
  <div class="center"><div class="card glass up">${logo(70, false)}
  <h1>Bem vindo(a) ao ${logo(30)}!</h1><div class="err" id="err"></div>
  <form id="fm">${signup ? `<div class="photo" id="ph">+ Foto<br>(opcional)</div><input type="file" id="pf" accept="image/*" hidden><label class="f">Nome<input id="nm" placeholder="Seu nome" required></label>` : ''}
  <label class="f">E-mail<input id="em" type="email" placeholder="voce@email.com" required></label>
  <label class="f">Senha<input id="pw" type="password" placeholder="••••••••" required></label>
  <button class="btn">${signup ? 'Criar minha conta' : 'Continuar'}</button></form>
  <p class="sub">${signup ? 'Já tem conta? <a data-l href="/">Entrar</a>' : 'Não tem uma conta ainda? <a data-l href="/cadastro">Crie sua conta em menos de 5 minutos!</a>'}</p></div></div>`;
  let photo = '';
  if (signup) { const pf = document.getElementById('pf'), ph = document.getElementById('ph'); ph.onclick = () => pf.click(); pf.onchange = async () => { photo = await fileData(pf.files[0], 240); ph.style.backgroundImage = `url(${photo})`; ph.textContent = ''; ph.style.borderStyle = 'solid'; }; }
  document.getElementById('fm').onsubmit = async e => {
    e.preventDefault();
    try {
      const body = { email: em.value, password: pw.value }; if (signup) { body.name = nm.value; body.photo = photo; }
      const r = await api(signup ? '/signup' : '/login', { method: 'POST', body });
      localStorage.tk = r.token; me = r.user; go('/inicio');
    } catch (x) { const el = document.getElementById('err'); el.style.display = 'block'; el.textContent = x.message; }
  };
}


(async () => { try { if (localStorage.tk) { await api('/me'); location.replace('/inicio'); } } catch { localStorage.removeItem('tk'); } })();
