import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';
import { requireEnv } from '../config/env';

@Injectable()
export class SeaweedfsService {
  private client: S3Client;
  private bucket: string;
  private filerUrl: string;

  constructor() {
    const isProduction = process.env.NODE_ENV === 'production';
    const accessKeyId = isProduction
      ? requireEnv('SEAWEED_ACCESS_KEY')
      : process.env.SEAWEED_ACCESS_KEY || 'admin';
    const secretAccessKey = isProduction
      ? requireEnv('SEAWEED_SECRET_KEY')
      : process.env.SEAWEED_SECRET_KEY || 'admin123456';

    this.client = new S3Client({
      endpoint: process.env.SEAWEEDFS_S3_ENDPOINT || 'http://localhost:8333',
      region: process.env.SEAWEEDFS_S3_REGION || 'us-east-1',
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
      forcePathStyle: true,
    });
    this.bucket = process.env.SEAWEEDFS_S3_BUCKET || 'medtwin-bucket';
    this.filerUrl = process.env.SEAWEEDFS_FILER_URL || 'http://localhost:8888';
  }

  async uploadFile(
    buffer: Buffer,
    filename: string,
    contentType: string,
    folder = 'reports'
  ): Promise<{ url: string; key: string }> {
    const key = `${folder}/${Date.now()}-${filename}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      })
    );

    return {
      url: `${this.filerUrl}/buckets/${this.bucket}/${key}`,
      key,
    };
  }

  async getSignedDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    return getSignedUrl(this.client, command, { expiresIn });
  }

  async deleteFile(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );
  }

  async getFile(key: string): Promise<{ body: Buffer; contentType: string }> {
    const response = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );
    const byteArray = await response.Body.transformToByteArray();
    const body = Buffer.from(byteArray);
    const contentType = response.ContentType || 'application/octet-stream';
    return { body, contentType };
  }

  getFilerUrl(): string {
    return `${this.filerUrl}/buckets/${this.bucket}`;
  }
}
