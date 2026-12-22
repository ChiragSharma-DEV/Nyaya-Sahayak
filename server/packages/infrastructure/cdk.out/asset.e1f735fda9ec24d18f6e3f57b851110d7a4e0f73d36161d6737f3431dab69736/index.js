"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// packages/lambda-functions/contradiction-analyzer/analyze-handler/index.ts
var index_exports = {};
__export(index_exports, {
  handler: () => handler
});
module.exports = __toCommonJS(index_exports);
var import_client_bedrock_runtime = require("@aws-sdk/client-bedrock-runtime");
var import_client_dynamodb = require("@aws-sdk/client-dynamodb");

// node_modules/uuid/dist-node/stringify.js
var byteToHex = [];
for (let i = 0; i < 256; ++i) {
  byteToHex.push((i + 256).toString(16).slice(1));
}
function unsafeStringify(arr, offset = 0) {
  return (byteToHex[arr[offset + 0]] + byteToHex[arr[offset + 1]] + byteToHex[arr[offset + 2]] + byteToHex[arr[offset + 3]] + "-" + byteToHex[arr[offset + 4]] + byteToHex[arr[offset + 5]] + "-" + byteToHex[arr[offset + 6]] + byteToHex[arr[offset + 7]] + "-" + byteToHex[arr[offset + 8]] + byteToHex[arr[offset + 9]] + "-" + byteToHex[arr[offset + 10]] + byteToHex[arr[offset + 11]] + byteToHex[arr[offset + 12]] + byteToHex[arr[offset + 13]] + byteToHex[arr[offset + 14]] + byteToHex[arr[offset + 15]]).toLowerCase();
}

// node_modules/uuid/dist-node/rng.js
var import_node_crypto = require("node:crypto");
var rnds8Pool = new Uint8Array(256);
var poolPtr = rnds8Pool.length;
function rng() {
  if (poolPtr > rnds8Pool.length - 16) {
    (0, import_node_crypto.randomFillSync)(rnds8Pool);
    poolPtr = 0;
  }
  return rnds8Pool.slice(poolPtr, poolPtr += 16);
}

// node_modules/uuid/dist-node/native.js
var import_node_crypto2 = require("node:crypto");
var native_default = { randomUUID: import_node_crypto2.randomUUID };

// node_modules/uuid/dist-node/v4.js
function _v4(options, buf, offset) {
  options = options || {};
  const rnds = options.random ?? options.rng?.() ?? rng();
  if (rnds.length < 16) {
    throw new Error("Random bytes length must be >= 16");
  }
  rnds[6] = rnds[6] & 15 | 64;
  rnds[8] = rnds[8] & 63 | 128;
  if (buf) {
    offset = offset || 0;
    if (offset < 0 || offset + 16 > buf.length) {
      throw new RangeError(`UUID byte range ${offset}:${offset + 15} is out of buffer bounds`);
    }
    for (let i = 0; i < 16; ++i) {
      buf[offset + i] = rnds[i];
    }
    return buf;
  }
  return unsafeStringify(rnds);
}
function v4(options, buf, offset) {
  if (native_default.randomUUID && !buf && !options) {
    return native_default.randomUUID();
  }
  return _v4(options, buf, offset);
}
var v4_default = v4;

// packages/shared/src/utils/validation.ts
var MAX_FILE_SIZE = 100 * 1024 * 1024;

// packages/shared/src/utils/logger.ts
var Logger = class {
  logLevel = "INFO" /* INFO */;
  setLogLevel(level) {
    this.logLevel = level;
  }
  log(level, message, context, error) {
    const entry = {
      level,
      message,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      ...context && { context },
      ...error && { error: { message: error.message, stack: error.stack } }
    };
    const output = JSON.stringify(entry);
    if (level === "ERROR" /* ERROR */) {
      console.error(output);
    } else if (level === "WARN" /* WARN */) {
      console.warn(output);
    } else {
      console.log(output);
    }
  }
  debug(message, context) {
    this.log("DEBUG" /* DEBUG */, message, context);
  }
  info(message, context) {
    this.log("INFO" /* INFO */, message, context);
  }
  warn(message, context) {
    this.log("WARN" /* WARN */, message, context);
  }
  error(message, error, context) {
    this.log("ERROR" /* ERROR */, message, context, error);
  }
};
var logger = new Logger();

// packages/shared/src/utils/response-formatter.ts
function formatSuccessResponse(data, statusCode = 200) {
  const response = {
    success: true,
    data,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Credentials": "true"
    },
    body: JSON.stringify(response)
  };
}
function formatErrorResponse(code, message, statusCode) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Credentials": "true"
    },
    body: JSON.stringify({
      success: false,
      error: {
        code,
        message,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    })
  };
}

