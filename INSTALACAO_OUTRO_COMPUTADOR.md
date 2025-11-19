# 📦 Instalação em Outro Computador

## ✅ O que você precisa fazer

### 1️⃣ Instalar Node.js (se ainda não tiver)

1. Acesse: https://nodejs.org/
2. Baixe a versão **LTS** (Long Term Support)
3. Instale normalmente (Next, Next, Next...)
4. Verifique se instalou:
   ```bash
   node --version
   npm --version
   ```
   Deve mostrar versões como `v20.x.x` e `10.x.x`

### 2️⃣ Copiar os arquivos

Copie toda a pasta do projeto para o outro computador. Você pode:
- Copiar via USB
- Usar Google Drive/Dropbox
- Clonar do GitHub (se tiver)

**IMPORTANTE:** Não precisa copiar as pastas `node_modules` (são muito grandes). O sistema vai recriar automaticamente.

### 3️⃣ Instalar dependências

Abra o terminal na pasta do projeto e execute:

```bash
npm run install:all
```

Isso vai instalar todas as dependências necessárias (pode demorar alguns minutos na primeira vez).

### 4️⃣ Criar pasta de uploads (se não existir)

```bash
# Windows (PowerShell)
mkdir server\uploads

# Linux/Mac
mkdir -p server/uploads
```

### 5️⃣ Iniciar o sistema

Execute:

```bash
npm run dev
```

Isso vai iniciar:
- ✅ Backend na porta 3001
- ✅ Frontend na porta 3000

### 6️⃣ Acessar no navegador

Abra o navegador e acesse:
- **http://localhost:3000**

---

## 🎯 Resumo Rápido

```bash
# 1. Instalar Node.js (se não tiver)
# 2. Copiar arquivos do projeto
# 3. Instalar dependências
npm run install:all

# 4. Criar pasta uploads (se não existir)
mkdir server\uploads  # Windows
# ou
mkdir -p server/uploads  # Linux/Mac

# 5. Iniciar sistema
npm run dev

# 6. Acessar: http://localhost:3000
```

---

## ❌ O que NÃO precisa fazer

- ❌ Não precisa configurar variáveis de ambiente (funciona sem)
- ❌ Não precisa instalar banco de dados (usa arquivo JSON)
- ❌ Não precisa configurar nada especial
- ❌ Não precisa copiar `node_modules` (será recriado)

---

## 🔑 Login Padrão

Ao iniciar pela primeira vez, o sistema cria automaticamente:
- **Email:** `admin@paisagismo.com`
- **Senha:** `admin123`

---

## ⚠️ Se der erro

### Erro: "npm não é reconhecido"
- Instale o Node.js novamente
- Reinicie o terminal

### Erro: "porta já em uso"
- Feche outros programas usando as portas 3000 ou 3001
- Ou reinicie o computador

### Erro ao instalar dependências
- Verifique sua conexão com internet
- Tente novamente: `npm run install:all`

### Sistema não inicia
- Verifique se o Node.js está instalado: `node --version`
- Verifique se está na pasta correta do projeto
- Tente instalar novamente: `npm run install:all`

---

## 📝 Notas Importantes

1. **Primeira vez:** A instalação pode demorar 5-10 minutos (baixando dependências)
2. **Próximas vezes:** Só precisa executar `npm run dev`
3. **Dados:** O banco de dados fica em `server/database.json`
4. **Uploads:** Fotos ficam em `server/uploads/`

---

## 🚀 Pronto!

Depois de seguir esses passos, o sistema estará funcionando igual ao computador original!

