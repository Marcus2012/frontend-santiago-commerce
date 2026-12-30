param([string]$Root = ".")
Add-Type -AssemblyName System.Drawing
$out = Join-Path (Resolve-Path $Root) "public/brand/garpe"
New-Item -ItemType Directory -Force $out | Out-Null
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$params = New-Object System.Drawing.Imaging.EncoderParameters 1
$params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 92L

function Crop($src, $dst, $x, $y, $w, $h) {
  $img = [System.Drawing.Image]::FromFile((Resolve-Path (Join-Path $Root $src)).Path)
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, $w, $h), (New-Object System.Drawing.Rectangle $x, $y, $w, $h), [System.Drawing.GraphicsUnit]::Pixel)
  $bmp.Save((Join-Path $out $dst), $codec, $params)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
  "$dst ${w}x${h}"
}

$homeRef = "docs/mockups/garpe-home-reference.jpeg"
$catRef = "docs/mockups/garpe-category-reference.jpeg"
Crop $homeRef "hero-devocional.jpg" 600 117 920 283
Crop $homeRef "categoria-rosarios.jpg" 140 612 253 126
Crop $homeRef "categoria-medallas.jpg" 412 612 247 126
Crop $homeRef "categoria-cruces.jpg" 677 612 247 126
Crop $homeRef "categoria-imagenes.jpg" 942 612 250 126
Crop $homeRef "categoria-devocionales.jpg" 1209 612 253 126
Crop $catRef "banner-virgen.jpg" 0 113 510 186
Crop $catRef "banner-rosario.jpg" 895 113 705 186
