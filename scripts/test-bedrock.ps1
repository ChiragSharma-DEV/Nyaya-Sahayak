Write-Host "Testing Bedrock model access..." -ForegroundColor Cyan
Write-Host ""

$body = @'
{
  "anthropic_version": "bedrock-2023-05-31",
  "max_tokens": 100,
  "messages": [
    {
      "role": "user",
      "content": "Hello"
    }
  ]
}
'@

$body | Out-File -FilePath "body.json" -Encoding utf8 -NoNewline

Write-Host "Calling Bedrock..." -ForegroundColor Yellow
aws bedrock-runtime invoke-model --model-id anthropic.claude-3-5-sonnet-20241022-v2:0 --body file://body.json --region us-east-1 output.json

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Response:" -ForegroundColor Green
    Get-Content output.json | ConvertFrom-Json | ConvertTo-Json -Depth 10
    Write-Host ""
    Write-Host "SUCCESS! Bedrock is working!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "ERROR: Bedrock call failed" -ForegroundColor Red
    Write-Host "Check IAM permissions for bedrock:InvokeModel" -ForegroundColor Yellow
}

Remove-Item body.json -ErrorAction SilentlyContinue
Remove-Item output.json -ErrorAction SilentlyContinue
