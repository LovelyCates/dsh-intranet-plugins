[CmdletBinding(DefaultParameterSetName='List')]
param(
    [Parameter(ParameterSetName='List')][switch]$List,
    [Parameter(Mandatory,ParameterSetName='Named')][string[]]$Name,
    [Parameter(Mandatory,ParameterSetName='Category')][string]$Group,
    [Parameter(Mandatory,ParameterSetName='Everything')][switch]$All,
    [ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$Profile='web',
    [string]$StoreDir
)
$ErrorActionPreference='Stop'
$packageDir=Join-Path $PSScriptRoot 'packages'
$catalog=Get-Content -Raw -Encoding utf8 -LiteralPath (Join-Path $packageDir 'catalog.json') | ConvertFrom-Json
if ($PSCmdlet.ParameterSetName -eq 'List') {
    $catalog | Select-Object category,name,version,license
    return
}
$chosen=$catalog
if ($Name) {
    foreach ($requested in $Name) {
        if ($requested -cnotin $catalog.name) { throw "Unknown package: $requested" }
    }
    $chosen=@($catalog | Where-Object { $_.name -cin $Name })
} elseif ($Group) {
    $chosen=@($catalog | Where-Object category -eq $Group)
    if (!$chosen.Count) { throw "Unknown group '$Group'. Available groups: $(($catalog.category | Sort-Object -Unique) -join ', ')" }
}
$dsh=if ($env:OS -eq 'Windows_NT') {(Get-Command dsh.cmd -ErrorAction Stop).Source} else {(Get-Command dsh -ErrorAction Stop).Source}
$installedVersion=(& $dsh --version | Out-String).Trim()
if ($LASTEXITCODE) { throw 'Cannot read the installed DSH version.' }
if ($installedVersion -ne '0.2.2-rc.5') { Write-Warning "Verified on DSH 0.2.2-rc.5. Installed host: $installedVersion" }
[string[]]$archives=foreach ($p in $chosen) {
    if ([IO.Path]::GetFileName($p.archive) -cne $p.archive -or !$p.archive.EndsWith('.tgz')) { throw 'Invalid package path in catalog.' }
    $file=(Get-Item -LiteralPath (Join-Path $packageDir $p.archive)).FullName
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $file).Hash -ne $p.sha256) { throw "SHA-256 mismatch: $file" }
    $file
}
$arguments=@('plugin','--profile',$Profile,'add','--offline','--ignore-scripts','--config.auto-install-peers=false')
if ($StoreDir) { $arguments += "--store-dir=$([IO.Path]::GetFullPath($StoreDir))" }
# The Windows dsh.cmd shim passes arguments through cmd.exe (8191 characters).
# All hashes have already been checked. Re-running after a failed batch is safe.
$batch=@()
$length=0
foreach ($archive in $archives) {
    if ($batch.Count -and ($length + $archive.Length -gt 4500 -or $batch.Count -ge 18)) {
        & $dsh @arguments @batch
        if ($LASTEXITCODE) { throw "DSH plugin installation exited with code $LASTEXITCODE." }
        $batch=@()
        $length=0
    }
    $batch += $archive
    $length += $archive.Length + 3
}
if ($batch.Count) {
    & $dsh @arguments @batch
    if ($LASTEXITCODE) { throw "DSH plugin installation exited with code $LASTEXITCODE." }
}
