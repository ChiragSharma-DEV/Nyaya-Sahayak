# Legal Research Lambda Function

This directory contains the Python implementation of the legal research search functionality for Nyaya-Sahayak.

## Overview

The legal research system provides advanced search capabilities for legal documents using:
- **Amazon Bedrock Knowledge Base**: For semantic search and document retrieval
- **Amazon OpenSearch Serverless**: For full-text search with filters
- **Claude AI**: For generating research summaries

## Architecture

### Components

1. **Lambda Function** (`lambda_function.py`): Main handler for search requests
2. **Dependencies** (`requirements.txt`): Python package dependencies
3. **Infrastructure**: CDK configuration for deployment

### Search Flow

1. **Input Validation**: Validates and parses search queries and filters
2. **Knowledge Base Search**: Queries Bedrock Knowledge Base with hybrid search
3. **OpenSearch Search**: Performs full-text search with advanced filtering
4. **Results Combination**: Merges and deduplicates results from both sources
5. **Summary Generation**: Uses Claude AI to generate research summaries
6. **Response Formatting**: Returns structured search results

## Features

### Search Capabilities
- **Semantic Search**: Understands legal terminology and context
- **Full-text Search**: Keyword-based search across document content
- **Hybrid Search**: Combines semantic and keyword search for better results

### Filters
- **Court Filter**: Search within specific courts (Supreme Court, High Courts, etc.)
- **Date Range**: Filter documents by date range
- **Legal Sections**: Filter by specific legal sections (IPC, BNS, etc.)
- **Relevance Scoring**: Results ranked by relevance score

### Output
- **Document Results**: Structured legal document information
- **Research Summary**: AI-generated summary of key findings
- **Citation Information**: Proper legal citations for reference

## Environment Variables

The Lambda function requires the following environment variables:

```bash
KNOWLEDGE_BASE_ID=your-knowledge-base-id
OPENSEARCH_COLLECTION_ARN=your-opensearch-collection-arn
OPENSEARCH_VECTOR_INDEX=nyaya-legal-index
LEGAL_BUCKET_NAME=nyaya-legal-kb
```

## Deployment

### Prerequisites
- AWS CLI configured
- CDK installed
- Knowledge Base and OpenSearch collections set up

### Steps

1. **Set Environment Variables**:
   ```bash
   export KNOWLEDGE_BASE_ID=your-knowledge-base-id
   export OPENSEARCH_COLLECTION_ARN=your-opensearch-collection-arn
   ```

2. **Deploy Infrastructure**:
   ```bash
   cd server/packages/infrastructure
   ./deploy.sh
   ```

3. **Verify Deployment**:
   Check the CloudFormation outputs for the API URL and other configuration details.

## Usage

### API Endpoint
```
POST /research/search
```

### Request Format
```json
{
  "query": "bail provisions under Section 437 CrPC",
  "filters": {
    "courts": ["Supreme Court"],
    "dateRange": {
      "from": "2020-01-01",
      "to": "2024-12-31"
    },
    "sections": ["Section 437 CrPC"]
  },
  "limit": 10,
  "offset": 0
}
```

### Response Format
```json
{
  "data": {
    "results": [
      {
        "documentId": "doc-123",
        "title": "State v. Kumar",
        "citation": "AIR 2023 SC 1234",
        "court": "Supreme Court",
        "date": "2023-01-15",
        "summary": "Landmark judgment on bail provisions...",
        "relevanceScore": 0.95,
        "sections": ["Section 437 CrPC"]
      }
    ],
    "total": 1,
    "query": "bail provisions under Section 437 CrPC",
    "summary": "Comprehensive research summary..."
  },
  "message": "Success"
}
```

## Error Handling

The function handles various error scenarios:
- **Invalid Input**: Returns 400 with validation errors
- **Service Unavailable**: Returns 503 when services are not configured
- **Internal Errors**: Returns 500 with error details

## Monitoring

### Logging
- All operations are logged with appropriate log levels
- Error details are captured for debugging
- Performance metrics are logged for optimization

### Metrics
- Search response times
- Result counts
- Error rates
- Service availability

## Security

### IAM Permissions
The Lambda function requires permissions for:
- Bedrock Knowledge Base access
- OpenSearch Serverless access
- S3 access (for document storage)

### Data Protection
- All data is encrypted in transit
- Access is controlled through IAM roles
- No sensitive data is logged

## Future Enhancements

1. **Additional Filters**: Add more filter options (case types, judges, etc.)
2. **Advanced AI**: Implement more sophisticated summarization
3. **Caching**: Add result caching for performance
4. **Batch Processing**: Support for batch document processing
5. **Real-time Updates**: Live updates as documents are added

## Troubleshooting

### Common Issues

1. **Knowledge Base Not Found**: Check KNOWLEDGE_BASE_ID environment variable
2. **OpenSearch Connection Failed**: Verify OPENSEARCH_COLLECTION_ARN
3. **Bedrock Access Denied**: Check IAM permissions for Bedrock
4. **Timeout Errors**: Increase Lambda timeout or optimize queries

### Debugging

1. **Check CloudWatch Logs**: Monitor Lambda execution logs
2. **Verify Environment Variables**: Ensure all required variables are set
3. **Test Individual Services**: Test Bedrock and OpenSearch separately
4. **Review IAM Policies**: Ensure proper permissions are granted

## Development

### Local Testing
Use AWS SAM or local testing frameworks to test the Lambda function locally.

### Code Style
Follow Python PEP 8 guidelines and AWS best practices for Lambda functions.

### Testing
- Unit tests for individual functions
- Integration tests for end-to-end functionality
- Performance tests for large document sets