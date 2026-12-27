// ========== CONFIGURAÇÕES ==========
const USUARIO_SUPER = 'JOAB';
const SENHA_SUPER = '10205060';
const API_BASE = '';

let usuarioAtual = null;
let grupoAtual = null;
let criancaEditandoId = null;
let tipoOperacao = 'adicionar';
let periodoSelecionado = 'manha';
let idadeSelecionada = null;
let itensSelecionados = {};
let tipoConfigAtual = 'adicionar';

const PERFIS = { MONITOR: 'monitor', ADMINISTRADOR: 'administrador', SUPER: 'superadministrador' };

let ITENS_ADICIONAR = [
  { id: 'presenca', nome: 'Presença', valor: 2 },
  { id: 'biblia', nome: 'Bíblia', valor: 2 },
  { id: 'versiculos', nome: 'Versículos', valor: 2 },
  { id: 'atividades', nome: 'Atividades', valor: 8 },
  { id: 'convidados', nome: 'Convidados', valor: 10 }
];

let ITENS_RETIRAR = [
  { id: 'presenca', nome: 'Presença', valor: 2 },
  { id: 'biblia', nome: 'Bíblia', valor: 2 },
  { id: 'versiculos', nome: 'Versículos', valor: 2 },
  { id: 'atividades', nome: 'Atividades', valor: 8 },
  { id: 'convidados', nome: 'Convidados', valor: 10 }
];

const grupos = { '1-5': [], '6-9': [], '10-12': [] };
let usuarios = [];

// ========== API ==========
async function apiGet(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`);
  if (!res.ok) throw new Error('Erro na requisição');
  return res.json();
}
async function apiPost(endpoint, body) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  if (!res.ok) { const e = await res.json(); throw new Error(e.erro || 'Erro'); }
  return res.json();
}
async function apiPut(endpoint, body) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  if (!res.ok) { const e = await res.json(); throw new Error(e.erro || 'Erro'); }
  return res.json();
}
async function apiDel(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`, { method: 'DELETE' });
  if (!res.ok) { const e = await res.json(); throw new Error(e.erro || 'Erro'); }
  return res.json();
}

// ========== INIT ==========
async function init() {
  const salvo = sessionStorage.getItem('usuario_igreja');
  if (salvo) { try { usuarioAtual = JSON.parse(salvo); } catch(e) {} }

  document.querySelectorAll('.tela').forEach(t => { t.style.display = 'none'; t.classList.remove('ativa'); });

  if (usuarioAtual) {
    if (usuarioAtual.perfil === PERFIS.SUPER && sessionStorage.getItem('senha-joab-verificada') !== 'true') {
      mostrarTela('tela-senha');
      document.getElementById('senha-joab').value = '';
      document.getElementById('senha-joab').focus();
    } else {
      await carregarDados();
      iniciarApp();
    }
  } else {
    mostrarTela('tela-login');
    document.getElementById('login-nome').value = '';
    document.getElementById('login-nome').focus();
  }
}

async function carregarDados() {
  try {
    const d = await apiGet('/api/grupos');
    if (d.grupos) {
      grupos['1-5'] = d.grupos['1-5'] || [];
      grupos['6-9'] = d.grupos['6-9'] || [];
      grupos['10-12'] = d.grupos['10-12'] || [];
    }
    const ia = await apiGet('/api/itens/adicionar');
    if (ia.itens) ITENS_ADICIONAR = ia.itens;
    const ir = await apiGet('/api/itens/retirar');
    if (ir.itens) ITENS_RETIRAR = ir.itens;
    const u = await apiGet('/api/usuarios');
    if (u.usuarios) usuarios = u.usuarios;
  } catch(e) {
    console.error(e);
    mostrarToast('Erro ao conectar servidor', 'erro');
  }
}