// packages/lambda-functions/contradiction-analyzer/analyze-handler/index.ts
var bedrockClient = new import_client_bedrock_runtime.BedrockRuntimeClient({ region: process.env.BEDROCK_REGION || "us-east-1" });
var dynamodbClient = new import_client_dynamodb.DynamoDBClient({});
var handler = async (event, context) => {
  const httpMethod = event.httpMethod;
  if (httpMethod === "GET") {
    return handleGetRequest(event, context);
  }
  if (httpMethod === "POST") {
    return handlePostRequest(event, context);
  }
  return formatErrorResponse("METHOD_NOT_ALLOWED", "Only GET and POST methods are supported", 405);
};
async function handleGetRequest(event, context) {
  try {
    const analysisId = event.pathParameters?.id;
    if (!analysisId) {
      return formatErrorResponse("INVALID_REQUEST", "Analysis ID is required", 400);
    }
    const result = await dynamodbClient.send(new import_client_dynamodb.GetItemCommand({
      TableName: process.env.ANALYSES_TABLE_NAME,
      Key: { analysisId: { S: analysisId } }
    }));
    if (!result.Item) {
      return formatErrorResponse("NOT_FOUND", "Analysis not found", 404);
    }
    const report = {
      reportId: result.Item.analysisId.S,
      documentIds: JSON.parse(result.Item.documentIds.S),
      contradictions: JSON.parse(result.Item.contradictions.S),
      generatedAt: result.Item.createdAt.S
    };
    return formatSuccessResponse(report);
  } catch (error) {
    logger.error("Error retrieving analysis", error);
    return formatErrorResponse("INTERNAL_ERROR", "Failed to retrieve analysis", 500);
  }
}
async function handlePostRequest(event, context) {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const documentIds = Array.isArray(body?.documentIds) ? body.documentIds : [];
    const analysisType = body?.analysisType || "custom_cross_review";
    const notes = body?.notes || "";
    const userId = body?.userId || "anonymous";
    logger.info("Analyzing contradictions", { documentIds, analysisType });
    if (documentIds.length < 2) {
      return formatErrorResponse("INVALID_REQUEST", "At least 2 documents are required for analysis", 400);
    }
    const documents = await Promise.all(
      documentIds.map(async (docId) => {
        const result = await dynamodbClient.send(new import_client_dynamodb.GetItemCommand({
          TableName: process.env.DOCUMENTS_TABLE_NAME,
          Key: { documentId: { S: docId } }
        }));
        return result.Item ? {
          documentId: result.Item.documentId.S,
          fileName: result.Item.fileName?.S || "Unknown",
          extractedText: result.Item.extractedText?.S || "",
          documentType: result.Item.documentType?.S || "general"
        } : null;
      })
    );
    const validDocuments = documents.filter((d) => d !== null);
    if (validDocuments.length < 2) {
      return formatErrorResponse("INVALID_REQUEST", "Could not fetch all documents", 400);
    }
    const prompt = buildAnalysisPrompt(validDocuments, analysisType, notes);
    const command = new import_client_bedrock_runtime.InvokeModelCommand({
      modelId: process.env.BEDROCK_MODEL_ID || "us.anthropic.claude-3-5-sonnet-20241022-v2:0",
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify({
        anthropic_version: "bedrock-2023-05-31",
        max_tokens: 4e3,
        messages: [{ role: "user", content: prompt }]
      })
    });
    const response = await bedrockClient.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const contradictions = parseContradictions(responseBody);
    const analysisId = v4_default();
    await dynamodbClient.send(new import_client_dynamodb.PutItemCommand({
      TableName: process.env.ANALYSES_TABLE_NAME,
      Item: {
        analysisId: { S: analysisId },
        userId: { S: userId },
        documentIds: { S: JSON.stringify(documentIds) },
        analysisType: { S: analysisType },
        contradictions: { S: JSON.stringify(contradictions) },
        status: { S: "completed" },
        createdAt: { S: (/* @__PURE__ */ new Date()).toISOString() }
      }
    }));
    const report = {
      reportId: analysisId,
      documentIds,
      contradictions,
      generatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    logger.info("Contradiction analysis completed", {
      reportId: report.reportId,
      contradictionCount: contradictions.length
    });
    return formatSuccessResponse(report);
  } catch (error) {
    logger.error("Contradiction analyzer error", error);
    return formatErrorResponse("INTERNAL_ERROR", "Failed to analyze contradictions", 500);
  }
}
function buildAnalysisPrompt(documents, analysisType, notes) {
  const docContent = documents.map(
    (doc, i) => `Document ${i + 1} (${doc.fileName}):
${doc.extractedText.substring(0, 5e3)}`
  ).join("\n\n---\n\n");
  const analysisTypePrompt = {
    "witness_vs_police": "Compare witness statements with police reports for contradictions.",
    "multi_witness": "Cross-compare multiple witness statements for inconsistencies.",
    "timeline_inconsistency": "Analyze timeline details across all documents for contradictions.",
    "custom_cross_review": "Perform a comprehensive cross-document review."
  }[analysisType] || "Perform a general contradiction analysis.";
  return `You are a legal document analysis expert. ${analysisTypePrompt}

${notes ? `Additional context: ${notes}` : ""}

Analyze the following legal documents for contradictions:

${docContent}

For each contradiction found, identify:
1. The type of contradiction (timeline, location, statement, evidence)
2. Severity level (critical, moderate, minor)
3. The specific conflicting statements
4. Confidence score (0-100)

Return your analysis as JSON with this structure:
{
  "contradictions": [
    {
      "severity": "critical|moderate|minor",
      "description": "Description of the contradiction",
      "confidence": 85,
      "evidence": [
        {
          "documentId": "doc1",
          "pageNumber": 2,
          "text": "Conflicting statement",
          "lineNumbers": [14, 15]
        }
      ]
    }
  ]
}

If no contradictions are found, return an empty contradictions array.`;
}
function parseContradictions(response) {
  try {
    const text = response.content?.[0]?.text || "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      const contradictions = parsed.contradictions || [];
      return contradictions.map((c, i) => ({
        contradictionId: v4_default(),
        severity: c.severity || "moderate",
        description: c.description || "",
        confidence: c.confidence || 75,
        evidence: c.evidence || []
      }));
    }
  } catch (e) {
    logger.error("Failed to parse Bedrock response:", e);
  }
  return [];
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  handler
});
