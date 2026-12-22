import json
import os
import uuid
try:
    import jwt
except ImportError:
    print("PyJWT not installed, using fallback token extraction")
    jwt = None
from datetime import datetime
import boto3
from botocore.config import Config

s3 = boto3.client('s3', region_name='us-east-1', config=Config(signature_version='s3v4'))
dynamodb = boto3.client('dynamodb', region_name='us-east-1')

def handler(event, context):
    # Handle CORS preflight request
    if event.get('httpMethod') == 'OPTIONS':
        return {
            'statusCode': 200,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
                'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
                'Content-Type': 'application/json'
            }
        }
    
    try:
        # Extract and verify JWT token
        headers = event.get('headers', {})
        auth_header = headers.get('Authorization') or headers.get('authorization')
        
        print(f"Debug: Event headers: {headers}")
        print(f"Debug: Auth header found: {auth_header is not None}")
        
        if not auth_header or not auth_header.startswith('Bearer '):
            print(f"Debug: Invalid auth header format: {auth_header}")
            return {
                'statusCode': 401,
                'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
                'body': json.dumps({'error': {'code': 'UNAUTHORIZED', 'message': 'Missing or invalid authorization header'}})
            }
        
        token = auth_header.split(' ')[1]
        print(f"Debug: Token extracted (first 20 chars): {token[:20]}...")
        
        try:
            # Decode JWT token (without verification for now, add proper verification in production)
            if jwt:
                decoded_token = jwt.decode(token, options={"verify_signature": False})
                user_id = decoded_token.get('sub', decoded_token.get('cognito:username', 'unknown'))
            else:
                # Fallback: extract from token payload (base64 decoded)
                import base64
                try:
                    # Split token and decode payload
                    payload_part = token.split('.')[1]
                    # Add padding if needed
                    payload_part += '=' * (-len(payload_part) % 4)
                    decoded_payload = base64.b64decode(payload_part).decode('utf-8')
                    payload_data = json.loads(decoded_payload)
                    user_id = payload_data.get('sub', payload_data.get('cognito:username', 'unknown'))
                except:
                    user_id = 'unknown'
            print(f"User ID extracted: {user_id}")
        except Exception as e:
            print(f"Token decode error: {str(e)}")
            user_id = 'unknown'
        
        body = json.loads(event.get('body', '{}'))
        file_name = body.get('fileName')
        file_size = body.get('fileSize')
        content_type = body.get('contentType') or 'application/octet-stream'
        
        if not file_name or not file_size:
            return {
                'statusCode': 400,
                'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
                'body': json.dumps({'error': {'code': 'VALIDATION_ERROR', 'message': 'fileName and fileSize required'}})
            }
        
        document_id = str(uuid.uuid4())
        s3_key = f"uploads/{document_id}/{file_name}"
        bucket = os.environ['DOCUMENT_BUCKET']
        
        print(f"Generating presigned URL for bucket: {bucket}, key: {s3_key}")
        
        # Generate presigned URL using Lambda execution role
        upload_url = s3.generate_presigned_url(
            'put_object',
            Params={
                'Bucket': bucket,
                'Key': s3_key,
                'ContentType': content_type
            },
            ExpiresIn=3600
        )
        
        print(f"Presigned URL generated successfully")
        
        # Save metadata
        dynamodb.put_item(
            TableName=os.environ['DOCUMENTS_TABLE'],
            Item={
                'documentId': {'S': document_id},
                'fileName': {'S': file_name},
                'fileType': {'S': 'pdf' if file_name.endswith('.pdf') else 'image'},
                'fileSize': {'N': str(file_size)},
                'uploadedBy': {'S': user_id},
                'ownerId': {'S': user_id},  # Add ownerId for GSI
                'uploadedAt': {'S': datetime.utcnow().isoformat() + 'Z'},
                's3Key': {'S': s3_key},
                'status': {'S': 'pending'}
            }
        )
        
        print(f"Document metadata saved to DynamoDB with ID: {document_id}")
        
        return {
            'statusCode': 200,
            'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({
                'success': True,
                'data': {
                    'upload': {
                        'documentId': document_id,
                        'uploadUrl': upload_url,
                        's3Key': s3_key
                    }
                },
                'timestamp': datetime.utcnow().isoformat() + 'Z'
            })
        }
    except Exception as e:
        print(f"Lambda error: {str(e)}")
        return {
            'statusCode': 500,
            'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'error': {'code': 'INTERNAL_ERROR', 'message': str(e)}})
        }