function iniciarApp() {
  document.getElementById('tela-login').style.display = 'none';
  document.getElementById('tela-senha').style.display = 'none';
  document.getElementById('header-app').style.display = 'flex';
  document.getElementById('user-badge-container').style.display = 'flex';
  document.getElementById('usuario-nome').textContent = usuarioAtual.nome;
  const badge = document.getElementById('usuario-badge');
  badge.textContent = usuarioAtual.perfil.toUpperCase();
  badge.className = `perfil-${usuarioAtual.perfil === PERFIS.SUPER ? 'super' : usuarioAtual.perfil === PERFIS.ADMINISTRADOR ? 'admin' : 'monitor'}`;

  const btnAdmin = document.getElementById('btn-admin-inicial');
  if (!podeAcessarAdmin()) {
    btnAdmin.classList.add('nao-autorizado');
    btnAdmin.onclick = () => mostrarToast('Acesso restrito ao administrador/superadministrador', 'aviso');
  } else {
    btnAdmin.classList.remove('nao-autorizado');
    btnAdmin.onclick = () => abrirAdmin();
  }

  renderTabelaGrupo();
  renderAdmin();
  renderizarUsuarios();
  mostrarTela('tela-inicial');
}

function mostrarTela(id) {
  document.querySelectorAll('.tela').forEach(t => { t.style.display = 'none'; t.classList.remove('ativa'); });
  const el = document.getElementById(id);
  if (el) { el.classList.add('ativa'); el.style.display = 'flex'; el.style.flexDirection = 'column'; }
}

// ========== LOGIN ==========
async function fazerLogin() {
  const btn = document.querySelector('.btn-primary');
  btn.classList.add('btn-loading'); btn.disabled = true;
  try {
    const nome = document.getElementById('login-nome').value.trim();
    if (!nome) { mostrarToast('Digite seu nome', 'erro'); return; }
    const r = await apiPost('/api/login', { nome });
    usuarioAtual = { nome: r.usuario.nome, perfil: r.usuario.perfil };
    sessionStorage.setItem('usuario_igreja', JSON.stringify(usuarioAtual));
    if (r.senhaNecessaria) {
      mostrarTela('tela-senha');
      document.getElementById('senha-joab').value = '';
      document.getElementById('senha-joab').focus();
    } else {
      await carregarDados();
      iniciarApp();
    }
  } catch(e) { mostrarToast(e.message, 'erro'); }
  finally { btn.classList.remove('btn-loading'); btn.disabled = false; }
}

async function verificarSenha() {
  const btn = document.querySelector('.btn-primary');
  btn.classList.add('btn-loading'); btn.disabled = true;
  try {
    const s = document.getElementById('senha-joab').value.trim();
    if (s === SENHA_SUPER) {
      sessionStorage.setItem('senha-joab-verificada', 'true');
      await carregarDados();
      iniciarApp();
    } else { mostrarToast('Senha incorreta', 'erro'); document.getElementById('senha-joab').value = ''; document.getElementById('senha-joab').focus(); }
  } catch(e) { mostrarToast(e.message, 'erro'); }
  finally { btn.classList.remove('btn-loading'); btn.disabled = false; }
}
function fazerLogout() {
  usuarioAtual = null;
  sessionStorage.removeItem('usuario_igreja');
  sessionStorage.removeItem('senha-joab-verificada');
  location.reload();
}

// ========== PERMISSÕES ==========
function podeAcessarAdmin() { return usuarioAtual.perfil === PERFIS.ADMINISTRADOR || usuarioAtual.perfil === PERFIS.SUPER; }
function podeExcluirCrianca() { return usuarioAtual.perfil === PERFIS.SUPER; }
function podeEditarCrianca() { return usuarioAtual.perfil === PERFIS.SUPER; }
function podeAdicionarUsuario() { return usuarioAtual.perfil === PERFIS.ADMINISTRADOR || usuarioAtual.perfil === PERFIS.SUPER; }
function podeLimparDados() { return usuarioAtual.perfil === PERFIS.SUPER; }
function podeExportarDados() { return usuarioAtual.perfil === PERFIS.ADMINISTRADOR || usuarioAtual.perfil === PERFIS.SUPER; }
function isSuper() { return usuarioAtual.perfil === PERFIS.SUPER; }

