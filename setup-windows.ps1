param(
    [switch]$AutoInstall
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

Set-Location -Path $PSScriptRoot

function Write-Step {
    param([string]$Message)
    Write-Host "`n==> $Message" -ForegroundColor Cyan
}

function Write-Ok {
    param([string]$Message)
    Write-Host "[OK] $Message" -ForegroundColor Green
}

function Write-Warn {
    param([string]$Message)
    Write-Host "[CẢNH BÁO] $Message" -ForegroundColor Yellow
}

function Refresh-SessionPath {
    $machinePath = [Environment]::GetEnvironmentVariable("Path", "Machine")
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    $parts = @()
    if ($machinePath) { $parts += $machinePath }
    if ($userPath) { $parts += $userPath }
    if ($parts.Count -gt 0) {
        $env:Path = ($parts -join ";")
    }
}

function Test-GitReady {
    $cmd = Get-Command git -ErrorAction SilentlyContinue
    if (-not $cmd) { return $null }
    $out = & git --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        return ($out | Out-String).Trim()
    }
    return $null
}

function Test-NodeReady {
    $cmd = Get-Command node -ErrorAction SilentlyContinue
    if (-not $cmd) { return $null }
    $out = (& node -v 2>&1 | Out-String).Trim()
    if ($LASTEXITCODE -eq 0 -and $out -match '^v(\d+)\.') {
        $major = [int]$Matches[1]
        if ($major -ge 20) {
            return $out
        }
        Write-Warn "Phát hiện Node.js $out (< v20). Dự án yêu cầu Node.js >= 20 LTS."
        return $null
    }
    return $null
}

function Find-Python3Command {
    $pyLauncher = Get-Command py -ErrorAction SilentlyContinue
    if ($pyLauncher) {
        try {
            $out = (& py -3 --version 2>&1 | Out-String).Trim()
            if ($LASTEXITCODE -eq 0 -and $out -match 'Python 3\.') {
                return @{
                    Exe     = "py"
                    Prefix  = @("-3")
                    Version = $out
                }
            }
        } catch {
            # Ignore and try python directly
        }
    }

    $pythonCmd = Get-Command python -ErrorAction SilentlyContinue
    if ($pythonCmd) {
        try {
            $out = (& python --version 2>&1 | Out-String).Trim()
            if ($LASTEXITCODE -eq 0 -and $out -match 'Python 3\.') {
                return @{
                    Exe     = "python"
                    Prefix  = @()
                    Version = $out
                }
            }
        } catch {
            # Ignore Windows Store stub error
        }
    }

    return $null
}

function Test-FfmpegReady {
    $cmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
    if (-not $cmd) { return $null }
    $out = & ffmpeg -version 2>&1
    if ($LASTEXITCODE -eq 0) {
        $firstLine = ($out | Select-Object -First 1 | Out-String).Trim()
        return $firstLine
    }
    return $null
}

function Install-WithWinget {
    param(
        [string]$DisplayName,
        [string]$WingetId
    )

    $wingetCmd = Get-Command winget -ErrorAction SilentlyContinue
    if (-not $wingetCmd) {
        Write-Warn "Không tìm thấy 'winget'. Vui lòng tự cài đặt $DisplayName (mã winget: $WingetId)."
        return $false
    }

    $shouldInstall = $false
    if ($AutoInstall) {
        $shouldInstall = $true
    } else {
        $answer = Read-Host "Thiếu hoặc chưa đạt yêu cầu: $DisplayName. Tự động cài qua winget ($WingetId)? [Y/n]"
        if ([string]::IsNullOrWhiteSpace($answer) -or $answer -match '^(y|yes)$') {
            $shouldInstall = $true
        }
    }

    if (-not $shouldInstall) {
        Write-Warn "Bạn đã bỏ qua cài đặt tự động $DisplayName. Lệnh cài thủ công: winget install --id $WingetId -e"
        return $false
    }

    Write-Host "Đang cài đặt $DisplayName qua winget..." -ForegroundColor Cyan
    & winget install --id $WingetId -e --accept-source-agreements --accept-package-agreements
    if ($LASTEXITCODE -ne 0) {
        Write-Warn "Cài đặt $DisplayName qua winget không thành công (mã thoát $LASTEXITCODE). Lệnh thủ công: winget install --id $WingetId -e"
        return $false
    }
    return $true
}

