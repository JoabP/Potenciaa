const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(cors());
app.use(express.json());

// Inicializar arquivo de dados se não existir
if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
        usuarios: [{ nome: 'JOAB', perfil: 'superadministrador' }],
        grupos: {
            '1-5': [],
            '6-9': [],
            '10-12': []
        },
        itensAdd: [
            { id: 'presenca', nome: 'Presença', valor: 2 },
            { id: 'biblia', nome: 'Bíblia', valor: 2 },
            { id: 'versiculos', nome: 'Versículos', valor: 2 },
            { id: 'atividades', nome: 'Atividades', valor: 8 },
            { id: 'convidados', nome: 'Convidados', valor: 10 }
        ],
        itensRetirar: [
            { id: 'presenca', nome: 'Presença', valor: 2 },
            { id: 'biblia', nome: 'Bíblia', valor: 2 },
            { id: 'versiculos', nome: 'Versículos', valor: 2 },
            { id: 'atividades', nome: 'Atividades', valor: 8 },
            { id: 'convidados', nome: 'Convidados', valor: 10 }
        ]
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
}

// Funções helper
function lerDados() {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function salvarDados(dados) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(dados, null, 2));
}

// ========== ROTAS DE AUTENTICAÇÃO ==========

// Login
app.post('/api/login', (req, res) => {
    const { nome } = req.body;
    if (!nome) {
        return res.status(400).json({ erro: 'Digite seu nome' });
    }

    const dados = lerDados();
    const user = dados.usuarios.find(u => u.nome.toUpperCase() === nome.toUpperCase());
    if (!user) {
        return res.status(404).json({ erro: 'Usuário não cadastrado. Procure o administrador.' });
    }

    const perfil = nome.toUpperCase() === 'JOAB' ? 'superadministrador' : user.perfil;

    res.json({
        sucesso: true,
        usuario: { nome: user.nome, perfil },
        senhaNecessaria: nome.toUpperCase() === 'JOAB'
    });
});

// Verificar senha do superadministrador
app.post('/api/verificar-senha', (req, res) => {
    const { senha } = req.body;
    if (senha === '10205060') {
        return res.json({ sucesso: true });
    }
    res.status(401).json({ erro: 'Senha incorreta' });
});

// ========== ROTAS DE USUÁRIOS ==========

// Listar usuários (apenas admin/super)
app.get('/api/usuarios', (req, res) => {
    const dados = lerDados();
    res.json({ usuarios: dados.usuarios });
});

// Adicionar usuário
app.post('/api/usuarios', (req, res) => {
    const { nome, perfil } = req.body;
    if (!nome) {
        return res.status(400).json({ erro: 'Digite um nome' });
    }

    const dados = lerDados();
    if (dados.usuarios.some(u => u.nome.toUpperCase() === nome.toUpperCase())) {
        return res.status(400).json({ erro: 'Usuário já existe' });
    }

    dados.usuarios.push({ nome, perfil });
    salvarDados(dados);
    res.json({ sucesso: true, mensagem: 'Usuário adicionado com sucesso!' });
});

// ========== ROTAS DE GRUPOS E CRIANÇAS ==========

// Obter todos os grupos
app.get('/api/grupos', (req, res) => {
    const dados = lerDados();
    res.json({ grupos: dados.grupos });
});

// Adicionar criança
app.post('/api/criancas', (req, res) => {
    const { grupo, nome, idade } = req.body;
    if (!nome || !idade) {
        return res.status(400).json({ erro: 'Preencha nome e idade' });
    }

    const dados = lerDados();
    if (!dados.grupos[grupo]) {
        return res.status(400).json({ erro: 'Grupo inválido' });
    }

    const novaCrianca = {
        id: Date.now(),
        nome,
        idade: parseInt(idade),
        potencia: 0,
        historico: []
    };

    dados.grupos[grupo].push(novaCrianca);
    salvarDados(dados);
    res.json({ sucesso: true, mensagem: 'Criança adicionada com sucesso!', crianca: novaCrianca });
});

// Editar criança (nome, idade, grupo)
app.put('/api/criancas/:id', (req, res) => {
    const { id } = req.params;
    const { nome, idade, grupo } = req.body;

    const dados = lerDados();
    let criancaEncontrada = null;
    let grupoOrigem = null;

    // Encontrar a criança em qualquer grupo
    for (const [g, criancas] of Object.entries(dados.grupos)) {
        const idx = criancas.findIndex(c => c.id === parseInt(id));
        if (idx !== -1) {
            criancaEncontrada = criancas[idx];
            grupoOrigem = g;
            break;
        }
    }

    if (!criancaEncontrada) {
        return res.status(404).json({ erro: 'Criança não encontrada' });
    }

    // Se mudou de grupo
    if (grupo && grupo !== grupoOrigem) {
        dados.grupos[grupoOrigem] = dados.grupos[grupoOrigem].filter(c => c.id !== parseInt(id));
        if (!dados.grupos[grupo]) dados.grupos[grupo] = [];
        criancaEncontrada.nome = nome || criancaEncontrada.nome;
        criancaEncontrada.idade = idade !== undefined ? parseInt(idade) : criancaEncontrada.idade;
        dados.grupos[grupo].push(criancaEncontrada);
    } else {
        criancaEncontrada.nome = nome || criancaEncontrada.nome;
        criancaEncontrada.idade = idade !== undefined ? parseInt(idade) : criancaEncontrada.idade;
    }

    salvarDados(dados);
    res.json({ sucesso: true, mensagem: 'Criança atualizada com sucesso!' });
});

