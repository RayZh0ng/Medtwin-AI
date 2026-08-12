import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import { getBooleanEnv } from './config/env';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 支持 URL 编码表单（包含中文文件名）
  app.use(express.urlencoded({ extended: true, limit: '50mb', parameterLimit: 50000 }));
  app.use(express.json({ limit: '50mb' }));

  const isProduction = process.env.NODE_ENV === 'production';
  if (getBooleanEnv('ENABLE_SWAGGER', !isProduction)) {
    const config = new DocumentBuilder()
      .setTitle('MedTwin API')
      .setDescription('MedTwin API description')
      .setVersion('1.0')
      .addTag('MedTwin')
      .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'bearer')
      .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, documentFactory);
  }

  const corsOrigins = (process.env.CORS_ORIGINS ?? (isProduction ? '' : 'http://localhost:5173'))
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (corsOrigins.length > 0) {
    app.enableCors({ origin: corsOrigins, credentials: true });
  }

  // 全局 BigInt 序列化：将 bigint 转为 number
  const originalJson = JSON.stringify;
  JSON.stringify = function (value, replacer, space) {
    return originalJson.call(
      this,
      value,
      (k, v) => {
        if (typeof v === 'bigint') return Number(v);
        if (typeof replacer === 'function') {
          return (replacer as (k: string, v: unknown) => unknown)(k, v);
        }
        return v;
      },
      space
    );
  };

  const port = Number(process.env.PORT ?? 3010);
  await app.listen(port);
}
bootstrap();
