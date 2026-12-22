@echo off
REM Stage 2E: Testing & Validation

echo ========================================
echo Nyaya-Sahayak Backend Testing
echo ========================================
echo.

REM Get API Gateway URL
echo Enter your API Gateway URL:
set /p API_URL="API URL: "

REM Get Auth Token (if using Cognito)
echo Enter your auth token (or press Enter to skip):
set /p AUTH_TOKEN="Token: "

if "%AUTH_TOKEN%"=="" (
  set AUTH_HEADER=
) else (
  set AUTH_HEADER=-H "Authorization: Bearer %AUTH_TOKEN%"
)

echo.
echo ========================================
echo Task 2E.1: Test Document Upload
echo ========================================

curl -X POST %API_URL%/documents ^
  %AUTH_HEADER% ^
  -F "file=@test-document.pdf" ^
  -F "fileName=test-document.pdf" ^
  -F "fileSize=1024"

echo.
echo.
echo ========================================
echo Task 2E.2: Test Contradiction Detection
echo ========================================

curl -X POST %API_URL%/analyze/contradictions ^
  %AUTH_HEADER% ^
  -H "Content-Type: application/json" ^
  -d "{\"documentIds\":[\"doc1\",\"doc2\"]}"

echo.
echo.
echo ========================================
echo Task 2E.3: Test Legal Research
echo ========================================

curl -X POST %API_URL%/research/search ^
  %AUTH_HEADER% ^
  -H "Content-Type: application/json" ^
  -d "{\"query\":\"bail provisions in NDPS Act\",\"filters\":{\"courts\":[\"Supreme Court\"]}}"

echo.
echo.
echo ========================================
echo Task 2E.4: Test Draft Generation
echo ========================================

curl -X POST %API_URL%/drafts/generate ^
  %AUTH_HEADER% ^
  -H "Content-Type: application/json" ^
  -d "{\"documentType\":\"bail_application\",\"caseFacts\":{\"parties\":[\"State\",\"Accused\"],\"facts\":\"Test case\"}}"

echo.
echo.
echo ========================================
echo Task 2E.5: Test Translation
echo ========================================

curl -X POST %API_URL%/translate ^
  %AUTH_HEADER% ^
  -H "Content-Type: application/json" ^
  -d "{\"documentId\":\"doc1\",\"text\":\"This is a test document\",\"sourceLanguage\":\"en\",\"targetLanguage\":\"hi\"}"

echo.
echo.
echo ========================================
echo Testing Complete!
echo ========================================
pause
