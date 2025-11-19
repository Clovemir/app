# Guia de Deploy - Sistema de Paisagismo

Este guia explica como colocar o sistema online para acesso via web.

## Opções de Deploy

### Opção 1: Vercel (Frontend) + Railway (Backend) - RECOMENDADO

#### Backend (Railway)

1. **Criar conta no Railway:**
   - Acesse: https://railway.app
   - Faça login com GitHub

2. **Deploy do Backend:**
   - Clique em "New Project"
   - Selecione "Deploy from GitHub repo"
   - Conecte seu repositório
   - Selecione a pasta `server`
   - Railway detectará automaticamente o Node.js
   - Configure as variáveis de ambiente:
     - `PORT`: 3001 (ou deixe Railway definir)
     - `JWT_SECRET`: uma string aleatória segura (ex: `openssl rand -base64 32`)
     - `NODE_ENV`: production
   - Railway gerará uma URL como: `https://seu-projeto.up.railway.app`

3. **Configurar CORS:**
   - No Railway, adicione a variável:
     - `FRONTEND_URL`: URL do seu frontend (será configurada depois)

#### Frontend (Vercel)

1. **Criar conta no Vercel:**
   - Acesse: https://vercel.com
   - Faça login com GitHub

2. **Deploy do Frontend:**
   - Clique em "Add New Project"
   - Conecte seu repositório
   - Configure:
     - **Framework Preset:** Vite
     - **Root Directory:** `client`
     - **Build Command:** `npm run build`
     - **Output Directory:** `dist`
   - Adicione variável de ambiente:
     - `VITE_API_URL`: URL do seu backend Railway (ex: `https://seu-projeto.up.railway.app/api`)
   - Clique em "Deploy"
   - Vercel gerará uma URL como: `https://seu-projeto.vercel.app`

3. **Atualizar CORS no Backend:**
   - Volte ao Railway
   - Atualize `FRONTEND_URL` com a URL do Vercel

---

### Opção 2: Vercel (Frontend) + Render (Backend)

#### Backend (Render)

1. **Criar conta no Render:**
   - Acesse: https://render.com
   - Faça login com GitHub

2. **Deploy do Backend:**
   - Clique em "New +" → "Web Service"
   - Conecte seu repositório
   - Configure:
     - **Name:** paisagismo-backend
     - **Root Directory:** `server`
     - **Environment:** Node
     - **Build Command:** `npm install && npm run build`
     - **Start Command:** `npm start`
   - Adicione variáveis de ambiente:
     - `PORT`: 3001
     - `JWT_SECRET`: uma string aleatória segura
     - `NODE_ENV`: production
     - `FRONTEND_URL`: será configurado depois
   - Clique em "Create Web Service"
   - Render gerará uma URL como: `https://paisagismo-backend.onrender.com`

#### Frontend (Vercel)

1. Siga os mesmos passos da Opção 1
2. Use a URL do Render como `VITE_API_URL`

---

## Configuração Local para Testes

### Backend

1. Crie um arquivo `.env` na pasta `server`:
```env
PORT=3001
JWT_SECRET=sua-chave-secreta-aqui
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend

1. Crie um arquivo `.env` na pasta `client`:
```env
VITE_API_URL=http://localhost:3001/api
```

---

## Estrutura de Arquivos Criados

- `client/vercel.json` - Configuração do Vercel
- `server/railway.json` - Configuração do Railway
- `server/render.yaml` - Configuração do Render
- `DEPLOY.md` - Este guia

---

## Checklist de Deploy

- [ ] Backend deployado e funcionando
- [ ] Frontend deployado e funcionando
- [ ] Variável `VITE_API_URL` configurada no frontend
- [ ] Variável `FRONTEND_URL` configurada no backend
- [ ] Variável `JWT_SECRET` configurada no backend
- [ ] Testar login no sistema online
- [ ] Verificar se uploads de fotos funcionam (pode precisar de storage externo)

---

## Notas Importantes

1. **Banco de Dados:** O sistema usa um arquivo JSON local. Para produção, considere migrar para um banco de dados real (PostgreSQL, MongoDB, etc.)

2. **Uploads de Fotos:** Os uploads são salvos localmente. Para produção, use um serviço de storage (AWS S3, Cloudinary, etc.)

3. **HTTPS:** Ambos Vercel e Railway/Render fornecem HTTPS automaticamente

4. **Domínio Customizado:** Você pode configurar um domínio próprio em ambos os serviços

---

## Suporte

Se encontrar problemas:
1. Verifique os logs no Railway/Render
2. Verifique os logs no Vercel
3. Confirme que todas as variáveis de ambiente estão configuradas
4. Teste a API diretamente usando a URL do backend