// ========== NAVEGAÇÃO ==========
async function abrirGrupo(g) {
  grupoAtual = g;
  mostrarTela('tela-grupo');
  document.getElementById('titulo-grupo').textContent = `Criança ${g} anos`;
  await carregarDados();
  renderTabelaGrupo();
}
async function abrirAdmin() {
  if (!podeAcessarAdmin()) { mostrarToast('Acesso restrito ao administrador/superadministrador', 'aviso'); return; }
  mostrarTela('tela-admin');
  await carregarDados();
  renderAdmin();
  document.getElementById('card-config-potencia').style.display = isSuper() ? 'block' : 'none';
  if (isSuper()) { tipoConfigAtual = 'adicionar'; renderizarItensConfig('adicionar'); }
}
function voltarInicio() { mostrarTela('tela-inicial'); grupoAtual = null; }

// ========== USUÁRIOS ==========
async function renderizarUsuarios() {
  try {
    const r = await apiGet('/api/usuarios');
    usuarios = r.usuarios || [];
    const c = document.getElementById('lista-usuarios'); if (!c) return;
    c.innerHTML = usuarios.map(u => {
      const cls = u.perfil === PERFIS.SUPER ? 'perfil-super' : u.perfil === PERFIS.ADMINISTRADOR ? 'perfil-admin' : 'perfil-monitor';
      return `<div class="usuario-item"><span class="usuario-nome">${u.nome}</span><span class="usuario-perfil ${cls}">${u.perfil.toUpperCase()}</span></div>`;
    }).join('');
  } catch(e) { console.error(e); }
}
async function adicionarUsuario() {
  if (!podeAdicionarUsuario()) { mostrarToast('Apenas administrador ou superadministrador pode adicionar usuarios', 'aviso'); return; }
  const input = document.getElementById('input-novo-usuario'); const nome = input.value.trim(); const perfil = document.getElementById('select-perfil-novo').value;
  if (!nome) { mostrarToast('Digite um nome', 'erro'); return; }
  try {
    await apiPost('/api/usuarios', { nome, perfil });
    input.value = '';
    await renderizarUsuarios();
    mostrarToast('Usuário adicionado com sucesso!');
  } catch(e) { mostrarToast(e.message, 'erro'); }
}

