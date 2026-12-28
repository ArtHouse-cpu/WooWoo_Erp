import path from 'path';
import dotenv from 'dotenv';
import {fileURLToPath} from 'url';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Drive routes can load before server.js calls dotenv. Read src/.env here.
// Existing process env (Vercel) is left untouched; dotenv does not override it.
dotenv.config({path: path.join(__dirname, '../.env')});

const readEnv = name => String(process.env[name] || '').trim();

const getS3Config = () => {
  const bucket = readEnv('AWS_S3_BUCKET');
  const region = readEnv('AWS_REGION');
  const accessKeyId = readEnv('AWS_ACCESS_KEY_ID');
  const secretAccessKey = readEnv('AWS_SECRET_ACCESS_KEY');
  const missing = [
    !bucket && 'AWS_S3_BUCKET',
    !region && 'AWS_REGION',
    !accessKeyId && 'AWS_ACCESS_KEY_ID',
    !secretAccessKey && 'AWS_SECRET_ACCESS_KEY',
  ].filter(Boolean);

  if (missing.length) {
    const error = new Error(`S3 is not configured. Missing ${missing.join(', ')}.`);
    error.status = 500;
    throw error;
  }

  return {bucket, region, accessKeyId, secretAccessKey};
};

let client;
let clientKey = '';

const getS3Client = () => {
  const config = getS3Config();
  const nextKey = `${config.region}:${config.accessKeyId}`;
  if (!client || clientKey !== nextKey) {
    client = new S3Client({
      region: config.region,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      requestChecksumCalculation: 'WHEN_REQUIRED',
    });
    clientKey = nextKey;
  }
  return {client, bucket: config.bucket};
};

export const createUploadUrl = async ({key, contentType}) => {
  const {client: s3, bucket} = getS3Client();
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(s3, command, {
    expiresIn: 60 * 10,
    signableHeaders: new Set(['content-type']),
  });
};

export const createViewUrl = async key => {
  const {client: s3, bucket} = getS3Client();
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });
  return getSignedUrl(s3, command, {expiresIn: 60 * 10});
};

export const headObject = key => {
  const {client: s3, bucket} = getS3Client();
  return s3.send(new HeadObjectCommand({Bucket: bucket, Key: key}));
};

export const deleteObject = key => {
  const {client: s3, bucket} = getS3Client();
  return s3.send(new DeleteObjectCommand({Bucket: bucket, Key: key}));
};
