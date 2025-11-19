@echo off
echo ========================================
echo   Instalacao do Sistema de Paisagismo
echo ========================================
echo.

echo [1/4] Verificando Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERRO: Node.js nao encontrado!
    echo Por favor, instale o Node.js de https://nodejs.org/
    pause
    exit /b 1
)
echo Node.js encontrado!
echo.

echo [2/4] Instalando dependencias...
call npm run install:all
if errorlevel 1 (
    echo ERRO: Falha ao instalar dependencias!
    pause
    exit /b 1
)
echo Dependencias instaladas!
echo.

echo [3/4] Criando pasta de uploads...
if not exist "server\uploads" (
    mkdir server\uploads
    echo Pasta de uploads criada!
) else (
    echo Pasta de uploads ja existe!
)
echo.

echo [4/4] Verificando banco de dados...
if not exist "server\database.json" (
    echo Banco de dados sera criado automaticamente na primeira execucao!
) else (
    echo Banco de dados encontrado!
)
echo.

echo ========================================
echo   Instalacao concluida com sucesso!
echo ========================================
echo.
echo Para iniciar o sistema, execute:
echo   npm run dev
echo.
echo Depois acesse: http://localhost:3000
echo.
echo Login padrao:
echo   Email: admin@paisagismo.com
echo   Senha: admin123
echo.
pause


