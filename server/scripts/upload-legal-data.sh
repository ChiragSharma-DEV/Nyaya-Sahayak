#!/bin/bash

# Upload Legal Databases to S3
# Usage: ./upload-legal-data.sh <local-data-directory>

set -e

BUCKET_NAME="nyaya-legal-databases"
LOCAL_DATA_DIR="${1:-./legal-data}"

if [ ! -d "$LOCAL_DATA_DIR" ]; then
  echo "Error: Directory $LOCAL_DATA_DIR does not exist"
  echo "Usage: ./upload-legal-data.sh <local-data-directory>"
  exit 1
fi

echo "Uploading legal databases from $LOCAL_DATA_DIR to s3://${BUCKET_NAME}/"

# Upload IPC statutes
if [ -d "$LOCAL_DATA_DIR/ipc" ]; then
  echo "Uploading IPC statutes..."
  aws s3 sync "$LOCAL_DATA_DIR/ipc/" "s3://${BUCKET_NAME}/ipc/" \
    --exclude ".*" \
    --metadata "category=statute,law=IPC"
  echo "IPC upload complete"
fi

# Upload BNS statutes
if [ -d "$LOCAL_DATA_DIR/bns" ]; then
  echo "Uploading BNS statutes..."
  aws s3 sync "$LOCAL_DATA_DIR/bns/" "s3://${BUCKET_NAME}/bns/" \
    --exclude ".*" \
    --metadata "category=statute,law=BNS"
  echo "BNS upload complete"
fi

# Upload case law
if [ -d "$LOCAL_DATA_DIR/case-law" ]; then
  echo "Uploading case law..."
  aws s3 sync "$LOCAL_DATA_DIR/case-law/" "s3://${BUCKET_NAME}/case-law/" \
    --exclude ".*" \
    --metadata "category=case-law"
  echo "Case law upload complete"
fi

echo ""
echo "Upload complete! Verify with:"
echo "aws s3 ls s3://${BUCKET_NAME}/ --recursive --human-readable"
