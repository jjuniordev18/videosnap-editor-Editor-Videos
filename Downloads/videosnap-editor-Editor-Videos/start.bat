@echo off
cd /d "%~dp0"

echo Matando processos anteriores...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

echo Removendo arquivo invalido (nul)...
del /F /Q nul >nul 2>&1

echo Removendo cache...
if exist .next rmdir /S /Q .next

echo Iniciando servidor Next.js...
start "VideoSnap Editor" cmd /c "npm run dev"

:wait
timeout /t 5 >nul
curl -s http://localhost:8000 >nul
if errorlevel 1 goto wait

echo Abrindo navegador...
start http://localhost:8000
echo Servidor iniciado com sucesso!
pause