// Excluir criança (apenas super)
app.delete('/api/criancas/:id', (req, res) => {
    const { id } = req.params;
    const dados = lerDados();

    let removido = false;
    for (const [g, criancas] of Object.entries(dados.grupos)) {
        const idx = criancas.findIndex(c => c.id === parseInt(id));
        if (idx !== -1) {
            dados.grupos[g].splice(idx, 1);
            removido = true;
            break;
        }
    }

    if (!removido) {
        return res.status(404).json({ erro: 'Criança não encontrada' });
    }

    salvarDados(dados);
    res.json({ sucesso: true, mensagem: 'Criança excluída' });
});

// Adicionar/retirar pontos
app.post('/api/criancas/:id/pontos', (req, res) => {
    const { id } = req.params;
    const { tipo, itens, periodo } = req.body; // tipo: 'adicionar' ou 'retirar'

    const dados = lerDados();
    let criancaEncontrada = null;
    let grupoEncontrado = null;

    for (const [g, criancas] of Object.entries(dados.grupos)) {
        const idx = criancas.findIndex(c => c.id === parseInt(id));
        if (idx !== -1) {
            criancaEncontrada = criancas[idx];
            grupoEncontrado = g;
            break;
        }
    }

    if (!criancaEncontrada) {
        return res.status(404).json({ erro: 'Criança não encontrada' });
    }

    // Calcular total baseado nos itens selecionados
    const itensDisponiveis = tipo === 'adicionar' ? dados.itensAdd : dados.itensRetirar;
    let totalOperacao = 0;
    const detalhes = [];

    itens.forEach(itemId => {
        const item = itensDisponiveis.find(i => i.id === itemId);
        if (item) {
            totalOperacao += item.valor;
            detalhes.push({
                item: item.nome,
                quantidade: 1,
                pontos: item.valor,
                periodo,
                data: new Date().toISOString()
            });
        }
    });

    if (totalOperacao === 0) {
        return res.status(400).json({ erro: 'Selecione pelo menos um item' });
    }

    if (tipo === 'adicionar') {
        criancaEncontrada.potencia += totalOperacao;
    } else {
        criancaEncontrada.potencia = Math.max(0, criancaEncontrada.potencia - totalOperacao);
    }

    criancaEncontrada.historico.push({
        tipo: tipoOperacao,
        total: totalOperacao,
        periodo,
        data: new Date().toLocaleString('pt-BR'),
        detalhes
    });

    salvarDados(dados);
    res.json({
        sucesso: true,
        mensagem: `Pontos ${tipo === 'adicionar' ? 'adicionados' : 'retirados'} com sucesso!`,
        novaPotencia: criancaEncontrada.potencia
    });
});

// ========== ROTAS DE ITENS DE PONTUAÇÃO ==========

// Obter itens (adicionar ou retirar)
app.get('/api/itens/:tipo', (req, res) => {
    const { tipo } = req.params;
    const dados = lerDados();
    if (tipo === 'adicionar') {
        res.json({ itens: dados.itensAdd });
    } else {
        res.json({ itens: dados.itensRetirar });
    }
});

// Salvar itens (apenas super)
app.put('/api/itens/:tipo', (req, res) => {
    const { tipo } = req.params;
    const { itens } = req.body;

    const dados = lerDados();
    if (tipo === 'adicionar') {
        dados.itensAdd = itens;
    } else {
        dados.itensRetirar = itens;
    }

    salvarDados(dados);
    res.json({ sucesso: true, mensagem: 'Itens salvos com sucesso!' });
});

// ========== ROTAS DE BACKUP/EXPORT ==========

// Exportar todos os dados
app.get('/api/export', (req, res) => {
    const dados = lerDados();
    res.json(dados);
});

// Limpar todos os dados (apenas super)
app.post('/api/reset', (req, res) => {
    const dados = {
        usuarios: [{ nome: 'JOAB', perfil: 'superadministrador' }],
        grupos: {
            '1-5': [],
            '6-9': [],
            '10-12': []
        },
        itensAdd: [
            { id: 'presenca', nome: 'Presença', valor: 2 },
            { id: 'biblia', nome: 'Bíblia', valor: 2 },
            { id: 'versiculos', nome: 'Versículos', valor: 2 },
            { id: 'atividades', nome: 'Atividades', valor: 8 },
            { id: 'convidados', nome: 'Convidados', valor: 10 }
        ],
        itensRetirar: [
            { id: 'presenca', nome: 'Presença', valor: 2 },
            { id: 'biblia', nome: 'Bíblia', valor: 2 },
            { id: 'versiculos', nome: 'Versículos', valor: 2 },
            { id: 'atividades', nome: 'Atividades', valor: 8 },
            { id: 'convidados', nome: 'Convidados', valor: 10 }
        ]
    };
    salvarDados(dados);
    res.json({ sucesso: true, mensagem: 'Todos os dados foram limpos' });
});

// ========== SERVIR FRONTEND ==========

app.use(express.static(path.join(__dirname)));

// Todas as rotas não-API servem o index.html (SPA)
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, 'index.html'));
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Acesse: http://localhost:${PORT}`);
});

module.exports = app;