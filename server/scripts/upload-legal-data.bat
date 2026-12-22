@echo off
REM Upload Legal Databases to S3 (Windows)
REM Usage: upload-legal-data.bat <local-data-directory>

set BUCKET_NAME=nyaya-legal-databases
set LOCAL_DATA_DIR=%1

if "%LOCAL_DATA_DIR%"=="" set LOCAL_DATA_DIR=.\legal-data

if not exist "%LOCAL_DATA_DIR%" (
  echo Error: Directory %LOCAL_DATA_DIR% does not exist
  echo Usage: upload-legal-data.bat ^<local-data-directory^>
  exit /b 1
)

echo Uploading legal databases from %LOCAL_DATA_DIR% to s3://%BUCKET_NAME%/

REM Upload IPC statutes
if exist "%LOCAL_DATA_DIR%\ipc" (
  echo Uploading IPC statutes...
  aws s3 sync "%LOCAL_DATA_DIR%\ipc\" "s3://%BUCKET_NAME%/ipc/" --exclude ".*" --metadata "category=statute,law=IPC"
  echo IPC upload complete
)

REM Upload BNS statutes
if exist "%LOCAL_DATA_DIR%\bns" (
  echo Uploading BNS statutes...
  aws s3 sync "%LOCAL_DATA_DIR%\bns\" "s3://%BUCKET_NAME%/bns/" --exclude ".*" --metadata "category=statute,law=BNS"
  echo BNS upload complete
)

REM Upload case law
if exist "%LOCAL_DATA_DIR%\case-law" (
  echo Uploading case law...
  aws s3 sync "%LOCAL_DATA_DIR%\case-law\" "s3://%BUCKET_NAME%/case-law/" --exclude ".*" --metadata "category=case-law"
  echo Case law upload complete
)

echo.
echo Upload complete! Verify with:
echo aws s3 ls s3://%BUCKET_NAME%/ --recursive --human-readable
pause
