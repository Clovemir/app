# Sistema de Gerenciamento de Paisagismo

Sistema completo para gerenciar atendimentos de manutenção de plantas e serviços prestados por uma empresa de paisagismo.

## Funcionalidades

### Para Clientes
- Visualizar contratos ativos
- Acompanhar serviços agendados e realizados
- Ver fotos antes/depois dos serviços
- Ler observações dos prestadores

### Para Prestadores de Serviço
- Visualizar serviços atribuídos
- Atualizar status dos serviços
- Enviar fotos antes e depois do serviço
- Adicionar observações sobre o trabalho realizado
- Solicitar materiais adicionais

### Para Gerente de Produção
- Dashboard com estatísticas gerais
- Gerenciar clientes, contratos e serviços
- Criar novos contratos e agendar serviços
- Aprovar/rejeitar solicitações de materiais adicionais
- Visualizar relatórios completos

## Tecnologias

- **Backend**: Node.js, Express, TypeScript, SQLite
- **Frontend**: React, TypeScript, Vite
- **Autenticação**: JWT
- **Upload de Imagens**: Multer

## Instalação

### Instalação Rápida

**Windows:**
```bash
INSTALAR.bat
```

**Linux/Mac:**
```bash
chmod +x INSTALAR.sh
./INSTALAR.sh
```

### Instalação Manual

1. **Instale o Node.js** (se ainda não tiver):
   - Acesse: https://nodejs.org/
   - Baixe e instale a versão LTS

2. **Instale as dependências:**
```bash
npm run install:all
```

3. **Crie a pasta de uploads:**
```bash
# Windows
mkdir server\uploads

# Linux/Mac
mkdir -p server/uploads
```

4. **Inicie o sistema:**
```bash
npm run dev
```

O sistema estará disponível em:
- Frontend: http://localhost:3000
- Backend: http://localhost:3001

### 📦 Instalando em Outro Computador

Consulte o guia: **[INSTALACAO_OUTRO_COMPUTADOR.md](INSTALACAO_OUTRO_COMPUTADOR.md)**

## Usuário Padrão

Ao iniciar o sistema pela primeira vez, um usuário administrador é criado automaticamente:
- **Email**: admin@paisagismo.com
- **Senha**: admin123
- **Role**: manager

## Estrutura do Projeto

```
.
├── server/              # Backend
│   ├── src/
│   │   ├── database/   # Configuração do banco de dados
│   │   ├── middleware/ # Middlewares de autenticação
│   │   └── routes/     # Rotas da API
│   └── uploads/        # Fotos enviadas
├── client/             # Frontend
│   └── src/
│       ├── components/ # Componentes React
│       ├── contexts/   # Context API
│       ├── pages/      # Páginas da aplicação
│       └── services/   # Serviços de API
└── README.md
```

## API Endpoints

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Fazer login
- `GET /api/auth/me` - Obter usuário atual

### Clientes
- `GET /api/clients` - Listar clientes (manager)
- `GET /api/clients/:id` - Obter cliente específico
- `GET /api/clients/providers/list` - Listar prestadores (manager)

### Contratos
- `GET /api/contracts` - Listar contratos
- `GET /api/contracts/:id` - Obter contrato específico
- `POST /api/contracts` - Criar contrato (manager)
- `PUT /api/contracts/:id` - Atualizar contrato (manager)

### Serviços
- `GET /api/services` - Listar serviços
- `GET /api/services/:id` - Obter serviço específico
- `POST /api/services` - Criar serviço (manager)
- `PUT /api/services/:id` - Atualizar serviço (provider/manager)

### Materiais
- `GET /api/materials` - Listar materiais
- `POST /api/materials` - Solicitar material
- `PUT /api/materials/:id` - Atualizar status do material (manager)

### Relatórios
- `GET /api/reports/dashboard` - Dashboard geral (manager)
- `GET /api/reports/services` - Relatório de serviços (manager)
- `GET /api/reports/contracts` - Relatório de contratos (manager)
- `GET /api/reports/materials` - Relatório de materiais (manager)

## Desenvolvimento

Para desenvolvimento, use:
```bash
npm run dev
```

Isso iniciará tanto o servidor quanto o cliente em modo de desenvolvimento com hot-reload.

## Deploy Online (Produção)

Para colocar o sistema online e acessar via web, consulte os guias:

- **📖 [QUICK_DEPLOY.md](QUICK_DEPLOY.md)** - Guia rápido passo a passo (recomendado)
- **📚 [DEPLOY.md](DEPLOY.md)** - Guia completo com todas as opções

### Opções Recomendadas:

1. **Vercel (Frontend) + Railway (Backend)** - Mais fácil e gratuito
2. **Vercel (Frontend) + Render (Backend)** - Alternativa gratuita

Ambos serviços oferecem:
- ✅ HTTPS automático
- ✅ Deploy automático via GitHub
- ✅ Planos gratuitos para começar

## Build Local para Produção

Para build local de produção:

1. Build do frontend:
```bash
cd client
npm run build
```

2. Build do backend:
```bash
cd server
npm run build
```

3. Inicie o servidor:
```bash
cd server
npm start
```

## Licença

Este projeto é de uso interno da empresa de paisagismo.





