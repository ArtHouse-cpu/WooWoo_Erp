import { S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';


const bucket=process.env.AWS_S3_BUCKET;
export const s3=new S3Client({
   region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
  requestChecksumCalculation: 'WHEN_REQUIRED',
});

export const createUploadUrl=async({key,contentType})=>{
    const command=new PutObjectCommand({
        Bucket:bucket,
        Key:key,
        ContentType:contentType,
    })
     return getSignedUrl(s3, command, {
    expiresIn: 60 * 10,
    signableHeaders: new Set(['content-type']),
  });
};

export const createViewUrl = async (key) => {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  return getSignedUrl(s3, command, { expiresIn: 60 * 10 });
};

export const headObject = (key) =>
  s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));

export const deleteObject = (key) =>
  s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));