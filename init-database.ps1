# Script de inicialización de base de datos
# Ejecutar desde la raíz del proyecto

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Inicialización de Base de Datos" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Navegar al proyecto API
Set-Location "src\CoinBoxMining.API"

Write-Host "Creando migraciones..." -ForegroundColor Yellow
dotnet ef migrations add InitialCreate --project ..\CoinBoxMining.Infrastructure

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error al crear migraciones" -ForegroundColor Red
    exit 1
}

Write-Host "Aplicando migraciones..." -ForegroundColor Yellow
dotnet ef database update --project ..\CoinBoxMining.Infrastructure

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error al aplicar migraciones" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✓ Base de datos inicializada correctamente" -ForegroundColor Green
Write-Host ""
Write-Host "Ahora puedes ejecutar: dotnet run" -ForegroundColor Cyan

Set-Location ..\..\..

