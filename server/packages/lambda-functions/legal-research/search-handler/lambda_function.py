import json
import os
import logging
import boto3

logger = logging.getLogger()
logger.setLevel(logging.INFO)

bedrock_agent_client = boto3.client("bedrock-agent-runtime")
bedrock_runtime_client = boto3.client("bedrock-runtime")

KNOWLEDGE_BASE_ID = os.environ.get("KNOWLEDGE_BASE_ID")


def cors_headers():
    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST,GET,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type,Authorization"
    }


def format_success_response(data):
    return {
        "statusCode": 200,
        "headers": cors_headers(),
        "body": json.dumps({
            "data": data,
            "message": "Success"
        })
    }


def validate_input(event):

    body = event.get("body", {})

    if isinstance(body, str):
        body = json.loads(body)

    query = body.get("query", "").strip()

    if not query:
        raise Exception("Query is required")

    limit = body.get("limit", 10)

    return query, limit


def search_knowledge_base(query, limit):

    logger.info(f"Searching KB for query: {query}")

    response = bedrock_agent_client.retrieve(
        knowledgeBaseId=KNOWLEDGE_BASE_ID,
        retrievalQuery={
            "text": query
        },
        retrievalConfiguration={
            "vectorSearchConfiguration": {
                "numberOfResults": limit,
                "overrideSearchType": "HYBRID"
            }
        }
    )

    results = []

    for doc in response.get("retrievalResults", []):

        location = doc.get("location", {})
        content = doc.get("content", {})

        uri = location.get("s3Location", {}).get("uri", "")
        text = content.get("text", "").replace("\n", " ").strip()

        results.append({
            "documentId": uri,
            "title": uri.split("/")[-1] if uri else "Legal Document",
            "summary": text[:400],
            "score": doc.get("score", 0)
        })

    # Remove duplicate documents
    unique_docs = {}
    for doc in results:
        if doc["documentId"] not in unique_docs:
            unique_docs[doc["documentId"]] = doc

    return list(unique_docs.values())


def generate_summary(query, docs):

    if not docs:
        return "No relevant documents found."

    context = ""

    for i, d in enumerate(docs[:3]):
        context += f"Document {i+1}: {d['summary']}\n\n"

    prompt = f"""
You are an Indian legal research assistant.

Answer based only on the provided legal text.

User query:
{query}

Relevant legal text:
{context}

Explain clearly:
1. Relevant IPC or BNS sections
2. Punishment prescribed
3. Important legal interpretation if available
"""

    response = bedrock_runtime_client.converse(
        modelId="arn:aws:bedrock:us-east-1:185472107623:application-inference-profile/wd0klhh2bpky",
        messages=[
            {
                "role": "user",
                "content": [
                    {"text": prompt}
                ]
            }
        ],
        inferenceConfig={
            "maxTokens": 400,
            "temperature": 0.2,
            "topP": 0.9
        }
    )

    summary = response["output"]["message"]["content"][0]["text"]

    try:
        summary = response_body["generation"]
    except:
        summary = "Summary could not be generated."

    return summary.strip()


def lambda_handler(event, context):

    try:

        logger.info("Event received: " + json.dumps(event))

        # Handle CORS preflight
        if event.get("httpMethod") == "OPTIONS":
            return {
                "statusCode": 200,
                "headers": cors_headers(),
                "body": ""
            }

        query, limit = validate_input(event)

        docs = search_knowledge_base(query, limit)

        summary = generate_summary(query, docs)

        return format_success_response({
            "query": query,
            "results": docs,
            "total": len(docs),
            "summary": summary
        })

    except Exception as e:

        logger.error(str(e))

        return {
            "statusCode": 500,
            "headers": cors_headers(),
            "body": json.dumps({
                "error": str(e)
            })
        }