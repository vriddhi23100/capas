# Stop processes commonly left running after CAPAS dev sessions (Windows)
$ports = @(3001, 5173, 5174, 8001)
foreach ($port in $ports) {
  $conns = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
  foreach ($c in $conns) {
    $pid = $c.OwningProcess
    if ($pid -and $pid -ne 0) {
      Write-Host "Stopping PID $pid on port $port"
      Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
    }
  }
}
Write-Host "Done. Run: npm run dev"
