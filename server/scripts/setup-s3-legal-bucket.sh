#!/bin/bash

# Task 2D.1: Upload Legal Databases to S3
# This script creates S3 bucket and folder structure for legal databases

set -e

# Configuration
BUCKET_NAME="nyaya-legal-databases"
REGION="ap-south-1"

echo "Creating S3 bucket for legal databases..."

# Create S3 bucket
aws s3 mb s3://${BUCKET_NAME} --region ${REGION} || echo "Bucket already exists"

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket ${BUCKET_NAME} \
  --versioning-configuration Status=Enabled

# Enable encryption
aws s3api put-bucket-encryption \
  --bucket ${BUCKET_NAME} \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'

# Block public access
aws s3api put-public-access-block \
  --bucket ${BUCKET_NAME} \
  --public-access-block-configuration \
    "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

echo "Creating folder structure..."

# Create folder structure by uploading empty marker files
echo "" | aws s3 cp - s3://${BUCKET_NAME}/ipc/.folder
echo "" | aws s3 cp - s3://${BUCKET_NAME}/bns/.folder
echo "" | aws s3 cp - s3://${BUCKET_NAME}/case-law/.folder

echo "S3 bucket setup complete!"
echo ""
echo "Bucket: s3://${BUCKET_NAME}"
echo "Folders created:"
echo "  - ipc/"
echo "  - bns/"
echo "  - case-law/"
echo ""
echo "Next: Upload your legal documents using upload-legal-data.sh"
