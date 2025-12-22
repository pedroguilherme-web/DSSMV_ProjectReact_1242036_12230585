param(
    [Parameter(Mandatory = $false)]
    [string]$NewPackage = "com.example.apoloplay"
)

$ErrorActionPreference = "Stop"

function PkgToPath([string]$pkg) {
    return ($pkg -replace "\.", "\")
}

$root = Get-Location
$androidDir = Join-Path $root "android"
$appDir = Join-Path $androidDir "app"
$javaDir = Join-Path $appDir "src\main\java"
$appGradle = Join-Path $appDir "build.gradle"

if (-not (Test-Path $androidDir)) { throw "Não existe pasta 'android' na raiz do projeto." }
if (-not (Test-Path $appDir)) { throw "Não existe pasta 'android/app'." }
if (-not (Test-Path $javaDir)) { throw "Não existe pasta 'android/app/src/main/java'." }
if (-not (Test-Path $appGradle)) { throw "Não existe 'android/app/build.gradle'." }

Write-Host "== Apoloplay Android Kotlin Package Fix ==" -ForegroundColor Cyan
Write-Host "Root: $root"
Write-Host "NewPackage: $NewPackage"
Write-Host ""

# 1) Encontrar Kotlin files do "teu" app (MainActivity/MainApplication)
$kotlinFiles = Get-ChildItem -Path $javaDir -Recurse -File -Filter "*.kt" |
        Where-Object { $_.Name -in @("MainActivity.kt", "MainApplication.kt") }

if ($kotlinFiles.Count -eq 0) {
    Write-Host "Não encontrei MainActivity.kt / MainApplication.kt em $javaDir" -ForegroundColor Yellow
} else {
    Write-Host "Kotlin files encontrados:" -ForegroundColor Green
    $kotlinFiles | ForEach-Object { Write-Host " - $($_.FullName)" }
}

# 2) Descobrir o package atual (do primeiro ficheiro que tenha 'package ...')
$oldPackage = $null
foreach ($f in $kotlinFiles) {
    $firstPkgLine = (Get-Content -Path $f.FullName -TotalCount 30) | Where-Object { $_ -match "^\s*package\s+([a-zA-Z0-9_.]+)\s*$" } | Select-Object -First 1
    if ($firstPkgLine) {
        $oldPackage = ($firstPkgLine -replace "^\s*package\s+", "").Trim()
        break
    }
}

if (-not $oldPackage) {
    Write-Host "Não consegui detetar package antigo. Vou só forçar o package nos ficheiros e mover para o novo path." -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "OldPackage detetado: $oldPackage" -ForegroundColor Green
}

# 3) Criar pasta destino e mover ficheiros
$newPath = Join-Path $javaDir (PkgToPath $NewPackage)
New-Item -ItemType Directory -Force -Path $newPath | Out-Null

foreach ($f in $kotlinFiles) {
    $dest = Join-Path $newPath $f.Name
    if ($f.FullName -ne $dest) {
        Write-Host "Mover: $($f.Name) -> $dest"
        Move-Item -Force -Path $f.FullName -Destination $dest
    }
}

# Recarregar lista (já movidos)
$kotlinFilesMoved = @()
foreach ($name in @("MainActivity.kt","MainApplication.kt")) {
    $p = Join-Path $newPath $name
    if (Test-Path $p) { $kotlinFilesMoved += Get-Item $p }
}

# 4) Atualizar package + imports BuildConfig dentro do Kotlin
foreach ($f in $kotlinFilesMoved) {
    $txt = Get-Content -Path $f.FullName -Raw

    # substituir "package ...." por NewPackage (independente do antigo)
    $txt = [regex]::Replace($txt, "^\s*package\s+[a-zA-Z0-9_.]+\s*$", "package $NewPackage", "Multiline")

    # remover import de BuildConfig (vai ficar no mesmo package)
    $txt = [regex]::Replace($txt, "^\s*import\s+.*\.BuildConfig\s*$", "", "Multiline")

    Set-Content -Path $f.FullName -Value $txt -Encoding UTF8
    Write-Host "Atualizado package/imports em: $($f.Name)"
}

# 5) Corrigir android/app/build.gradle:
#    - namespace & applicationId = NewPackage
#    - garantir minSdkVersion/targetSdkVersion/versionCode/versionName dentro defaultConfig
$gradleText = Get-Content -Path $appGradle -Raw

# namespace
$gradleText = [regex]::Replace(
        $gradleText,
        "(?m)^\s*namespace\s+['""][^'""]+['""]\s*$",
        "    namespace '$NewPackage'"
)

# applicationId
$gradleText = [regex]::Replace(
        $gradleText,
        "(?m)^\s*applicationId\s+['""][^'""]+['""]\s*$",
        "        applicationId '$NewPackage'"
)

# Se não existir namespace, adiciona perto do compileSdk (mínimo)
if ($gradleText -notmatch "(?m)^\s*namespace\s+") {
    $gradleText = [regex]::Replace(
            $gradleText,
            "(?m)^\s*compileSdk\s+rootProject\.ext\.compileSdkVersion\s*$",
            "    compileSdk rootProject.ext.compileSdkVersion`r`n`r`n    namespace '$NewPackage'"
    )
}

# Garantir defaultConfig tem minSdk/targetSdk/versionCode/versionName
if ($gradleText -match "defaultConfig\s*\{") {
    # inserir min/target/version após applicationId se não existirem
    if ($gradleText -notmatch "minSdkVersion\s+") {
        $gradleText = [regex]::Replace(
                $gradleText,
                "(defaultConfig\s*\{[^}]*applicationId\s+['""][^'""]+['""]\s*)",
                "`$1`r`n        minSdkVersion rootProject.ext.minSdkVersion"
        )
    }
    if ($gradleText -notmatch "targetSdkVersion\s+") {
        $gradleText = [regex]::Replace(
                $gradleText,
                "(defaultConfig\s*\{[^}]*applicationId\s+['""][^'""]+['""]\s*)",
                "`$1`r`n        targetSdkVersion rootProject.ext.targetSdkVersion"
        )
    }
    if ($gradleText -notmatch "versionCode\s+") {
        $gradleText = [regex]::Replace(
                $gradleText,
                "(defaultConfig\s*\{)",
                "`$1`r`n        versionCode 1"
        )
    }
    if ($gradleText -notmatch "versionName\s+") {
        $gradleText = [regex]::Replace(
                $gradleText,
                "(defaultConfig\s*\{)",
                "`$1`r`n        versionName ""1.0.0"""
        )
    }
} else {
    Write-Host "ATENÇÃO: não encontrei 'defaultConfig { }' no android/app/build.gradle" -ForegroundColor Yellow
}

Set-Content -Path $appGradle -Value $gradleText -Encoding UTF8
Write-Host "Atualizado android/app/build.gradle (namespace/applicationId/minSdk/targetSdk/etc)" -ForegroundColor Green

Write-Host ""
Write-Host "Feito. Agora corre:" -ForegroundColor Cyan
Write-Host "  cd android"
Write-Host "  .\gradlew --stop"
Write-Host "  rmdir /s /q .gradle  2>$null"
Write-Host "  rmdir /s /q app\.cxx 2>$null"
Write-Host "  .\gradlew clean"
Write-Host "  cd .."
Write-Host "  npx expo run:android"
