[CmdletBinding()]
param(
  [string] $BackupRoot = "O:\Backups\Habitat-Agent-Config",
  [string] $RepoRoot = "C:\The Habitat",
  [int] $KeepArchives = 14,
  [switch] $InstallTask,
  [string] $At = "04:15"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

<#
  Backs up MartServ102 untracked agent, DNS, update-workflow, and game-server
  configuration files into an Administrators/SYSTEM-only encrypted/protected
  archive folder on O:. Treat output archives as secret material.
#>

if (-not ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  throw "Run backup-agent-config.ps1 from an elevated PowerShell session."
}

if ($InstallTask) {
  $scriptPath = $PSCommandPath
  $action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"$scriptPath`" -BackupRoot `"$BackupRoot`" -RepoRoot `"$RepoRoot`" -KeepArchives $KeepArchives"
  $trigger = New-ScheduledTaskTrigger -Daily -At $At
  $principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
  $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 15)
  Register-ScheduledTask -TaskPath "\Habitat\" -TaskName "Habitat Agent Config Backup" -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
  Write-Output "Registered scheduled task \Habitat\Habitat Agent Config Backup daily at $At."
}

New-Item -ItemType Directory -Force -Path $BackupRoot | Out-Null

# Lock backup directory ACLs to Administrators and SYSTEM only (disable inheritance).
$acl = New-Object System.Security.AccessControl.DirectorySecurity
$acl.SetAccessRuleProtection($true, $false)
$inherit = [System.Security.AccessControl.InheritanceFlags]::ContainerInherit -bor [System.Security.AccessControl.InheritanceFlags]::ObjectInherit
$none = [System.Security.AccessControl.PropagationFlags]::None
$allow = [System.Security.AccessControl.AccessControlType]::Allow
$acl.AddAccessRule((New-Object System.Security.AccessControl.FileSystemAccessRule("BUILTIN\Administrators", "FullControl", $inherit, $none, $allow)))
$acl.AddAccessRule((New-Object System.Security.AccessControl.FileSystemAccessRule("NT AUTHORITY\SYSTEM", "FullControl", $inherit, $none, $allow)))
Set-Acl -LiteralPath $BackupRoot -AclObject $acl

$stamp = (Get-Date).ToString("yyyyMMdd-HHmmss")
$stage = Join-Path $env:TEMP "habitat-agent-config-stage-$stamp"
$zipPath = Join-Path $BackupRoot "agent-config-$stamp.zip"

$sources = @(
  @{ Path = (Join-Path $RepoRoot "apps\agent\.env"); Target = "agent\.env" },
  @{ Path = (Join-Path $RepoRoot "apps\agent\agent.config.json"); Target = "agent\agent.config.json" },
  @{ Path = (Join-Path $RepoRoot "apps\agent\game-services.json"); Target = "agent\game-services.json" },
  @{ Path = (Join-Path $RepoRoot "apps\agent\HabitatAgent.xml"); Target = "agent\HabitatAgent.xml" },
  @{ Path = "C:\ProgramData\The Habitat\player-dns\config.json"; Target = "programdata\player-dns\config.json" },
  @{ Path = "C:\7daysserver\serverconfig.xml"; Target = "games\7-days-to-die\serverconfig.xml" },
  @{ Path = "C:\steamcmd\palworld_server\Pal\Saved\Config\WindowsServer\PalWorldSettings.ini"; Target = "games\palworld\PalWorldSettings.ini" },
  @{ Path = "C:\Enshrouded\enshrouded_server.json"; Target = "games\enshrouded\enshrouded_server.json" }
)

New-Item -ItemType Directory -Force -Path $stage | Out-Null
$copied = 0
try {
  foreach ($entry in $sources) {
    if (Test-Path -LiteralPath $entry.Path) {
      $dest = Join-Path $stage $entry.Target
      New-Item -ItemType Directory -Force -Path (Split-Path $dest -Parent) | Out-Null
      Copy-Item -LiteralPath $entry.Path -Destination $dest -Force
      $copied++
    }
  }

  $gameServicesRoot = Join-Path $RepoRoot "apps\agent\game-services"
  if (Test-Path -LiteralPath $gameServicesRoot) {
    Get-ChildItem -LiteralPath $gameServicesRoot -Filter "*.xml" -Recurse -File | ForEach-Object {
      $rel = $_.FullName.Substring($gameServicesRoot.Length).TrimStart("\")
      $dest = Join-Path $stage (Join-Path "agent\game-services" $rel)
      New-Item -ItemType Directory -Force -Path (Split-Path $dest -Parent) | Out-Null
      Copy-Item -LiteralPath $_.FullName -Destination $dest -Force
      $copied++
    }
  }

  $updatesRoot = "C:\ProgramData\The Habitat\game-updates"
  if (Test-Path -LiteralPath $updatesRoot) {
    Get-ChildItem -LiteralPath $updatesRoot -Filter "config.json" -Recurse -File | ForEach-Object {
      $rel = $_.FullName.Substring($updatesRoot.Length).TrimStart("\")
      $dest = Join-Path $stage (Join-Path "programdata\game-updates" $rel)
      New-Item -ItemType Directory -Force -Path (Split-Path $dest -Parent) | Out-Null
      Copy-Item -LiteralPath $_.FullName -Destination $dest -Force
      $copied++
    }
  }

  foreach ($pzDir in @(
    @{ Path = "C:\Windows\System32\config\systemprofile\Zomboid\Server"; Target = "games\project-zomboid\systemprofile" },
    @{ Path = "C:\Users\administrator.MARTINOBEAR\Zomboid\Server"; Target = "games\project-zomboid\administrator" }
  )) {
    if (Test-Path -LiteralPath $pzDir.Path) {
      Get-ChildItem -LiteralPath $pzDir.Path -File | ForEach-Object {
        $dest = Join-Path $stage (Join-Path $pzDir.Target $_.Name)
        New-Item -ItemType Directory -Force -Path (Split-Path $dest -Parent) | Out-Null
        Copy-Item -LiteralPath $_.FullName -Destination $dest -Force
        $copied++
      }
    }
  }

  if ($copied -eq 0) { throw "No MartServ102 configuration files were found to archive." }
  Compress-Archive -Path (Join-Path $stage "*") -DestinationPath $zipPath -Force
} finally {
  Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue
}

$zipInfo = Get-Item -LiteralPath $zipPath
if ($zipInfo.Length -le 0) { throw "Archive was created empty: $zipPath" }

$summary = [ordered]@{
  status = "ok"
  completedAt = (Get-Date).ToUniversalTime().ToString("o")
  archive = $zipInfo.Name
  bytes = $zipInfo.Length
  filesCaptured = $copied
}
$summary | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $BackupRoot "latest.json") -Encoding UTF8

$stale = Get-ChildItem -LiteralPath $BackupRoot -Filter "agent-config-*.zip" -File |
  Sort-Object Name -Descending |
  Select-Object -Skip $KeepArchives
foreach ($old in $stale) {
  Remove-Item -LiteralPath $old.FullName -Force
}

Write-Output "Backed up $copied config files ($($zipInfo.Length) bytes) to $zipPath"
