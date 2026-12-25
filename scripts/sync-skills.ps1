[CmdletBinding()]
param([switch]$WhatIf)

$message = 'AAPB 2 no longer distributes skills. Use a 1.x checkout to manage a 1.x installation. No files changed.'
if (-not $WhatIf) { throw $message }
Write-Output $message
