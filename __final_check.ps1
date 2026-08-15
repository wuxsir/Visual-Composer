$root = 'c:\Users\Suwuzi1moo\Desktop\Visual Composer'
$dirs = @('node_modules', 'src', 'src\assets')
foreach ($d in $dirs) {
  $p = Join-Path $root $d
  if (Test-Path $p) {
    $s = (Get-ChildItem $p -Recurse -Force -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum
    Write-Host ("{0,-20} {1,10:N2} MB" -f $d, ($s/1MB))
  }
}
$total = (Get-ChildItem $root -Recurse -Force -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum
Write-Host ("{0,-20} {1,10:N2} MB" -f "TOTAL", ($total/1MB))
Write-Host ""
Write-Host "WebP file count:"
$webps = Get-ChildItem -Path (Join-Path $root 'src\assets') -Recurse -Filter '*.webp' -File
Write-Host $webps.Count
Write-Host "PNG file count (should be 0):"
$pngs = Get-ChildItem -Path (Join-Path $root 'src\assets') -Recurse -Filter '*.png' -File -ErrorAction SilentlyContinue
Write-Host $pngs.Count
