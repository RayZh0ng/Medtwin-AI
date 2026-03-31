import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 支持 URL 编码表单（包含中文文件名）
  app.use(express.urlencoded({ extended: true, limit: '50mb', parameterLimit: 50000 }));
  app.use(express.json({ limit: '50mb' }));

  const config = new DocumentBuilder()
    .setTitle('MedTwin API')
    .setDescription('MedTwin API description')
    .setVersion('1.0')
    .addTag('MedTwin')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  await app.listen(3010);
}
bootstrap();
