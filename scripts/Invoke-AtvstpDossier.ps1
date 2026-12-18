<#
.SYNOPSIS
    Điều phối chạy trọn bộ quy trình thẩm định hồ sơ ATVSTP Việt Nam.
.DESCRIPTION
    Thực thi lần lượt công cụ thẩm định nhãn & phân loại NĐ 15/2018 (Python),
    công cụ lập kế hoạch chỉ tiêu kiểm nghiệm (Node.js TypeScript) và
    công cụ kết xuất Bản tự công bố Mẫu số 01 chuẩn A4 NĐ 30/2020 (Node.js).
.PARAMETER InputPath
    Đường dẫn tới tệp JSON mô tả sản phẩm thực phẩm.
.PARAMETER OutputHtml
    Đường dẫn tệp HTML đầu ra cho Bản tự công bố Mẫu số 01.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$InputPath = "",

    [Parameter(Mandatory = $false)]
    [string]$OutputHtml = ""
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent $ScriptDir

if ([string]::IsNullOrWhiteSpace($InputPath)) {
    $InputPath = Join-Path $RepoRoot "templates\sample-food-product.json"
}
if ([string]::IsNullOrWhiteSpace($OutputHtml)) {
    $OutputHtml = Join-Path $RepoRoot "output\ban-tu-cong-bo-mau01.html"
}

$PythonExe = "C:\Users\DELL\AppData\Local\Programs\Python\Python312\python.exe"
if (-not (Test-Path $PythonExe)) {
    $PythonCmd = Get-Command python -ErrorAction SilentlyContinue
    if ($null -eq $PythonCmd) {
        throw "Không tìm thấy trình thông dịch Python."
    }
    $PythonExe = $PythonCmd.Source
}

Write-Host "[1/3] Thẩm định nhãn & phân loại hồ sơ (NĐ 15/2018 & NĐ 43/2017 - NĐ 111/2021)..."
& $PythonExe (Join-Path $ScriptDir "label_atvstp_auditor.py") --input $InputPath
if ($LASTEXITCODE -ne 0) {
    throw "Thẩm định nhãn/hồ sơ không đạt hoặc gặp lỗi (mã thoát: $LASTEXITCODE)."
}

Write-Host ""
Write-Host "[2/3] Lập kế hoạch chỉ tiêu kiểm nghiệm (QCVN)..."
& node (Join-Path $ScriptDir "testing_criteria_planner.ts") --input $InputPath
if ($LASTEXITCODE -ne 0) {
    throw "Lập kế hoạch chỉ tiêu kiểm nghiệm thất bại (mã thoát: $LASTEXITCODE)."
}

Write-Host ""
Write-Host "[3/3] Kết xuất Bản tự công bố sản phẩm Mẫu số 01 (HTML A4 NĐ 30/2020)..."
& node (Join-Path $ScriptDir "self_declaration_nd30.js") --input $InputPath --output $OutputHtml
if ($LASTEXITCODE -ne 0) {
    throw "Kết xuất Bản tự công bố Mẫu số 01 thất bại (mã thoát: $LASTEXITCODE)."
}
