$root = $PSScriptRoot
$port = 8765
$url = "http://localhost:$port/"

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:$port/")
$listener.Prefixes.Add($url)
$listener.Start()

Write-Host ""
Write-Host "  DJ DIVYAN website is running at $url" -ForegroundColor Cyan
Write-Host "  Press Ctrl+C or close this window to stop." -ForegroundColor DarkGray
Write-Host ""

Start-Process "${url}index.html"

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".png"  = "image/png"
  ".svg"  = "image/svg+xml"
  ".json" = "application/json; charset=utf-8"
  ".mp4"  = "video/mp4"
}

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $relPath = $context.Request.Url.AbsolutePath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($relPath)) { $relPath = "index.html" }
    $fullPath = [System.IO.Path]::GetFullPath((Join-Path $root $relPath))

    if ($fullPath.StartsWith($root) -and (Test-Path $fullPath -PathType Leaf)) {
      $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
      $context.Response.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
      $context.Response.Headers.Add("Accept-Ranges", "bytes")

      $fileInfo = Get-Item $fullPath
      $total = $fileInfo.Length
      $rangeHeader = $context.Request.Headers["Range"]

      if ($rangeHeader -and $rangeHeader -match "bytes=(\d+)-(\d*)") {
        $start = [long]$matches[1]
        $end = if ($matches[2]) { [long]$matches[2] } else { $total - 1 }
        if ($end -ge $total) { $end = $total - 1 }
        $len = $end - $start + 1
        $context.Response.StatusCode = 206
        $context.Response.Headers.Add("Content-Range", "bytes $start-$end/$total")
        $context.Response.ContentLength64 = $len
        $fs = [System.IO.File]::OpenRead($fullPath)
        try {
          $fs.Seek($start, [System.IO.SeekOrigin]::Begin) | Out-Null
          $buf = New-Object byte[] $len
          $read = $fs.Read($buf, 0, $len)
          $context.Response.OutputStream.Write($buf, 0, $read)
        } finally { $fs.Dispose() }
      } else {
        $bytes = [System.IO.File]::ReadAllBytes($fullPath)
        $context.Response.ContentLength64 = $bytes.Length
        $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      }
    } else {
      $context.Response.StatusCode = 404
      $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $context.Response.OutputStream.Write($msg, 0, $msg.Length)
    }
    $context.Response.Close()
  }
} finally {
  $listener.Stop()
}
