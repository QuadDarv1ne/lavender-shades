$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$Root = Split-Path -Parent $PSScriptRoot
$Width = 1600
$ArtHeight = 520
$PaletteHeight = 140
$Height = $ArtHeight + $PaletteHeight
$Bitmap = [System.Drawing.Bitmap]::new(
    $Width,
    $Height,
    [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
)
$Graphics = [System.Drawing.Graphics]::FromImage($Bitmap)
$Graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$Graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$Graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

function New-Glow(
    [System.Drawing.Graphics]$Graphics,
    [float]$X,
    [float]$Y,
    [float]$Width,
    [float]$Height,
    [System.Drawing.Color]$Color
) {
    $Path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $Path.AddEllipse($X, $Y, $Width, $Height)
    $Brush = [System.Drawing.Drawing2D.PathGradientBrush]::new($Path)
    $Brush.CenterColor = $Color
    $Brush.SurroundColors = [System.Drawing.Color[]]@(
        [System.Drawing.Color]::FromArgb(0, 0, 0, 0)
    )
    $Graphics.FillPath($Brush, $Path)
    $Brush.Dispose()
    $Path.Dispose()
}

$ArtBounds = [System.Drawing.Rectangle]::new(0, 0, $Width, $ArtHeight)
$Background = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    $ArtBounds,
    [System.Drawing.ColorTranslator]::FromHtml("#0B0B1D"),
    [System.Drawing.ColorTranslator]::FromHtml("#24103E"),
    [System.Drawing.Drawing2D.LinearGradientMode]::ForwardDiagonal
)
$BackgroundBlend = [System.Drawing.Drawing2D.ColorBlend]::new()
$BackgroundBlend.Colors = [System.Drawing.Color[]]@(
    [System.Drawing.ColorTranslator]::FromHtml("#090A1B"),
    [System.Drawing.ColorTranslator]::FromHtml("#17102F"),
    [System.Drawing.ColorTranslator]::FromHtml("#281447"),
    [System.Drawing.ColorTranslator]::FromHtml("#10152C")
)
$BackgroundBlend.Positions = [single[]]@(0.0, 0.38, 0.72, 1.0)
$Background.InterpolationColors = $BackgroundBlend
$Graphics.FillRectangle($Background, $ArtBounds)
$Background.Dispose()

New-Glow $Graphics 180 65 600 390 ([System.Drawing.Color]::FromArgb(94, 183, 26, 208))
New-Glow $Graphics 450 8 650 440 ([System.Drawing.Color]::FromArgb(105, 107, 18, 194))
New-Glow $Graphics 820 80 620 400 ([System.Drawing.Color]::FromArgb(82, 59, 75, 228))
New-Glow $Graphics 1040 150 420 300 ([System.Drawing.Color]::FromArgb(48, 61, 190, 235))
New-Glow $Graphics 80 250 420 240 ([System.Drawing.Color]::FromArgb(46, 247, 37, 133))

$Random = [System.Random]::new(2026)
$StarColors = @(
    [System.Drawing.ColorTranslator]::FromHtml("#F8EFFF"),
    [System.Drawing.ColorTranslator]::FromHtml("#D7C8FF"),
    [System.Drawing.ColorTranslator]::FromHtml("#B8DFFF")
)
for ($Index = 0; $Index -lt 260; $Index++) {
    $X = $Random.Next(0, $Width)
    $Y = $Random.Next(0, $ArtHeight)
    $Radius = if ($Random.NextDouble() -gt 0.92) { 2.1 } else { 1.1 }
    $Alpha = $Random.Next(55, 190)
    $BaseColor = $StarColors[$Random.Next(0, $StarColors.Count)]
    $StarColor = [System.Drawing.Color]::FromArgb(
        $Alpha,
        $BaseColor.R,
        $BaseColor.G,
        $BaseColor.B
    )
    $StarBrush = [System.Drawing.SolidBrush]::new($StarColor)
    $Graphics.FillEllipse($StarBrush, $X, $Y, $Radius, $Radius)
    $StarBrush.Dispose()
}

$BrightStars = @(
    @{ X = 292; Y = 211; Color = "#FFE9FF" },
    @{ X = 735; Y = 130; Color = "#E8DAFF" },
    @{ X = 1110; Y = 254; Color = "#D5F2FF" },
    @{ X = 1390; Y = 172; Color = "#F5E9FF" }
)
foreach ($Star in $BrightStars) {
    $StarColor = [System.Drawing.ColorTranslator]::FromHtml($Star.Color)
    New-Glow $Graphics ($Star.X - 24) ($Star.Y - 24) 48 48 (
        [System.Drawing.Color]::FromArgb(
            115,
            $StarColor.R,
            $StarColor.G,
            $StarColor.B
        )
    )
    $GlowPen = [System.Drawing.Pen]::new(
        [System.Drawing.Color]::FromArgb(
            110,
            $StarColor.R,
            $StarColor.G,
            $StarColor.B
        ),
        1
    )
    $Graphics.DrawLine($GlowPen, $Star.X - 9, $Star.Y, $Star.X + 9, $Star.Y)
    $Graphics.DrawLine($GlowPen, $Star.X, $Star.Y - 9, $Star.X, $Star.Y + 9)
    $GlowPen.Dispose()
    $StarBrush = [System.Drawing.SolidBrush]::new($StarColor)
    $Graphics.FillEllipse($StarBrush, $Star.X - 2, $Star.Y - 2, 4, 4)
    $StarBrush.Dispose()
}

