# MySQL Setup Script for Restaurant App
# Run this script after configuring your .env file

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Restaurant App - MySQL Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "ERROR: .env file not found!" -ForegroundColor Red
    Write-Host "Please create .env file with your MySQL connection string" -ForegroundColor Yellow
    exit 1
}

# Read DATABASE_URL from .env
$envContent = Get-Content ".env" -Raw
if ($envContent -match 'DATABASE_URL="([^"]+)"') {
    $dbUrl = $matches[1]
    Write-Host "Found DATABASE_URL: $dbUrl" -ForegroundColor Green
} else {
    Write-Host "ERROR: DATABASE_URL not found in .env file" -ForegroundColor Red
    exit 1
}

# Check if MySQL connection string is configured
if ($dbUrl -like "*file:*" -or $dbUrl -like "*sqlite*") {
    Write-Host "ERROR: Still using SQLite connection string!" -ForegroundColor Red
    Write-Host "Please update DATABASE_URL in .env to use MySQL" -ForegroundColor Yellow
    Write-Host "Example: DATABASE_URL=`"mysql://root@localhost:3306/restaurant_db`"" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "Step 1: Cleaning up old SQLite migrations..." -ForegroundColor Yellow
if (Test-Path "prisma\migrations") {
    Remove-Item -Path "prisma\migrations" -Recurse -Force
    Write-Host "✓ Old migrations removed" -ForegroundColor Green
} else {
    Write-Host "✓ No old migrations to remove" -ForegroundColor Green
}

Write-Host ""
Write-Host "Step 2: Generating Prisma Client..." -ForegroundColor Yellow
npx prisma generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to generate Prisma client" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Prisma client generated successfully" -ForegroundColor Green

Write-Host ""
Write-Host "Step 3: Creating database migrations..." -ForegroundColor Yellow
npx prisma migrate dev --name init_mysql
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Migration failed" -ForegroundColor Red
    Write-Host "Make sure:" -ForegroundColor Yellow
    Write-Host "  1. MySQL server is running" -ForegroundColor Yellow
    Write-Host "  2. Database 'restaurant_db' exists" -ForegroundColor Yellow
    Write-Host "  3. Connection credentials in .env are correct" -ForegroundColor Yellow
    exit 1
}
Write-Host "✓ Database migrations completed successfully" -ForegroundColor Green

Write-Host ""
Write-Host "Step 4: Seeding database with sample data..." -ForegroundColor Yellow
npm run seed
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Database seeding failed" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Database seeded successfully" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✓ MySQL Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Your restaurant app is now using MySQL!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Run: npm run dev" -ForegroundColor White
Write-Host "  2. Visit: http://localhost:3000" -ForegroundColor White
Write-Host "  3. Login: manager@restaurant.com / admin123" -ForegroundColor White
Write-Host ""
Write-Host "To view your database:" -ForegroundColor Cyan
Write-Host "  npx prisma studio" -ForegroundColor White
Write-Host ""
