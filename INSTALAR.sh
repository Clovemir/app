#!/bin/bash

echo "========================================"
echo "  Instalação do Sistema de Paisagismo"
echo "========================================"
echo ""

echo "[1/4] Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo "ERRO: Node.js não encontrado!"
    echo "Por favor, instale o Node.js de https://nodejs.org/"
    exit 1
fi
echo "Node.js encontrado!"
echo ""

echo "[2/4] Instalando dependências..."
npm run install:all
if [ $? -ne 0 ]; then
    echo "ERRO: Falha ao instalar dependências!"
    exit 1
fi
echo "Dependências instaladas!"
echo ""

echo "[3/4] Criando pasta de uploads..."
if [ ! -d "server/uploads" ]; then
    mkdir -p server/uploads
    echo "Pasta de uploads criada!"
else
    echo "Pasta de uploads já existe!"
fi
echo ""

echo "[4/4] Verificando banco de dados..."
if [ ! -f "server/database.json" ]; then
    echo "Banco de dados será criado automaticamente na primeira execução!"
else
    echo "Banco de dados encontrado!"
fi
echo ""

echo "========================================"
echo "  Instalação concluída com sucesso!"
echo "========================================"
echo ""
echo "Para iniciar o sistema, execute:"
echo "  npm run dev"
echo ""
echo "Depois acesse: http://localhost:3000"
echo ""
echo "Login padrão:"
echo "  Email: admin@paisagismo.com"
echo "  Senha: admin123"
echo ""



