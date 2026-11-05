# Compatibilidade com o comando anterior; use gerar-deploy.ps1 em novos fluxos.
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$Versao
)
$ErrorActionPreference = 'Stop'
& (Join-Path $PSScriptRoot 'gerar-deploy.ps1') -Versao $Versao
