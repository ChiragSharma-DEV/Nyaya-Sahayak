import json
import os
import boto3
import base64

dynamodb = boto3.client('dynamodb')

def handler(event, context):
    try:
        # Extract user ID from Cognito token
        headers = event.get('headers', {})
        auth_header = headers.get('Authorization') or headers.get('authorization')
        
        user_id = 'unknown'
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            try:
                # Decode JWT payload (without verification)
                payload_part = token.split('.')[1]
                payload_part += '=' * (-len(payload_part) % 4)
                decoded_payload = base64.b64decode(payload_part).decode('utf-8')
                payload_data = json.loads(decoded_payload)
                user_id = payload_data.get('sub', payload_data.get('cognito:username', 'unknown'))
            except:
                pass
        
        # Query documents by ownerId using GSI
        result = dynamodb.query(
            TableName=os.environ['DOCUMENTS_TABLE'],
            IndexName='OwnerIndex',
            KeyConditionExpression='ownerId = :ownerId',
            ExpressionAttributeValues={
                ':ownerId': {'S': user_id}
            },
            Limit=50,
            ScanIndexForward=False  # Sort by uploadedAt descending
        )
        
        documents = []
        for item in result.get('Items', []):
            documents.append({
                'documentId': item.get('documentId', {}).get('S'),
                'fileName': item.get('fileName', {}).get('S'),
                'fileType': item.get('fileType', {}).get('S'),
                'fileSize': int(item.get('fileSize', {}).get('N', 0)),
                'uploadedBy': item.get('uploadedBy', {}).get('S'),
                'uploadedAt': item.get('uploadedAt', {}).get('S'),
                'status': item.get('status', {}).get('S')
            })
        
        return {
            'statusCode': 200,
            'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({
                'success': True,
                'data': {
                    'items': documents,
                    'total': len(documents),
                    'page': 1,
                    'pageSize': 50
                }
            })
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'error': {'code': 'INTERNAL_ERROR', 'message': str(e)}})
        }
