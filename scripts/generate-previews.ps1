$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$Root = Split-Path -Parent $PSScriptRoot
Push-Location $Root
try {
    function Get-ThemeValue($Object, [string]$Name, $Fallback) {
        $Property = $Object.PSObject.Properties[$Name]
        if ($null -ne $Property) { return $Property.Value }
        return $Fallback
    }

    function Get-ThemeColor([string]$Hex, [System.Drawing.Color]$BaseColor) {
        if ([string]::IsNullOrWhiteSpace($Hex)) { return $BaseColor }
        $Value = $Hex.TrimStart("#")
        if ($Value.Length -eq 3) {
            $Value = ($Value[0].ToString() * 2) + ($Value[1].ToString() * 2) + ($Value[2].ToString() * 2)
        }
        if ($Value.Length -lt 6 -or $Value -notmatch "^[0-9A-Fa-f]+$") { return $BaseColor }

        $R = [Convert]::ToInt32($Value.Substring(0, 2), 16)
        $G = [Convert]::ToInt32($Value.Substring(2, 2), 16)
        $B = [Convert]::ToInt32($Value.Substring(4, 2), 16)
        if ($Value.Length -ge 8) {
            $A = [Convert]::ToInt32($Value.Substring(6, 2), 16)
            $R = [int](($R * $A + $BaseColor.R * (255 - $A)) / 255)
            $G = [int](($G * $A + $BaseColor.G * (255 - $A)) / 255)
            $B = [int](($B * $A + $BaseColor.B * (255 - $A)) / 255)
        }
        return [System.Drawing.Color]::FromArgb($R, $G, $B)
    }

    function New-Brush([System.Drawing.Color]$Color) {
        return [System.Drawing.SolidBrush]::new($Color)
    }

    function Fill-Rect($Graphics, [float]$X, [float]$Y, [float]$Width, [float]$Height, [System.Drawing.Color]$Color) {
        $Brush = New-Brush $Color
        $Graphics.FillRectangle($Brush, $X, $Y, $Width, $Height)
        $Brush.Dispose()
    }

    function Draw-Text($Graphics, [string]$Text, [System.Drawing.Font]$Font, [System.Drawing.Color]$Color, [float]$X, [float]$Y) {
        $Brush = New-Brush $Color
        $Graphics.DrawString($Text, $Font, $Brush, $X, $Y)
        $Brush.Dispose()
    }

    function Get-TokenColor($Data, [string]$Pattern, [string]$Fallback) {
        foreach ($Rule in $Data.tokenColors) {
            if ($Rule.scope -is [array]) { $Scope = $Rule.scope -join " " }
            else { $Scope = [string]$Rule.scope }
            $Search = [string]$Rule.name + " " + $Scope
            if ($Search -match $Pattern -and $Rule.settings.foreground) {
                return [string]$Rule.settings.foreground
            }
        }
        return $Fallback
    }

    function Draw-CodeLine($Graphics, [string]$Text, [System.Drawing.Font]$Font, [float]$StartX, [float]$Y, $Palette, [System.Drawing.Color]$EditorBg) {
        $Pattern = '"(?:\\.|[^"])*"|//.*|\b[\w$]+\b|\s+|.'
        $X = $StartX
        foreach ($Match in [regex]::Matches($Text, $Pattern)) {
            $Part = $Match.Value
            $Hex = $Palette.foreground
            if ($Part -match "^//") { $Hex = $Palette.comment }
            elseif ($Part.StartsWith('"')) { $Hex = $Palette.string }
            elseif ($Part -match "^\d") { $Hex = $Palette.number }
            elseif ($Part -match "^(import|from|type|const|export|function|return)$") { $Hex = $Palette.keyword }
            elseif ($Part -match "^(Palette|string)$") { $Hex = $Palette.type }
            elseif ($Part -match "^(mix|soften)$") { $Hex = $Palette.function }
            elseif ($Part -match "^(name|background|accent)$") { $Hex = $Palette.property }

            $Brush = New-Brush (Get-ThemeColor $Hex $EditorBg)
            $Graphics.DrawString($Part, $Font, $Brush, $X, $Y)
            $Brush.Dispose()
            $X += [float]$Graphics.MeasureString($Part, $Font).Width
        }
    }

    $Manifest = Get-Content "package.json" -Raw | ConvertFrom-Json
    foreach ($Entry in $Manifest.contributes.themes) {
        $FileName = [IO.Path]::GetFileName([string]$Entry.path)
        $Data = Get-Content (Join-Path "themes" $FileName) -Raw | ConvertFrom-Json
        $C = $Data.colors
        $EditorBg = Get-ThemeColor (Get-ThemeValue $C "editor.background" "#202032") ([System.Drawing.Color]::FromArgb(32, 32, 50))
        $EditorFg = Get-ThemeColor (Get-ThemeValue $C "editor.foreground" "#E8E4F0") $EditorBg
        $SideBg = Get-ThemeColor (Get-ThemeValue $C "sideBar.background" "#202032") $EditorBg
        $ActivityBg = Get-ThemeColor (Get-ThemeValue $C "activityBar.background" "#202032") $EditorBg
        $TitleBg = Get-ThemeColor (Get-ThemeValue $C "titleBar.activeBackground" "#202032") $EditorBg
        $TitleFg = Get-ThemeColor (Get-ThemeValue $C "titleBar.activeForeground" "#E8E4F0") $EditorFg
        $SideFg = Get-ThemeColor (Get-ThemeValue $C "sideBar.foreground" "#E8E4F0") $EditorFg
        $SideTitleFg = Get-ThemeColor (Get-ThemeValue $C "sideBarTitle.foreground" "#E8E4F0") $SideFg
        $ActivityFg = Get-ThemeColor (Get-ThemeValue $C "activityBar.foreground" "#E8E4F0") $EditorFg
        $TabsBg = Get-ThemeColor (Get-ThemeValue $C "editorGroupHeader.tabsBackground" "#202032") $EditorBg
        $TabBg = Get-ThemeColor (Get-ThemeValue $C "tab.activeBackground" "#202032") $EditorBg
        $TabFg = Get-ThemeColor (Get-ThemeValue $C "tab.activeForeground" "#E8E4F0") $EditorFg
        $TabInactiveFg = Get-ThemeColor (Get-ThemeValue $C "tab.inactiveForeground" "#9090A8") $SideFg
        $Accent = Get-ThemeColor (Get-ThemeValue $C "editorCursor.foreground" "#9D7DFF") $EditorFg
        $SelectionBg = Get-ThemeColor (Get-ThemeValue $C "list.activeSelectionBackground" "#404060") $SideBg
        $SelectionFg = Get-ThemeColor (Get-ThemeValue $C "list.activeSelectionForeground" "#E8E4F0") $EditorFg
        $LineHighlight = Get-ThemeColor (Get-ThemeValue $C "editor.lineHighlightBackground" "#202032") $EditorBg
        $StatusBg = Get-ThemeColor (Get-ThemeValue $C "statusBar.background" "#202032") $EditorBg
        $StatusFg = Get-ThemeColor (Get-ThemeValue $C "statusBar.foreground" "#E8E4F0") $EditorFg
        $Fallback = [string](Get-ThemeValue $C "editor.foreground" "#E8E4F0")
        $Palette = @{
            foreground = $Fallback
            keyword = Get-TokenColor $Data "keyword|storage" $Fallback
            string = Get-TokenColor $Data "string" $Fallback
            function = Get-TokenColor $Data "function|method" $Fallback
            type = Get-TokenColor $Data "entity|class|type" $Fallback
            number = Get-TokenColor $Data "constant.numeric|number|constant" $Fallback
            comment = Get-TokenColor $Data "comment" $Fallback
            property = Get-TokenColor $Data "property" $Fallback
        }

        $BackgroundHex = [string](Get-ThemeValue $C "editor.background" "#202032")
        $AccentHex = [string](Get-ThemeValue $C "button.background" "#9D7DFF")
        $CodeLines = @(
            'import { mix } from "./color";',
            "",
            "type Palette = {",
            "  name: string;",
            "  background: string;",
            "  accent: string;",
            "};",
            "",
            "const palette: Palette = {",
            ('  name: "' + $Data.name + '",'),
            ('  background: "' + $BackgroundHex + '",'),
            ('  accent: "' + $AccentHex + '",'),
            "};",
            "",
            "export function soften(hex: string) {",
            "  return mix(hex, palette.background, 0.08);",
            "}",
            "",
            "// Calm colors. Clear code."
        )

        $Bitmap = [System.Drawing.Bitmap]::new(1600, 900, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $Graphics = [System.Drawing.Graphics]::FromImage($Bitmap)
        $Graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
        $Graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
        $FontUi = [System.Drawing.Font]::new("Segoe UI", 14, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
        $FontSmall = [System.Drawing.Font]::new("Segoe UI", 12, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
        $FontBold = [System.Drawing.Font]::new("Segoe UI", 13, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
        $FontCode = [System.Drawing.Font]::new("Consolas", 18, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
        $FontGlyph = [System.Drawing.Font]::new("Segoe UI Symbol", 23, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)

        Fill-Rect $Graphics 0 0 1600 900 $EditorBg
        Fill-Rect $Graphics 0 0 1600 42 $TitleBg
        Fill-Rect $Graphics 0 42 1600 42 $TabsBg
        Fill-Rect $Graphics 0 84 54 784 $ActivityBg
        Fill-Rect $Graphics 54 84 266 784 $SideBg
        Fill-Rect $Graphics 320 84 1280 784 $EditorBg
        Fill-Rect $Graphics 320 84 1280 36 $TabBg
        Fill-Rect $Graphics 320 84 215 36 $TabBg
        Fill-Rect $Graphics 320 84 215 3 $Accent

        $Border = Get-ThemeColor (Get-ThemeValue $C "sideBar.border" "#505060") $SideBg
        $Pen = [System.Drawing.Pen]::new($Border, 1)
        $Graphics.DrawLine($Pen, 320, 84, 320, 868)
        $Graphics.DrawLine($Pen, 54, 84, 54, 868)
        $Graphics.DrawLine($Pen, 0, 42, 1600, 42)
        $Graphics.DrawLine($Pen, 320, 120, 1600, 120)
        $Pen.Dispose()

        $ControlColors = @("#E89A9A", "#E8C77A", "#8BC9A0")
        for ($i = 0; $i -lt 3; $i++) {
            $Brush = New-Brush ([System.Drawing.ColorTranslator]::FromHtml($ControlColors[$i]))
            $Graphics.FillEllipse($Brush, (15 + $i * 21), 15, 12, 12)
            $Brush.Dispose()
        }
        Draw-Text $Graphics "Lavender Shades" $FontSmall $TitleFg 73 13
        Draw-Text $Graphics ($Data.name + "  -  theme.ts") $FontSmall $TitleFg 670 13
        Draw-Text $Graphics "−    □    ×" $FontSmall $TitleFg 1505 12
        Draw-Text $Graphics "theme.ts" $FontUi $TabFg 350 50
        Draw-Text $Graphics "palette.ts" $FontUi $TabInactiveFg 575 50
        Draw-Text $Graphics "colors.ts" $FontUi $TabInactiveFg 765 50
        Draw-Text $Graphics "EXPLORER" $FontBold $SideTitleFg 76 101
        Draw-Text $Graphics "..." $FontUi $SideFg 274 98
        Draw-Text $Graphics "v  LAVENDER-SHADES" $FontSmall $SideFg 77 146
        Draw-Text $Graphics "v  src" $FontSmall $SideFg 91 182
        Fill-Rect $Graphics 54 210 266 30 $SelectionBg
        Draw-Text $Graphics "-  theme.ts" $FontUi $SelectionFg 113 214
        Draw-Text $Graphics "-  palette.ts" $FontUi $SideFg 113 249
        Draw-Text $Graphics "-  colors.ts" $FontUi $SideFg 113 284
        Draw-Text $Graphics ">  preview" $FontSmall $SideFg 91 327
        Draw-Text $Graphics "-  package.json" $FontUi $SideFg 91 363
        Draw-Text $Graphics "-  README.md" $FontUi $SideFg 91 398
        Draw-Text $Graphics "v  OUTLINE" $FontSmall $SideFg 77 458
        Draw-Text $Graphics "o  soften" $FontSmall $SideFg 92 493
        Draw-Text $Graphics "E" $FontGlyph $ActivityFg 17 103
        Draw-Text $Graphics "S" $FontGlyph $ActivityFg 17 157
        Draw-Text $Graphics "G" $FontGlyph $ActivityFg 17 211
        Draw-Text $Graphics "R" $FontGlyph $ActivityFg 17 265
        Draw-Text $Graphics "X" $FontGlyph $ActivityFg 17 319
        Draw-Text $Graphics "src  >  theme.ts" $FontSmall $SideFg 352 93

        $StartY = 145
        $LineHeight = 35
        $NumberFg = Get-ThemeColor (Get-ThemeValue $C "editorLineNumber.foreground" "#8A8A9A") $EditorBg
        for ($i = 0; $i -lt $CodeLines.Count; $i++) {
            $Y = $StartY + $i * $LineHeight
            if ($i -eq 10) { Fill-Rect $Graphics 320 ($Y - 2) 1280 30 $LineHighlight }
            Draw-Text $Graphics ([string]($i + 1)) $FontSmall $NumberFg 344 ($Y + 3)
            Draw-CodeLine $Graphics $CodeLines[$i] $FontCode 400 $Y $Palette $EditorBg
        }

        $MinimapX = 1518
        $Pen = [System.Drawing.Pen]::new($Border, 1)
        $Graphics.DrawLine($Pen, $MinimapX, 130, $MinimapX, 805)
        $Pen.Dispose()
        $MiniColors = @($Palette.keyword, $Palette.type, $Palette.string, $Palette.property, $Palette.function, $Palette.comment)
        for ($i = 0; $i -lt 34; $i++) {
            $Color = Get-ThemeColor $MiniColors[$i % $MiniColors.Count] $EditorBg
            $Color = [System.Drawing.Color]::FromArgb(105, $Color.R, $Color.G, $Color.B)
            $Brush = New-Brush $Color
            $Graphics.FillRectangle($Brush, 1530, (140 + $i * 18), (20 + (($i * 17) % 47)), 4)
            $Brush.Dispose()
        }

        Fill-Rect $Graphics 0 868 1600 32 $StatusBg
        Draw-Text $Graphics "branch: main" $FontSmall $StatusFg 18 874
        Draw-Text $Graphics ($Data.type.ToUpper() + "  |  UTF-8  |  TypeScript") $FontSmall $StatusFg 1195 874

        $OutName = $FileName -replace "-color-theme\.json$", ".png"
        $OutPath = Join-Path "preview" $OutName
        $Bitmap.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)

        $Graphics.Dispose()
        $Bitmap.Dispose()
        $FontUi.Dispose()
        $FontSmall.Dispose()
        $FontBold.Dispose()
        $FontCode.Dispose()
        $FontGlyph.Dispose()
        Write-Output ("Created {0} ({1} KB)" -f $OutPath, [math]::Round((Get-Item $OutPath).Length / 1KB))
    }
}
finally {
    Pop-Location
}