$TitleFont = [System.Drawing.Font]::new(
    "Segoe UI Light",
    46,
    [System.Drawing.FontStyle]::Regular,
    [System.Drawing.GraphicsUnit]::Pixel
)
$SubtitleFont = [System.Drawing.Font]::new(
    "Segoe UI",
    17,
    [System.Drawing.FontStyle]::Regular,
    [System.Drawing.GraphicsUnit]::Pixel
)
$TitleShadow = [System.Drawing.SolidBrush]::new(
    [System.Drawing.Color]::FromArgb(130, 5, 5, 18)
)
$TitleBrush = [System.Drawing.SolidBrush]::new(
    [System.Drawing.Color]::FromArgb(250, 247, 241, 255)
)
$SubtitleBrush = [System.Drawing.SolidBrush]::new(
    [System.Drawing.Color]::FromArgb(225, 210, 198, 238)
)
$Graphics.DrawString("LAVENDER SHADES", $TitleFont, $TitleShadow, 91, 77)
$Graphics.DrawString("LAVENDER SHADES", $TitleFont, $TitleBrush, 88, 74)
$Graphics.DrawString(
    "COSMIC COLOR THEMES FOR VISUAL STUDIO CODE",
    $SubtitleFont,
    $SubtitleBrush,
    94,
    137
)
$TitleFont.Dispose()
$SubtitleFont.Dispose()
$TitleShadow.Dispose()
$TitleBrush.Dispose()
$SubtitleBrush.Dispose()

$Palette = @(
    @{ Hex = "#F72585"; Ink = "#1A1029" },
    @{ Hex = "#B5179E"; Ink = "#FFFFFF" },
    @{ Hex = "#7209B7"; Ink = "#FFFFFF" },
    @{ Hex = "#560BAD"; Ink = "#FFFFFF" },
    @{ Hex = "#480CA8"; Ink = "#FFFFFF" },
    @{ Hex = "#3A0CA3"; Ink = "#FFFFFF" },
    @{ Hex = "#3F37C9"; Ink = "#FFFFFF" },
    @{ Hex = "#4361EE"; Ink = "#FFFFFF" },
    @{ Hex = "#4895EF"; Ink = "#111326" },
    @{ Hex = "#4CC9F0"; Ink = "#111326" }
)
$SwatchWidth = $Width / $Palette.Count
$HexFont = [System.Drawing.Font]::new(
    "Segoe UI Semibold",
    17,
    [System.Drawing.FontStyle]::Regular,
    [System.Drawing.GraphicsUnit]::Pixel
)
$CenterFormat = [System.Drawing.StringFormat]::new()
$CenterFormat.Alignment = [System.Drawing.StringAlignment]::Center
$CenterFormat.LineAlignment = [System.Drawing.StringAlignment]::Center
for ($Index = 0; $Index -lt $Palette.Count; $Index++) {
    $X = [float]($Index * $SwatchWidth)
    $SwatchBrush = [System.Drawing.SolidBrush]::new(
        [System.Drawing.ColorTranslator]::FromHtml($Palette[$Index].Hex)
    )
    $Graphics.FillRectangle($SwatchBrush, $X, $ArtHeight, $SwatchWidth + 1, $PaletteHeight)
    $SwatchBrush.Dispose()
    $InkBrush = [System.Drawing.SolidBrush]::new(
        [System.Drawing.ColorTranslator]::FromHtml($Palette[$Index].Ink)
    )
    $LabelBounds = [System.Drawing.RectangleF]::new(
        $X,
        $ArtHeight + 48,
        $SwatchWidth,
        44
    )
    $Graphics.DrawString($Palette[$Index].Hex, $HexFont, $InkBrush, $LabelBounds, $CenterFormat)
    $InkBrush.Dispose()
}
$CenterFormat.Dispose()
$HexFont.Dispose()

$OutputPath = Join-Path $Root "preview\lavender-shades-banner.png"
$Bitmap.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
$Graphics.Dispose()
$Bitmap.Dispose()
Write-Output ("Created {0} ({1} KB)" -f $OutputPath, [math]::Round((Get-Item $OutputPath).Length / 1KB))
