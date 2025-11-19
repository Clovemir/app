# 🚀 Deploy Rápido - Sistema de Paisagismo

## Passo a Passo Simplificado

### 1️⃣ Backend (Railway) - 5 minutos

1. Acesse: https://railway.app
2. Login com GitHub
3. "New Project" → "Deploy from GitHub repo"
4. Selecione seu repositório e a pasta `server`
5. Adicione variáveis de ambiente:
   - `JWT_SECRET`: gere uma chave aleatória (ex: `openssl rand -base64 32`)
   - `NODE_ENV`: `production`
6. Copie a URL gerada (ex: `https://seu-projeto.up.railway.app`)

### 2️⃣ Frontend (Vercel) - 5 minutos

1. Acesse: https://vercel.com
2. Login com GitHub
3. "Add New Project" → Conecte seu repositório
4. Configure:
   - **Root Directory:** `client`
   - **Framework:** Vite
5. Adicione variável de ambiente:
   - `VITE_API_URL`: `https://seu-projeto.up.railway.app/api` (URL do Railway + `/api`)
6. Deploy!

### 3️⃣ Atualizar CORS

1. Volte ao Railway
2. Adicione variável:
   - `FRONTEND_URL`: URL do Vercel (ex: `https://seu-projeto.vercel.app`)

### ✅ Pronto!

Acesse a URL do Vercel e use:
- **Email:** `admin@paisagismo.com`
- **Senha:** `admin123`

---

## Alternativa: Render (Backend)

Se preferir usar Render ao invés de Railway:

1. Acesse: https://render.com
2. "New +" → "Web Service"
3. Conecte repositório
4. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
5. Adicione as mesmas variáveis de ambiente
6. Use a URL do Render no `VITE_API_URL` do Vercel

---

## Dicas

- ✅ Ambos serviços são **gratuitos** para começar
- ✅ HTTPS é automático
- ✅ Deploy automático a cada push no GitHub
- ⚠️ O banco de dados é um arquivo JSON (para produção real, considere PostgreSQL)
- ⚠️ Uploads são salvos localmente (para produção, use AWS S3 ou Cloudinary)

---

## Problemas?

1. Verifique os logs no Railway/Render
2. Confirme que todas as variáveis estão configuradas
3. Teste a API: `https://seu-backend.com/api/auth/login` (deve retornar erro de método, não 404)

