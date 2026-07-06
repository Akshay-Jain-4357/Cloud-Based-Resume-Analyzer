import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';

const s3Enabled = !!(
  process.env.AWS_ACCESS_KEY_ID &&
  process.env.AWS_SECRET_ACCESS_KEY &&
  process.env.AWS_BUCKET_NAME
);

const s3Client = s3Enabled
  ? new S3Client({
      region: process.env.AWS_REGION || 'us-east-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    })
  : null;

const BUCKET_NAME = process.env.AWS_BUCKET_NAME || '';

export const uploadFile = async (
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<{ s3Key: string; s3Url: string }> => {
  const key = `${Date.now()}-${fileName}`;

  if (s3Enabled && s3Client) {
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: mimeType,
    });
    await s3Client.send(command);
    const url = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${key}`;
    return { s3Key: key, s3Url: url };
  } else {
    // Local development fallback
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const localPath = path.join(uploadDir, key);
    fs.writeFileSync(localPath, fileBuffer);
    
    // Return relative or mock path for URL
    return {
      s3Key: key,
      s3Url: `http://localhost:${process.env.PORT || 5000}/uploads/${key}`,
    };
  }
};

export const deleteFile = async (key: string): Promise<void> => {
  if (s3Enabled && s3Client) {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });
    await s3Client.send(command);
  } else {
    const filePath = path.join(__dirname, '../../uploads', key);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};
