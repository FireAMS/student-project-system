import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

@Injectable()
export class S3Service {

  private s3 = new S3Client({
    region: 'ap-south-1',
    credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  });

  async uploadFile(file: Express.Multer.File) {

    const bucket = 'student-project-submissions1';

    const key = Date.now() + '-' + file.originalname;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    await this.s3.send(command);

    return `https://${bucket}.s3.${'ap-south-1'}.amazonaws.com/${key}`;
  }
}