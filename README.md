# 📖 Igreja - Sistema de Potencia

Sistema de controle de pontuação (POTENCIA) para Escola Dominical, desenvolvido em HTML/CSS/JavaScript puro.

## 🚀 Como colocar online (GRATUITO)

Como este sistema é um arquivo único (`index.html`), você pode hospedá-lo gratuitamente em serviços de hospedagem estática. Abaixo estão as 3 melhores opções:

---

## OPÇÃO 1: GitHub Pages (Recomendado)

### Passo a passo:

1. **Crie uma conta no GitHub**: acesse [github.com](https://github.com) e crie sua conta gratuita.

2. **Crie um novo repositório**:
   - Clique no ícone `+` no canto superior direito → "New repository"
   - Nome do repositório: `igreja-potencia` (ou qualquer nome)
   - Marque como "Public"
   - NÃO marque "Add a README file" (vamos enviar nosso próprio arquivo)
   - Clique em "Create repository"

3. **Envie o arquivo**:
   - Na página do repositório, clique em "uploading an existing file"
   - Arraste o arquivo `index.html` para a área de upload
   - Escreva um commit message como "Adicionar sistema igreja"
   - Clique em "Commit changes"

4. **Ative o GitHub Pages**:
   - No repositório, vá em **Settings** → **Pages** (no menu esquerdo)
   - Em "Build and deployment" → "Source", selecione **Deploy from a branch**
   - Em "Branch", selecione `main` (ou `master`) e pasta `/ (root)`
   - Clique em "Save"

5. **Acesse seu site**:
   - Aguarde 1-2 minutos
   - O GitHub mostrará um link como: `https://SEUUSUARIO.github.io/igreja-potencia/`
   - Esse é o endereço do seu sistema online!

---

## OPÇÃO 2: Netlify (Arrastar e soltar)

1. Acesse [netlify.com](https://netlify.com) e crie uma conta gratuita
2. No painel, procure a área "Drag and drop site upload"
3. Arraste o arquivo `index.html` (ou a pasta inteira `igreja-potencia`) para essa área
4. O site será publicado instantaneamente com um link como `https://seu-site.netlify.app`
5. Você pode alterar o nome do site em "Site settings" → "Change site name"

---

## OPÇÃO 3: Vercel

1. Acesse [vercel.com](https://vercel.com) e crie uma conta gratuita
2. Clique em "Add New" → "Project"
3. Importe o arquivo `index.html` ou conecte seu repositório GitHub
4. O Vercel fará o deploy automático
5. Seu site ficará disponível em `https://seu-projeto.vercel.app`

---

## 📱 Como funciona no celular

O sistema foi desenvolvido com **design responsivo**:
- ✅ Funciona perfeitamente em celulares (iOS e Android)
- ✅ Botões grandes e fáceis de tocar
- ✅ Layout se adapta a tablets e computadores
- ✅ Modo claro/escuro disponível
- ✅ Dados salvos localmente no navegador (LocalStorage)

---

## 🔐 Acessando o sistema

| Usuário | Senha | Permissão |
|---------|-------|-----------|
| **JOAB** | `10205060` | Superadministrador (acesso total) |
| Qualquer outro nome cadastrado | (sem senha extra) | Monitor ou Administrador |

**Primeiro acesso**: Digite `JOAB` no login, depois digite a senha `10205060` na tela que aparecerá.

---

## 📦 Arquivos do sistema

```
igreja-potencia/
├── index.html          # Sistema completo (HTML + CSS + JavaScript)
└── README.md           # Este arquivo de instruções
```

Tudo está em um único arquivo. Não precisa de banco de dados, servidor PHP, Node.js ou qualquer backend.

---

## ⚠️ Importante sobre os dados

Os dados (crianças, pontos, usuários) são salvos no **LocalStorage do navegador**. Isso significa que:
- Os dados persistem ao recarregar a página
- Se limpar o cache do navegador, os dados serão apagados
- Cada navegador/celular tem seus próprios dados separados

**Recomendação**: Use o botão "📥 Exportar Dados" na tela Administrativo para fazer backup periódico dos dados em arquivo JSON.

---

## 🌐 DNS personalizado (Opcional)

Se você tiver um domínio próprio (ex: `igreja.seunome.com.br`), pode configurá-lo nas configurações do GitHub Pages, Netlify ou Vercel.

---

## 🆘 Precisa de ajuda?

- GitHub Pages: [docs.github.com/pages](https://docs.github.com/pages)
- Netlify: [docs.netlify.com](https://docs.netlify.com)
- Vercel: [vercel.com/docs](https://vercel.com/docs)

---

Desenvolvido para a Escola Dominical - Sistema de Pontuação "POTENCIA"