Write-Host "=====================================================" -ForegroundColor Magenta
Write-Host "  Course Video Factory - Thiết lập môi trường Windows " -ForegroundColor Magenta
Write-Host "=====================================================" -ForegroundColor Magenta

# 1. Mở quyền chạy script PowerShell cho người dùng hiện tại
Write-Step "1/5 Cấu hình ExecutionPolicy (CurrentUser -> RemoteSigned)"
try {
    Set-ExecutionPolicy -Scope CurrentUser RemoteSigned -Force
    Write-Ok "Đã đặt ExecutionPolicy = RemoteSigned cho CurrentUser."
} catch {
    Write-Warn "Không thể thay đổi ExecutionPolicy tự động (có thể do Group Policy): $($_.Exception.Message)"
}

# 2. Kiểm tra công cụ hệ thống: Git, Node.js (>=20), Python 3, FFmpeg
Write-Step "2/5 Kiểm tra Git, Node.js (>= 20), Python 3 và FFmpeg"
$installedAny = $false

$gitVer = Test-GitReady
if ($gitVer) {
    Write-Ok "Git: $gitVer"
} else {
    if (Install-WithWinget -DisplayName "Git" -WingetId "Git.Git") { $installedAny = $true }
}

$nodeVer = Test-NodeReady
if ($nodeVer) {
    Write-Ok "Node.js: $nodeVer"
} else {
    if (Install-WithWinget -DisplayName "Node.js LTS (>= 20)" -WingetId "OpenJS.NodeJS.LTS") { $installedAny = $true }
}

$pyInfo = Find-Python3Command
if ($pyInfo) {
    Write-Ok "Python: $($pyInfo.Version) ($($pyInfo.Exe))"
} else {
    if (Install-WithWinget -DisplayName "Python 3.12" -WingetId "Python.Python.3.12") { $installedAny = $true }
}

$ffmpegVer = Test-FfmpegReady
if ($ffmpegVer) {
    Write-Ok "FFmpeg: $ffmpegVer"
} else {
    if (Install-WithWinget -DisplayName "FFmpeg" -WingetId "Gyan.FFmpeg") { $installedAny = $true }
}

if ($installedAny) {
    Refresh-SessionPath
    $gitVer = Test-GitReady
    $nodeVer = Test-NodeReady
    $pyInfo = Find-Python3Command
    $ffmpegVer = Test-FfmpegReady
}

if (-not $nodeVer) {
    Write-Host "`n[LỖI] Chưa nhận diện được Node.js >= 20 trong phiên PowerShell hiện tại." -ForegroundColor Red
    Write-Host "Nếu bạn vừa cài Node.js xong, hãy ĐÓNG và MỞ LẠI PowerShell rồi chạy lại .\setup-windows.ps1" -ForegroundColor Yellow
    exit 1
}

if (-not $pyInfo) {
    Write-Host "`n[LỖI] Chưa nhận diện được Python 3 trong phiên PowerShell hiện tại." -ForegroundColor Red
    Write-Host "Nếu bạn vừa cài Python xong, hãy ĐÓNG và MỞ LẠI PowerShell rồi chạy lại .\setup-windows.ps1" -ForegroundColor Yellow
    exit 1
}

if (-not $gitVer) {
    Write-Warn "Git chưa khả dụng trong PATH hiện tại (nếu vừa cài, hãy mở lại PowerShell sau khi hoàn tất)."
}
if (-not $ffmpegVer) {
    Write-Warn "FFmpeg chưa khả dụng trong PATH hiện tại. Remotion cần FFmpeg hoặc hãy mở lại PowerShell nếu bạn vừa cài."
}

