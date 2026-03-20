import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { SeaweedfsService } from './seaweedfs.service';

@Module({
  controllers: [UploadController],
  providers: [SeaweedfsService],
  exports: [SeaweedfsService],
})
export class UploadModule {}