// ========== CRIANÇAS ==========
function abrirPopupCrianca(ed = false) {
  document.getElementById('input-nome').value = '';
  document.getElementById('input-idade').value = '';
  document.getElementById('input-grupo-edicao').value = grupoAtual || '1-5';
  idadeSelecionada = null; criancaEditandoId = null;
  preencherIdades();
  document.getElementById('grupo-edit-container').style.display = (ed && isSuper()) ? 'block' : 'none';
  document.getElementById('popup-crianca-titulo').textContent = ed ? 'Editar Criança' : 'Nova Criança';
  document.getElementById('overlay-crianca').classList.add('ativo');
}
function fecharPopupCrianca() { document.getElementById('overlay-crianca').classList.remove('ativo'); }
function preencherIdades() {
  const c = document.getElementById('botoes-idade'); c.innerHTML = '';
  let ini, fim;
  if (grupoAtual === '1-5') { ini = 1; fim = 5; } else if (grupoAtual === '6-9') { ini = 6; fim = 9; } else if (grupoAtual === '10-12') { ini = 10; fim = 12; } else { ini = 1; fim = 12; }
  for (let i = ini; i <= fim; i++) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = i; b.className = 'btn-sim-nao nao';
    b.onclick = () => selecionarIdade(i, b);
    c.appendChild(b);
  }
}
function selecionarIdade(idade, btn) {
  idadeSelecionada = idade; document.getElementById('input-idade').value = idade;
  document.querySelectorAll('#botoes-idade button').forEach(b => { b.classList.remove('sim'); b.classList.add('nao'); });
  btn.classList.remove('nao'); btn.classList.add('sim');
}
async function salvarCrianca() {
  const nome = document.getElementById('input-nome').value.trim(); const idade = idadeSelecionada;
  if (!nome || !idade) { mostrarToast('Preencha nome e selecione a idade', 'erro'); return; }
  try {
    if (criancaEditandoId && isSuper()) {
      await apiPut(`/api/criancas/${criancaEditandoId}`, { nome, idade: parseInt(idade), grupo: document.getElementById('input-grupo-edicao').value });
    } else {
      await apiPost('/api/criancas', { grupo: grupoAtual, nome, idade: parseInt(idade) });
    }
    await carregarDados();
    renderTabelaGrupo();
    renderAdmin();
    fecharPopupCrianca();
    mostrarToast('Criança salva com sucesso!');
  } catch(e) { mostrarToast(e.message, 'erro'); }
}
async function excluirCriança(id) {
  if (!podeExcluirCrianca()) { mostrarToast('Apenas o superadministrador pode excluir crianças', 'aviso'); return; }
  if (!confirm('Deseja realmente excluir esta criança?')) return;
  try {
    await apiDel(`/api/criancas/${id}`);
    await carregarDados();
    renderTabelaGrupo();
    renderAdmin();
    mostrarToast('Criança excluída');
  } catch(e) { mostrarToast(e.message, 'erro'); }
}
async function renderTabelaGrupo() {
  const tbody = document.getElementById('corpo-tabela'); const msg = document.getElementById('mensagem-vazia'); const criancas = grupos[grupoAtual] || [];
  tbody.innerHTML = '';
  if (criancas.length === 0) { msg.style.display = 'block'; return; }
  msg.style.display = 'none';
  criancas.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${c.nome}</strong></td>
      <td>${c.idade}</td>
      <td class="total-potencias"><span class="potencia-pill"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>${c.potencia}</span></td>
      <td class="acoes">
        <button class="btn-acao btn-adicionar-pts" onclick="abrirPopupPontos(${c.id},'adicionar')">+ Adicionar</button>
        <button class="btn-acao btn-retirar-pts" onclick="abrirPopupPontos(${c.id},'retirar')">− Retirar</button>
        ${podeEditarCrianca() ? `<button class="btn-acao btn-secundario" onclick="editarCriança(${c.id})">Editar</button><button class="btn-acao btn-perigo" onclick="excluirCriança(${c.id})">Excluir</button>` : ''}
      </td>
    `;
    tbody.appendChild(tr);
  });
}
function editarCriança(id) {
  if (!podeEditarCrianca()) return;
  const c = grupos[grupoAtual].find(x => x.id === id); if (!c) return;
  document.getElementById('popup-crianca-titulo').textContent = 'Editar Criança';
  document.getElementById('input-nome').value = c.nome;
  idadeSelecionada = c.idade; document.getElementById('input-idade').value = c.idade;
  document.getElementById('input-grupo-edicao').value = grupoAtual || '1-5';
  criancaEditandoId = id; preencherIdades();
  document.getElementById('grupo-edit-container').style.display = isSuper() ? 'block' : 'none';
  setTimeout(() => {
    document.querySelectorAll('#botoes-idade button').forEach(b => {
      if (parseInt(b.textContent) === idadeSelecionada) { b.classList.remove('nao'); b.classList.add('sim'); }
    });
  }, 100);
  document.getElementById('overlay-crianca').classList.add('ativo');
}

// ========== PONTOS ==========
async function abrirPopupPontos(id, tipo) {
  criancaEditandoId = id; tipoOperacao = tipo; periodoSelecionado = 'manha';
  document.getElementById('overlay-pontos').setAttribute('data-operacao', tipo);
  document.getElementById('pont-id').value = id;
  document.getElementById('pont-operacao').value = tipo;
  document.getElementById('popup-pontos-titulo').textContent = tipo === 'adicionar' ? 'Adicionar Potências' : 'Retirar Potências';
  document.getElementById('texto-total').textContent = tipo === 'adicionar' ? 'adicionar' : 'retirar';
  document.querySelectorAll('.periodo-btn').forEach(e => e.classList.remove('ativo'));
  document.getElementById('periodo-manha').classList.add('ativo');
  try {
    const r = await apiGet(`/api/itens/${tipo}`);
    if (tipo === 'adicionar') ITENS_ADICIONAR = r.itens; else ITENS_RETIRAR = r.itens;
  } catch(e) { console.error(e); }
  renderItensPontuacao();
  document.getElementById('overlay-pontos').classList.add('ativo');
}
function fecharPopupPontos() { document.getElementById('overlay-pontos').classList.remove('ativo'); }
window.selPeriodo = function(el, p) {
  periodoSelecionado = p;
  document.querySelectorAll('.periodo-btn').forEach(e => e.classList.remove('ativo'));
  el.classList.add('ativo');
};
function renderItensPontuacao() {
  const cont = document.getElementById('lista-itens-pontuacao'); cont.innerHTML = '';
  itensSelecionados = {};
  const itens = getItens(tipoOperacao);
  itens.forEach(item => {
    const div = document.createElement('div');
    div.className = 'item-pontuacao';
    itensSelecionados[item.id] = false;
    div.innerHTML = `
      <div class="item-info"><span class="item-nome">${item.nome}</span><span class="item-valor">${item.valor} Potência${item.valor > 1 ? 's' : ''}</span></div>
      <div class="item-controle">
        <button class="btn-sim-nao nao" id="btn-${item.id}" onclick="alternarItem('${item.id}')">Não</button>
        <span class="item-total" id="total-${item.id}">0</span>
      </div>`;
    cont.appendChild(div);
  });
  document.getElementById('valor-total').textContent = '0';
  document.getElementById('btn-salvar-pontos').disabled = true;
}
function alternarItem(id) {
  itensSelecionados[id] = !itensSelecionados[id];
  const btn = document.getElementById(`btn-${id}`);
  const item = getItens(tipoOperacao).find(i => i.id === id);
  const ts = document.getElementById(`total-${id}`);
  if (itensSelecionados[id]) {
    btn.classList.remove('nao'); btn.classList.add('sim'); btn.textContent = 'Sim'; ts.textContent = item.valor;
  } else {
    btn.classList.remove('sim'); btn.classList.add('nao'); btn.textContent = 'Não'; ts.textContent = '0';
  }
  calcularTotal();
}
function calcularTotal() {
  let total = 0; let algum = false;
  getItens(tipoOperacao).forEach(item => { if (itensSelecionados[item.id]) { total += item.valor; algum = true; } });
  document.getElementById('valor-total').textContent = total;
  document.getElementById('btn-salvar-pontos').disabled = !algum;
}
async function salvarPontos() {
  if (!criancaEditandoId) return;
  const sel = Object.keys(itensSelecionados).filter(k => itensSelecionados[k]);
  if (sel.length === 0) { mostrarToast('Selecione pelo menos um item', 'erro'); return; }
  try {
    const r = await apiPost(`/api/criancas/${criancaEditandoId}/pontos`, { tipo: tipoOperacao, itens: sel, periodo: periodoSelecionado });
    await carregarDados();
    renderTabelaGrupo();
    fecharPopupPontos();
    mostrarToast(r.mensagem);
  } catch(e) { mostrarToast(e.message, 'erro'); }
}

// ========== ADMIN ==========
async function renderAdmin() {
  if (!podeAcessarAdmin()) return;
  try {
    const d = await apiGet('/api/grupos');
    const all = Object.values(d.grupos).flat();
    document.getElementById('stat-total').textContent = all.length;
    document.getElementById('stat-potencias').textContent = all.reduce((s, c) => s + c.potencia, 0);
    document.getElementById('stat-g1').textContent = d.grupos['1-5']?.length || 0;
    document.getElementById('stat-g2').textContent = d.grupos['6-9']?.length || 0;
    document.getElementById('stat-g3').textContent = d.grupos['10-12']?.length || 0;
    ['1-5', '6-9', '10-12'].forEach(g => {
      const tbody = document.getElementById(`tbody-${g}`);
      const vazio = document.getElementById(`vazio-${g}`);
      const secao = document.getElementById(`relatorio-${g}`);
      const c = d.grupos[g] || [];
      tbody.innerHTML = '';
      if (c.length === 0) { secao.style.display = 'none'; vazio.style.display = 'block'; return; }
      secao.style.display = 'block'; vazio.style.display = 'none';
      c.forEach(x => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td><strong>${x.nome}</strong></td><td>${x.idade}</td><td class="total-potencias">${x.potencia}</td>`;
        tbody.appendChild(tr);
      });
    });
    document.getElementById('btn-limpar-admin').style.display = podeLimparDados() ? 'flex' : 'none';
    document.querySelector('.btn-exportar').style.display = podeExportarDados() ? 'flex' : 'none';
  } catch(e) { console.error(e); }
}
async function resetarTodosDados() {
  if (!podeLimparDados()) { mostrarToast('Apenas o superadministrador pode limpar os dados', 'aviso'); return; }
  if (!confirm('ATENÇÃO: Isso apagará TODOS os dados. Continuar?')) return;
  try {
    await apiPost('/api/reset');
    await carregarDados();
    renderTabelaGrupo();
    renderAdmin();
    mostrarToast('Todos os dados foram limpos', 'erro');
  } catch(e) { mostrarToast(e.message, 'erro'); }
}
async function exportarDados() {
  if (!podeExportarDados()) { mostrarToast('Apenas administrador ou superadministrador pode exportar dados', 'aviso'); return; }
  try {
    const d = await apiGet('/api/export');
    const blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'igreja-potencia-dados.json'; a.click();
    mostrarToast('Dados exportados!');
  } catch(e) { mostrarToast(e.message, 'erro'); }
}
function gerarRelatorio() {
  if (!podeExportarDados()) { mostrarToast('Apenas administrador ou superadministrador pode gerar relatório', 'aviso'); return; }
  const nomes = { '1-5': '1-5 anos', '6-9': '6-9 anos', '10-12': '10-12 anos' };
  let html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Relatório de Potências</title><style>body{font-family:sans-serif;padding:20px;color:#000;}h1{text-align:center;color:#5b2589;}h2{color:#333;border-bottom:2px solid #f5b82e;padding-bottom:5px;page-break-before:always;}h2:first-child{page-break-before:avoid;}table{width:100%;border-collapse:collapse;margin-bottom:30px;}th,td{border:1px solid #94a3b8;padding:10px;text-align:left;}th{background:#f1f5f9;}.total{font-weight:bold;color:#d97706;}</style></head><body><h1>📊 Relatório de Potências - Igreja</h1><p><strong>Data:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>`;
  ['1-5', '6-9', '10-12'].forEach(g => {
    const c = grupos[g] || [];
    html += `<div style="page-break-after:always;"><h2>Grupo ${nomes[g]}</h2><table><thead><tr><th>Nome</th><th>Idade</th><th>Potências</th></tr></thead><tbody>`;
    if (c.length === 0) html += `<tr><td colspan="3" style="text-align:center;color:#64748b;">Nenhuma criança cadastrada.</td></tr>`;
    else c.forEach(x => html += `<tr><td>${x.nome}</td><td>${x.idade}</td><td class="total">${x.potencia}</td></tr>`);
    html += `</tbody></table></div>`;
  });
  html += `</body></html>`;
  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
  w.print();
}

// ========== CONFIG ITENS ==========
async function salvarConfigItens() {
  if (!isSuper()) { mostrarToast('Apenas o superadministrador pode alterar itens', 'aviso'); return; }
  const tipo = document.getElementById('config-tipo').value;
  const itens = tipo === 'adicionar' ? ITENS_ADICIONAR : ITENS_RETIRAR;
  try {
    await apiPut(`/api/itens/${tipo}`, { itens });
    mostrarToast('Itens salvos com sucesso!');
  } catch(e) { mostrarToast(e.message, 'erro'); }
}
function abrirConfigItens(tipo) {
  if (!isSuper()) { mostrarToast('Apenas o superadministrador pode configurar itens', 'aviso'); return; }
  document.getElementById('config-tipo').value = tipo;
  document.getElementById('config-titulo').textContent = tipo === 'adicionar' ? 'Configurar Itens - Adicionar Potência' : 'Configurar Itens - Retirar Potência';
  document.getElementById('input-novo-item').value = '';
  document.getElementById('input-valor-item').value = '';
  tipoConfigAtual = tipo;
  renderizarItensConfig(tipo);
  document.getElementById('overlay-config').classList.add('ativo');
}
function fecharConfigItens() { document.getElementById('overlay-config').classList.remove('ativo'); }
function renderizarItensConfig(tipo) {
  const itens = getItens(tipo);
  const c = document.getElementById('itens-config-lista');
  c.innerHTML = '';
  itens.forEach((item, i) => {
    c.innerHTML += `
      <div class="item-config-lista">
        <div class="item-config-nome">${item.nome}</div>
        <div class="item-config-valor">${item.valor} potências</div>
        <div class="item-config-acoes">
          <button class="btn-config-editar" onclick="editarItem(${i}, '${tipo}')">Editar</button>
          <button class="btn-config-excluir" onclick="removerItem(${i}, '${tipo}')">Excluir</button>
        </div>
      </div>`;
  });
}
function editarItem(i, tipo) {
  const itens = getItens(tipo); const item = itens[i];
  const novoNome = prompt('Editar nome do item:', item.nome);
  if (novoNome === null || novoNome.trim() === '') return;
  const novoValor = prompt('Editar valor do item:', item.valor);
  if (novoValor === null) return;
  const v = parseInt(novoValor);
  if (isNaN(v) || v < 0) { mostrarToast('Valor inválido', 'erro'); return; }
  itens[i] = { id: item.id, nome: novoNome.trim(), valor: v };
  renderizarItensConfig(tipo);
}
function removerItem(i, tipo) {
  if (!confirm('Deseja realmente remover este item?')) return;
  const itens = getItens(tipo); itens.splice(i, 1); renderizarItensConfig(tipo);
}
function adicionarNovoItem() {
  const tipo = document.getElementById('config-tipo').value;
  const itens = getItens(tipo);
  const nome = document.getElementById('input-novo-item').value.trim();
  const valor = parseInt(document.getElementById('input-valor-item').value);
  if (!nome) { mostrarToast('Digite o nome do item', 'erro'); return; }
  if (isNaN(valor) || valor < 0) { mostrarToast('Valor inválido', 'erro'); return; }
  itens.push({ id: 'item-' + Date.now(), nome, valor });
  document.getElementById('input-novo-item').value = '';
  document.getElementById('input-valor-item').value = '';
  renderizarItensConfig(tipo);
}
function toggleConfigItens(tipo) {
  document.getElementById('config-tipo').value = tipo;
  document.getElementById('config-titulo').textContent = tipo === 'adicionar' ? 'Configurar Itens - Adicionar Potência' : 'Configurar Itens - Retirar Potência';
  document.getElementById('cfg-add-btn').className = tipo === 'adicionar' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
  document.getElementById('cfg-rem-btn').className = tipo === 'retirar' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
  renderizarItensConfig(tipo);
}
function getItens(tipo) { return tipo === 'adicionar' ? ITENS_ADICIONAR : ITENS_RETIRAR; }

// ========== TOAST ==========
function mostrarToast(msg, tipo = 'sucesso') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + (tipo === 'erro' ? 'erro' : tipo === 'aviso' ? 'aviso' : '');
  t.classList.add('mostrar');
  setTimeout(() => t.classList.remove('mostrar'), 3000);
}

// ========== TEMA ==========
function alternarTema() {
  const atual = document.documentElement.getAttribute('data-theme');
  const novo = atual === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', novo);
  localStorage.setItem('tema-igreja', novo);
}
const temaSalvo = localStorage.getItem('tema-igreja');
if (temaSalvo) document.documentElement.setAttribute('data-theme', temaSalvo);

// ========== FECHAR POPUPS CLICANDO FORA ==========
document.getElementById('overlay-crianca').addEventListener('click', e => { if (e.target.id === 'overlay-crianca') fecharPopupCrianca(); });
document.getElementById('overlay-pontos').addEventListener('click', e => { if (e.target.id === 'overlay-pontos') fecharPopupPontos(); });
document.getElementById('overlay-config').addEventListener('click', e => { if (e.target.id === 'overlay-config') fecharConfigItens(); });

init();
