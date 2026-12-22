param()
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$encoding = New-Object System.Text.UTF8Encoding($false)
$pages = @(Get-Item -LiteralPath (Join-Path $projectRoot 'index.html')) + @(Get-ChildItem -LiteralPath (Join-Path $projectRoot 'pages') -Filter '*.html' -Recurse)
$components = @{ header = 'header.html'; footer = 'footer.html'; cookies = 'cookieconsentbanner.html'; whatsapp = 'whatsappbutton.html'; scrolltop = 'scrolltotop.html' }
foreach ($name in @('services', 'about', 'locations', 'pricing', 'testimonials', 'instagram', 'blog', 'faq', 'contact')) {
    $components[$name] = "$name.html"
}
foreach ($page in $pages) {
    $relative = $page.FullName.Substring($projectRoot.Length + 1)
    $depth = ($relative -split '[\\/]').Count - 1
    $prefix = '../' * $depth
    $content = [IO.File]::ReadAllText($page.FullName, [Text.Encoding]::UTF8)
    foreach ($name in $components.Keys) {
        $source = [IO.File]::ReadAllText((Join-Path $projectRoot ('components/' + $components[$name])), [Text.Encoding]::UTF8)
        $source = [regex]::Replace($source, '(href|src)="(?!(?:https?:|mailto:|tel:|#|/))([^"]+)"', [System.Text.RegularExpressions.MatchEvaluator]{ param($match) $match.Groups[1].Value + '="' + $prefix + $match.Groups[2].Value + '"' })
        $source = [regex]::Replace($source, 'srcset="([^"]+)"', [System.Text.RegularExpressions.MatchEvaluator]{
            param($match)
            $candidates = foreach ($candidate in ($match.Groups[1].Value -split ',\s*')) {
                if ($candidate -match '^(?:[a-z]+:|/)') { $candidate }
                else { $prefix + $candidate }
            }
            'srcset="' + ($candidates -join ', ') + '"'
        })
        $pattern = '(?s)<!-- component:' + $name + ':start -->.*?<!-- component:' + $name + ':end -->'
        $replacement = "<!-- component:${name}:start -->`n$source`n<!-- component:${name}:end -->"
        $content = [regex]::Replace($content, $pattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($match) $replacement })
    }
    [IO.File]::WriteAllText($page.FullName, $content, $encoding)
}
Write-Host "Componentes sincronizados em $($pages.Count) paginas."