# Đảm bảo tồn tại các thư mục làm việc chuẩn
foreach ($dir in @("inputs", "runs", "public\bgm")) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
}

# 3. Cài đặt dependencies Node.js
Write-Step "3/5 Cài đặt gói Node.js (npm ci -> fallback npm install)"
if (Test-Path "package-lock.json") {
    & npm ci
    if ($LASTEXITCODE -ne 0) {
        Write-Warn "npm ci thất bại (mã thoát $LASTEXITCODE), chuyển sang npm install..."
        & npm install
        if ($LASTEXITCODE -ne 0) {
            throw "npm install thất bại với mã thoát $LASTEXITCODE."
        }
    }
} else {
    & npm install
    if ($LASTEXITCODE -ne 0) {
        throw "npm install thất bại với mã thoát $LASTEXITCODE."
    }
}
Write-Ok "Đã cài xong dependencies Node.js."

# 4. Tạo .venv và cài requirements.txt
Write-Step "4/5 Thiết lập môi trường Python (.venv) và cài requirements.txt"
$venvPython = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"
if (-not (Test-Path $venvPython)) {
    $venvArgs = @()
    $venvArgs += $pyInfo.Prefix
    $venvArgs += @("-m", "venv", ".venv")
    & $pyInfo.Exe @venvArgs
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $venvPython)) {
        throw "Không thể tạo Python virtual environment tại .venv."
    }
    Write-Ok "Đã tạo .venv bằng $($pyInfo.Exe)."
} else {
    Write-Ok "Đã có sẵn .venv."
}

& $venvPython -m pip install --upgrade pip --disable-pip-version-check
if ($LASTEXITCODE -ne 0) {
    Write-Warn "Không thể nâng cấp pip (tiếp tục cài requirements.txt)..."
}

& $venvPython -m pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) {
    throw "pip install -r requirements.txt thất bại với mã thoát $LASTEXITCODE."
}
Write-Ok "Đã cài xong các thư viện Python trong requirements.txt."

# 5. Kiểm tra cuối cùng (npm run lint + import Python)
Write-Step "5/5 Chạy kiểm tra cuối cùng (npm run lint & Python imports)"
& npm run lint
if ($LASTEXITCODE -ne 0) {
    throw "Kiểm tra npm run lint thất bại với mã thoát $LASTEXITCODE."
}
Write-Ok "npm run lint đạt 0 lỗi."

& $venvPython -c "import pymupdf, pptx, docx, nbformat, edge_tts, jsonschema, PIL; print('Python imports OK')"
if ($LASTEXITCODE -ne 0) {
    throw "Kiểm tra import Python thất bại với mã thoát $LASTEXITCODE."
}
Write-Ok "Tất cả thư viện Python import thành công."

Write-Host "`n=====================================================" -ForegroundColor Green
Write-Host "  SAN SANG! Dự án đã sẵn sàng mở trên Google Antigravity" -ForegroundColor Green
Write-Host "=====================================================" -ForegroundColor Green
Write-Host "Các bước tiếp theo:" -ForegroundColor White
Write-Host "  1. Mở thư mục '$PSScriptRoot' bằng Google Antigravity." -ForegroundColor Gray
Write-Host "  2. Đặt file bài giảng (.pdf, .pptx, .docx, .md, .ipynb) vào thư mục inputs/." -ForegroundColor Gray
Write-Host "  3. Chạy một trong 3 chế độ:" -ForegroundColor Gray
Write-Host "     - /make-video @inputs/<ten-file> --mode slide-by-slide" -ForegroundColor Gray
Write-Host "     - /make-video @inputs/<ten-file> --mode lecture" -ForegroundColor Gray
Write-Host "     - /make-video @inputs/<ten-file> --mode summary" -ForegroundColor Gray
