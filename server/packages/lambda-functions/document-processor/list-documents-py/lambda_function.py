import json
import os
import boto3
import base64

dynamodb = boto3.client('dynamodb')

def handler(event, context):
    try:
        # Scan all items with pagination
        all_items = []
        last_evaluated_key = None
        
        while True:
            if last_evaluated_key:
                result = dynamodb.scan(
                    TableName=os.environ['DOCUMENTS_TABLE'],
                    ExclusiveStartKey=last_evaluated_key
                )
            else:
                result = dynamodb.scan(
                    TableName=os.environ['DOCUMENTS_TABLE']
                )
            
            all_items.extend(result.get('Items', []))
            
            last_evaluated_key = result.get('LastEvaluatedKey')
            if not last_evaluated_key:
                break
        
        documents = []
        for item in all_items:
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