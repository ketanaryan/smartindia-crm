import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function isS3Configured(): boolean {
  return Boolean(
    process.env.S3_ENDPOINT &&
      process.env.S3_BUCKET &&
      process.env.S3_ACCESS_KEY &&
      process.env.S3_SECRET_KEY
  );
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sanitizeKey(rawKey: string): string {
  const cleaned = rawKey.replace(/[^a-zA-Z0-9._/-]/g, '_').replace(/\.+/g, '.').replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('..')) {
    throw new Error('Invalid file key');
  }
  return cleaned;
}

async function s3Request(method: 'PUT' | 'GET', key: string, body?: Buffer, contentType?: string) {
  const endpoint = process.env.S3_ENDPOINT!.replace(/\/+$/, '');
  const bucket = process.env.S3_BUCKET!;
  const accessKey = process.env.S3_ACCESS_KEY!;
  const secretKey = process.env.S3_SECRET_KEY!;
  const region = process.env.S3_REGION || 'us-east-1';

  const targetUrl = new URL(`${endpoint}/${bucket}/${key}`);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(body || '');

  const headers: Record<string, string> = {
    host: targetUrl.host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };
  if (contentType) headers['content-type'] = contentType;

  const signedHeaderKeys = Object.keys(headers).sort();
  const canonicalHeaders = signedHeaderKeys.map((k) => `${k}:${headers[k]}\n`).join('');
  const signedHeaders = signedHeaderKeys.join(';');

  const canonicalRequest = [
    method,
    targetUrl.pathname,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, 's3');
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  const authHeader = `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return fetch(targetUrl.toString(), {
    method,
    headers: {
      ...headers,
      Authorization: authHeader,
    },
    body: body ? new Uint8Array(body) : undefined,
  });
}

export async function saveStoredFile(options: {
  originalName: string;
  buffer: Buffer;
  contentType: string;
  ownerId: string;
}): Promise<{ key: string; url: string }> {
  if (options.buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('File exceeds 10 MB limit');
  }
  const safeName = options.originalName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'file';
  const key = sanitizeKey(`crm/${options.ownerId}/${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeName}`);

  if (isS3Configured()) {
    const res = await s3Request('PUT', key, options.buffer, options.contentType);
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`S3/MinIO upload failed (${res.status}): ${errText.slice(0, 200)}`);
    }
  } else {
    const destPath = path.join(UPLOAD_DIR, key);
    await fs.mkdir(path.dirname(destPath), { recursive: true });
    await fs.writeFile(destPath, options.buffer);
  }

  return {
    key,
    url: `/api/storage/file?key=${encodeURIComponent(key)}`,
  };
}

export async function readStoredFile(rawKey: string): Promise<{ buffer: Buffer; contentType: string; fileName: string }> {
  const key = sanitizeKey(rawKey);
  const fileName = path.basename(key);
  const ext = path.extname(fileName).toLowerCase();
  const contentType =
    ext === '.pdf'
      ? 'application/pdf'
      : ext === '.png'
      ? 'image/png'
      : ext === '.jpg' || ext === '.jpeg'
      ? 'image/jpeg'
      : ext === '.json'
      ? 'application/json'
      : 'application/octet-stream';

  if (isS3Configured()) {
    const res = await s3Request('GET', key);
    if (!res.ok) {
      throw new Error(`File not found in S3/MinIO (${res.status})`);
    }
    const arr = await res.arrayBuffer();
    return {
      buffer: Buffer.from(arr),
      contentType: res.headers.get('content-type') || contentType,
      fileName,
    };
  }

  const filePath = path.join(UPLOAD_DIR, key);
  const buffer = await fs.readFile(filePath);
  return { buffer, contentType, fileName };
}
