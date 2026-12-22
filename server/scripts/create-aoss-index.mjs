import sigv4Pkg from '@aws-sdk/signature-v4';
import credPkg from '@aws-sdk/credential-provider-node';
import httpPkg from '@aws-sdk/protocol-http';
import shaPkg from '@aws-crypto/sha256-js';
import stsPkg from '@aws-sdk/client-sts';

const { SignatureV4 } = sigv4Pkg;
const { defaultProvider } = credPkg;
const { HttpRequest } = httpPkg;
const { Sha256 } = shaPkg;
const { STSClient, AssumeRoleCommand } = stsPkg;

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

function requireArg(flag) {
  const v = getArg(flag);
  if (!v) {
    console.error(`Missing required argument ${flag}`);
    process.exit(1);
  }
  return v;
}

const endpoint = requireArg('--endpoint'); // e.g. https://xxxxx.us-east-1.aoss.amazonaws.com
const region = getArg('--region') || 'us-east-1';
const indexName = getArg('--index') || 'nyaya-legal-index';
const assumeRoleArn = getArg('--role-arn'); // optional
const recreate = getArg('--recreate') === 'true';

const url = new URL(endpoint);
const body = JSON.stringify({
  settings: { 'index.knn': true },
  mappings: {
    properties: {
      vector: {
        type: 'knn_vector',
        dimension: 1536,
        method: { name: 'hnsw', engine: 'faiss', space_type: 'l2' },
      },
      text: { type: 'text' },
      // Use text so Bedrock can store metadata as a simple value or JSON string
      metadata: { type: 'text' },
    },
  },
});

let credentials = defaultProvider();
if (assumeRoleArn) {
  const sts = new STSClient({ region });
  const assumed = await sts.send(
    new AssumeRoleCommand({
      RoleArn: assumeRoleArn,
      RoleSessionName: `nyaya-aoss-index-${Date.now()}`,
    })
  );
  if (!assumed.Credentials) {
    console.error('AssumeRole did not return credentials.');
    process.exit(1);
  }
  const { AccessKeyId, SecretAccessKey, SessionToken } = assumed.Credentials;
  if (!AccessKeyId || !SecretAccessKey) {
    console.error('AssumeRole returned incomplete credentials.');
    process.exit(1);
  }
  credentials = async () => ({
    accessKeyId: AccessKeyId,
    secretAccessKey: SecretAccessKey,
    sessionToken: SessionToken,
  });
}

const signer = new SignatureV4({
  credentials,
  region,
  service: 'aoss',
  sha256: Sha256,
});

async function signedFetch(method, path, requestBody) {
  const req = new HttpRequest({
    protocol: url.protocol,
    hostname: url.hostname,
    port: url.port ? Number(url.port) : undefined,
    method,
    path,
    headers: {
      host: url.hostname,
      ...(requestBody
        ? {
            'content-type': 'application/json',
            'content-length': Buffer.byteLength(requestBody).toString(),
          }
        : {}),
    },
    body: requestBody,
  });

  const signedReq = await signer.sign(req);
  const res = await fetch(`${url.origin}${path}`, {
    method: signedReq.method,
    headers: signedReq.headers,
    body: requestBody,
  });
  return res;
}

if (recreate) {
  const delRes = await signedFetch('DELETE', `/${encodeURIComponent(indexName)}`);
  const delText = await delRes.text();
  if (!(delRes.status === 200 || delRes.status === 404)) {
    console.error(`Index delete failed (${delRes.status}): ${delText}`);
    process.exit(1);
  }
}

const res = await signedFetch('PUT', `/${encodeURIComponent(indexName)}`, body);

const text = await res.text();
if (!res.ok) {
  console.error(`Index create failed (${res.status}): ${text}`);
  process.exit(1);
}

console.log(`Index '${indexName}' created/updated successfully.`);
console.log(text);

