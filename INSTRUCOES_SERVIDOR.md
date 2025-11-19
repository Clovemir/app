# Instruções para Resolver Erro de Conexão

## Problema
O erro `ENOBUFS` geralmente ocorre quando:
1. O servidor backend não está rodando
2. Há muitas conexões em estado TimeWait na porta 3001
3. O servidor está travado ou não está respondendo

## Solução

### 1. Verificar se o servidor backend está rodando

Abra um novo terminal e execute:

```bash
cd server
npm run dev
```

Você deve ver a mensagem: `Servidor rodando na porta 3001`

### 2. Se houver muitas conexões TimeWait, feche todas

No PowerShell, execute:

```powershell
# Ver processos usando a porta 3001
Get-NetTCPConnection -LocalPort 3001 -State Listen

# Se necessário, matar processos (use com cuidado)
# Get-Process -Id (Get-NetTCPConnection -LocalPort 3001).OwningProcess | Stop-Process -Force
```

### 3. Reiniciar ambos os servidores

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

### 4. Verificar se ambos estão rodando

- Backend: http://localhost:3001
- Frontend: http://localhost:3000

### 5. Se o problema persistir

1. Feche todos os terminais
2. Limpe o cache do Vite:
   ```bash
   cd client
   Remove-Item -Recurse -Force node_modules\.vite
   ```
3. Reinicie os servidores

## Credenciais de Teste

- Email: `admin@paisagismo.com`
- Senha: `admin123`

