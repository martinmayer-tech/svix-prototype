# Tests for feature 0000638-refuse-boot-file-link, req-001:
# setup.ps1 refuses a link at the boot file path, for the regenerate write
# and the override append. Keep this file ASCII.

. (Join-Path $PSScriptRoot 'helpers\assert.ps1')
. (Join-Path $PSScriptRoot 'helpers\setup-workspace.ps1')

function New-TestLink {
    param([string]$Path, [string]$Target)
    try {
        New-Item -ItemType SymbolicLink -Path $Path -Target $Target -ErrorAction Stop | Out-Null
        return $true
    }
    catch { return $false }
}
function Add-Override {
    param([string]$Workspace)
    $dir = Join-Path $Workspace 'ravintio-overrides/instructions'
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
    [System.IO.File]::WriteAllText((Join-Path $dir 'custom-001-test.md'), 'override text for the boot file')
}

try {

$claudeLine = '  ! Refused: CLAUDE.md is a link, boot file not written'
$agentsLine = '  ! Refused: AGENTS.md is a link, boot file not written'

Write-Host ""
Write-Host "=== req-001 AC-1: a link at CLAUDE.md ==="

$ws = New-SetupWorkspace
$victim = Join-Path $ws 'victim.txt'
[System.IO.File]::WriteAllText($victim, 'victim content')
if (New-TestLink (Join-Path $ws 'CLAUDE.md') $victim) {
    $run = Invoke-Setup $ws @('claude-code')
    Assert-Equal 0 $run.Code "req-001 AC-1: setup exits 0"
    Assert-Equal 'victim content' ([System.IO.File]::ReadAllText($victim)) "req-001 AC-1: the target keeps its bytes"
    Assert-Contains $claudeLine $run.Output "req-001 AC-1: the fixed line is printed"
}
else { Write-Host "  SKIP: cannot create a symbolic link on this host" }
Remove-SetupWorkspace $ws

Write-Host ""
Write-Host "=== req-001 AC-1: a link at AGENTS.md with an override ==="

$ws = New-SetupWorkspace
Remove-Item -LiteralPath (Join-Path $ws '.claude') -Recurse -Force
Add-Override $ws
$victim = Join-Path $ws 'victim.txt'
[System.IO.File]::WriteAllText($victim, 'victim content')
if (New-TestLink (Join-Path $ws 'AGENTS.md') $victim) {
    $run = Invoke-Setup $ws @('codex')
    Assert-Equal 0 $run.Code "req-001 AC-1: codex setup exits 0"
    Assert-Equal 'victim content' ([System.IO.File]::ReadAllText($victim)) "req-001 AC-1: codex target keeps its bytes, no override appended"
    Assert-Contains $agentsLine $run.Output "req-001 AC-1: the AGENTS.md fixed line is printed"
    Assert-Contains '  ! Refused: AGENTS.md is a link, writing section not installed' $run.Output "req-001 AC-1: the 0000551 line stays"
}
else { Write-Host "  SKIP: cannot create a symbolic link on this host" }
Remove-SetupWorkspace $ws

Write-Host ""
Write-Host "=== req-001 AC-2: a broken link with an override ==="

$ws = New-SetupWorkspace
Add-Override $ws
$missing = Join-Path $ws 'missing-target.txt'
if (New-TestLink (Join-Path $ws 'CLAUDE.md') $missing) {
    $run = Invoke-Setup $ws @('claude-code')
    Assert-Equal 0 $run.Code "req-001 AC-2: setup exits 0"
    Assert-True (-not (Test-Path -LiteralPath $missing)) "req-001 AC-2: setup creates no link target"
    Assert-Contains $claudeLine $run.Output "req-001 AC-2: the fixed line is printed"
}
else { Write-Host "  SKIP: cannot create a symbolic link on this host" }
Remove-SetupWorkspace $ws

Write-Host ""
Write-Host "=== req-001 AC-3: no link, the install is unchanged ==="

$ws = New-SetupWorkspace
Add-Override $ws
$run = Invoke-Setup $ws @('claude-code')
Assert-Equal 0 $run.Code "req-001 AC-3: setup exits 0"
$text = [System.IO.File]::ReadAllText((Join-Path $ws 'CLAUDE.md'))
Assert-True ($text.Contains('override text for the boot file')) "req-001 AC-3: the override is appended"
Assert-True (-not $run.Output.Contains('boot file not written')) "req-001 AC-3: no refusal line"
Remove-SetupWorkspace $ws

}
finally { Remove-AllWorkspaces }

Complete-Suite
