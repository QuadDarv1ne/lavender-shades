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

$Petals = @(
    @{ Angle = 0; Center = "#E6D8FF"; Edge = "#8D68D7" },
    @{ Angle = 45; Center = "#D7D5FF"; Edge = "#797DD0" },
    @{ Angle = 90; Center = "#C6E5FF"; Edge = "#578FC5" },
    @{ Angle = 135; Center = "#BFEFE2"; Edge = "#4BAA9F" },
    @{ Angle = 180; Center = "#DFF0C9"; Edge = "#77A96F" },
    @{ Angle = 225; Center = "#FFD5E5"; Edge = "#BD7197" },
    @{ Angle = 270; Center = "#F1D2F6"; Edge = "#AA70BE" },
    @{ Angle = 315; Center = "#DCD0FF"; Edge = "#8768CA" }
)

foreach ($Petal in $Petals) {
    $Graphics.TranslateTransform(256, 256)
    $Graphics.RotateTransform($Petal.Angle)
    $Graphics.TranslateTransform(-256, -256)

    $PetalPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $PetalPath.AddEllipse(220, 62, 72, 144)
    $PetalBrush = [System.Drawing.Drawing2D.PathGradientBrush]::new($PetalPath)
    $PetalBrush.CenterColor = [System.Drawing.ColorTranslator]::FromHtml($Petal.Center)
    $PetalBrush.SurroundColors = [System.Drawing.Color[]]@(
        [System.Drawing.ColorTranslator]::FromHtml($Petal.Edge)
    )
    $Graphics.FillPath($PetalBrush, $PetalPath)
    $PetalBrush.Dispose()

    $PetalPen = [System.Drawing.Pen]::new(
        [System.Drawing.Color]::FromArgb(95, 248, 239, 255),
        2
    )
    $Graphics.DrawPath($PetalPen, $PetalPath)
    $PetalPen.Dispose()
    $PetalPath.Dispose()
    $Graphics.ResetTransform()
}

$OrbPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
$OrbPath.AddEllipse(204, 204, 104, 104)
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

$Graphics.ResetClip()
$BorderPath = New-RoundedPath 18 18 476 476 98
$BorderPen = [System.Drawing.Pen]::new(
    [System.Drawing.Color]::FromArgb(75, 215, 194, 255),
    2
)
$Graphics.DrawPath($BorderPen, $BorderPath)
$BorderPen.Dispose()
$Graphics.SetClip($BorderPath)

$AuthorCodePoints = @(
    0x1D49F, 0x1D4CA, 0x1D4C5, 0x1D4C1, 0x1D452, 0x1D4CE,
    0x20, 0x1D440, 0x2E, 0x1D43C, 0x2E
)
$AuthorLabelBuilder = [System.Text.StringBuilder]::new()
foreach ($CodePoint in $AuthorCodePoints) {
    [void]$AuthorLabelBuilder.Append([char]::ConvertFromUtf32($CodePoint))
}
$AuthorFont = [System.Drawing.Font]::new(
    "Cambria Math",
    19,
    [System.Drawing.FontStyle]::Regular,
    [System.Drawing.GraphicsUnit]::Pixel
)
$AuthorShadow = [System.Drawing.SolidBrush]::new(
    [System.Drawing.Color]::FromArgb(100, 10, 7, 24)
)
$AuthorBrush = [System.Drawing.SolidBrush]::new(
    [System.Drawing.Color]::FromArgb(190, 211, 195, 239)
)
$Graphics.TranslateTransform(50, 427)
$Graphics.RotateTransform(14)
$Graphics.DrawString($AuthorLabelBuilder.ToString(), $AuthorFont, $AuthorShadow, 1, 2)
$Graphics.DrawString($AuthorLabelBuilder.ToString(), $AuthorFont, $AuthorBrush, 0, 0)
$Graphics.ResetTransform()
$AuthorFont.Dispose()
$AuthorShadow.Dispose()
$AuthorBrush.Dispose()

$SignatureFont = [System.Drawing.Font]::new(
    "Segoe Script",
    25,
    [System.Drawing.FontStyle]::Regular,
    [System.Drawing.GraphicsUnit]::Pixel
)
$SignatureShadow = [System.Drawing.SolidBrush]::new(
    [System.Drawing.Color]::FromArgb(115, 10, 7, 24)
)
$SignatureBrush = [System.Drawing.SolidBrush]::new(
    [System.Drawing.Color]::FromArgb(205, 218, 202, 244)
)
$Graphics.TranslateTransform(340, 449)
$Graphics.RotateTransform(-14)
$Graphics.DrawString("maestro7it", $SignatureFont, $SignatureShadow, 1, 2)
$Graphics.DrawString("maestro7it", $SignatureFont, $SignatureBrush, 0, 0)
$Graphics.ResetTransform()
$SignatureFont.Dispose()
$SignatureShadow.Dispose()
$SignatureBrush.Dispose()

$Graphics.ResetClip()
$BorderPath.Dispose()
$BackgroundPath.Dispose()
$Graphics.Dispose()
$Bitmap.Save((Join-Path $Root "icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$Bitmap.Dispose()
