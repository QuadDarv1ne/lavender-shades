$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$Root = Split-Path -Parent $PSScriptRoot
$Size = 512
$Bitmap = [System.Drawing.Bitmap]::new(
    $Size,
    $Size,
    [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
)
$Graphics = [System.Drawing.Graphics]::FromImage($Bitmap)
$Graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$Graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$Graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

function New-RoundedPath([float]$X, [float]$Y, [float]$Width, [float]$Height, [float]$Radius) {
    $Path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $Diameter = $Radius * 2
    $Path.AddArc($X, $Y, $Diameter, $Diameter, 180, 90)
    $Path.AddArc($X + $Width - $Diameter, $Y, $Diameter, $Diameter, 270, 90)
    $Path.AddArc($X + $Width - $Diameter, $Y + $Height - $Diameter, $Diameter, $Diameter, 0, 90)
    $Path.AddArc($X, $Y + $Height - $Diameter, $Diameter, $Diameter, 90, 90)
    $Path.CloseFigure()
    return $Path
}

function Draw-Sparkle([System.Drawing.Graphics]$Target, [float]$X, [float]$Y, [float]$Radius, [System.Drawing.Color]$Color) {
    $Path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $Path.AddLine($X, $Y - $Radius, $X + 2, $Y)
    $Path.AddLine($X + 2, $Y, $X, $Y + $Radius)
    $Path.AddLine($X, $Y + $Radius, $X - 2, $Y)
    $Path.AddLine($X - 2, $Y, $X, $Y - $Radius)
    $Path.CloseFigure()
    $Brush = [System.Drawing.SolidBrush]::new($Color)
    $Target.FillPath($Brush, $Path)
    $Brush.Dispose()
    $Path.Dispose()
}

$Canvas = [System.Drawing.Rectangle]::new(0, 0, $Size, $Size)
$BackgroundPath = New-RoundedPath 12 12 488 488 104
$Graphics.SetClip($BackgroundPath)

$BackgroundBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    $Canvas,
    [System.Drawing.Color]::FromArgb(255, 17, 15, 39),
    [System.Drawing.Color]::FromArgb(255, 45, 28, 76),
    [System.Drawing.Drawing2D.LinearGradientMode]::ForwardDiagonal
)
$Graphics.FillRectangle($BackgroundBrush, $Canvas)
$BackgroundBrush.Dispose()

$GlowPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
$GlowPath.AddEllipse(75, 58, 362, 362)
$GlowBrush = [System.Drawing.Drawing2D.PathGradientBrush]::new($GlowPath)
$GlowBrush.CenterColor = [System.Drawing.Color]::FromArgb(94, 139, 102, 220)
$GlowBrush.SurroundColors = [System.Drawing.Color[]]@(
    [System.Drawing.Color]::FromArgb(0, 112, 82, 196)
)
$Graphics.FillPath($GlowBrush, $GlowPath)
$GlowBrush.Dispose()
$GlowPath.Dispose()

$PetalPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
$PetalPath.AddBezier(256, 284, 211, 253, 196, 186, 213, 130)
$PetalPath.AddBezier(213, 130, 223, 97, 243, 78, 256, 78)
$PetalPath.AddBezier(256, 78, 269, 78, 289, 97, 299, 130)
$PetalPath.AddBezier(299, 130, 316, 186, 301, 253, 256, 284)
$PetalPath.CloseFigure()

$Petals = @(
    @{ Angle = 0; Start = "#DFD0FF"; End = "#A182E8" },
    @{ Angle = 45; Start = "#CAD0FF"; End = "#888CE0" },
    @{ Angle = 90; Start = "#B9D7F2"; End = "#789FD2" },
    @{ Angle = 135; Start = "#B8E1E0"; End = "#72BFBF" },
    @{ Angle = 180; Start = "#CBE4C8"; End = "#8DBD91" },
    @{ Angle = 225; Start = "#F0CBDC"; End = "#D58BB5" },
    @{ Angle = 270; Start = "#E9C9F0"; End = "#C18BCB" },
    @{ Angle = 315; Start = "#D8C8FF"; End = "#9B80DA" }
)

foreach ($Petal in $Petals) {
    $Graphics.TranslateTransform(256, 256)
    $Graphics.RotateTransform($Petal.Angle)
    $Graphics.TranslateTransform(-256, -256)

    $PetalBrush = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
        [System.Drawing.Rectangle]::new(170, 88, 172, 184),
        [System.Drawing.ColorTranslator]::FromHtml($Petal.Start),
        [System.Drawing.ColorTranslator]::FromHtml($Petal.End),
        [System.Drawing.Drawing2D.LinearGradientMode]::Vertical
    )
    $Graphics.FillPath($PetalBrush, $PetalPath)
    $PetalBrush.Dispose()

    $PetalPen = [System.Drawing.Pen]::new(
        [System.Drawing.Color]::FromArgb(105, 242, 232, 255),
        2.2
    )
    $Graphics.DrawPath($PetalPen, $PetalPath)
    $PetalPen.Dispose()
    $Graphics.ResetTransform()
}
$PetalPath.Dispose()

$OrbPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
$OrbPath.AddEllipse(216, 216, 80, 80)
$OrbBrush = [System.Drawing.Drawing2D.PathGradientBrush]::new($OrbPath)
$OrbBrush.CenterColor = [System.Drawing.Color]::FromArgb(255, 255, 249, 255)
$OrbBrush.SurroundColors = [System.Drawing.Color[]]@(
    [System.Drawing.Color]::FromArgb(255, 171, 140, 238)
)
$Graphics.FillPath($OrbBrush, $OrbPath)
$OrbPen = [System.Drawing.Pen]::new(
    [System.Drawing.Color]::FromArgb(185, 242, 225, 255),
    3
)
$Graphics.DrawPath($OrbPen, $OrbPath)
$OrbPen.Dispose()
$OrbBrush.Dispose()
$OrbPath.Dispose()

$StarColor = [System.Drawing.Color]::FromArgb(210, 242, 232, 255)
Draw-Sparkle $Graphics 124 162 12 $StarColor
Draw-Sparkle $Graphics 386 179 9 $StarColor
Draw-Sparkle $Graphics 370 357 11 $StarColor

$DotBrush = [System.Drawing.SolidBrush]::new(
    [System.Drawing.Color]::FromArgb(155, 206, 194, 255)
)
foreach ($Point in @(@(145, 332), @(356, 116), @(112, 261), @(402, 280))) {
    $Graphics.FillEllipse($DotBrush, $Point[0], $Point[1], 5, 5)
}
$DotBrush.Dispose()

$Graphics.ResetClip()
$BorderPath = New-RoundedPath 18 18 476 476 98
$BorderPen = [System.Drawing.Pen]::new(
    [System.Drawing.Color]::FromArgb(75, 215, 194, 255),
    2
)
$Graphics.DrawPath($BorderPen, $BorderPath)
$BorderPen.Dispose()
$BorderPath.Dispose()
$BackgroundPath.Dispose()

$Graphics.Dispose()
$Bitmap.Save((Join-Path $Root "icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$Bitmap.Dispose()
