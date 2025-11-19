# ✅ Resumo: Rodar em Outro Computador

## Resposta Rápida

**SIM, é simples!** Você só precisa:

1. ✅ **Instalar Node.js** (se não tiver)
2. ✅ **Copiar os arquivos** do projeto
3. ✅ **Executar:** `npm run install:all`
4. ✅ **Executar:** `npm run dev`
5. ✅ **Acessar:** http://localhost:3000

**Pronto!** Funciona igual ao computador original.

---

## 📋 Passo a Passo Detalhado

### 1. Instalar Node.js
- Acesse: https://nodejs.org/
- Baixe a versão LTS
- Instale normalmente

### 2. Copiar Arquivos
- Copie toda a pasta do projeto
- **NÃO precisa copiar** `node_modules` (será recriado)

### 3. Instalar Dependências
```bash
npm run install:all
```
⏱️ Pode demorar 5-10 minutos na primeira vez

### 4. Criar Pasta Uploads
```bash
# Windows
mkdir server\uploads

# Linux/Mac
mkdir -p server/uploads
```

### 5. Iniciar Sistema
```bash
npm run dev
```

### 6. Acessar
- Abra: http://localhost:3000
- Login: `admin@paisagismo.com` / `admin123`

---

## 🎯 Scripts Automáticos

Para facilitar, use os scripts:

**Windows:**
```bash
INSTALAR.bat
```

**Linux/Mac:**
```bash
chmod +x INSTALAR.sh
./INSTALAR.sh
```

---

## ❌ O que NÃO precisa fazer

- ❌ Configurar variáveis de ambiente
- ❌ Instalar banco de dados
- ❌ Configurar nada especial
- ❌ Copiar `node_modules`

---

## 📚 Documentação Completa

Para mais detalhes, consulte:
- **[INSTALACAO_OUTRO_COMPUTADOR.md](INSTALACAO_OUTRO_COMPUTADOR.md)** - Guia completo

