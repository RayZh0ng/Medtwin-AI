import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Param,
  Res,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiConsumes,
  ApiQuery,
} from '@nestjs/swagger';
import { Response } from 'express';
import { SeaweedfsService } from './seaweedfs.service';

// 修复中文文件名乱码的工具函数
// multer/busboy 在处理 multipart/form-data 时，可能会将 UTF-8 编码的文件名
// 错误地解释为 Latin-1，导致中文乱码。此函数尝试修复该问题。
// 参考：https://github.com/mscdex/busboy/issues/339
// 解决方案：将 Latin-1 字节序列重新解释为 UTF-8
function decodeFilename(filename: string): string {
  if (!filename) return filename;

  try {
    // 如果文件名已经包含中文字符，说明编码正确，直接返回
    // 这样可以兼容已经正确编码的文件名（如某些客户端已经正确处理）
    if (/[\u4e00-\u9fa5]/.test(filename)) {
      return filename;
    }

    // busboy 默认使用 latin1 解析参数，导致 UTF-8 编码的中文被错误解释
    // 尝试将文件名从 Latin-1 重新解释为 UTF-8
    const decoded = Buffer.from(filename, 'latin1').toString('utf8');

    // 如果解码后的字符串包含中文字符，说明原始文件名确实是编码错误的
    // 使用解码后的结果
    if (/[\u4e00-\u9fa5]/.test(decoded)) {
      return decoded;
    }

    // 如果原始文件名包含乱码特征（Latin-1 扩展字符，如 ä, æ, å 等）
    // 且解码后的字符串与原始不同，使用解码后的结果
    // 这样可以修复包含空格或其他分隔符的乱码文件名
    const hasGarbledChars = /[ä-ÿ\u00C0-\u00FF]/.test(filename);
    if (hasGarbledChars && decoded !== filename) {
      return decoded;
    }

    // 如果文件名看起来正常，直接返回
    return filename;
  } catch {
    // 如果解码失败，返回原始文件名
    return filename;
  }
}

// 自定义存储配置，处理中文文件名编码
const utf8Storage = memoryStorage();

@ApiTags('文件上传')
@Controller('upload')
export class UploadController {
  constructor(private readonly seaweedfsService: SeaweedfsService) {}

  @Post()
  @ApiOperation({ summary: '上传单个文件' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: '要上传的文件',
        },
        folder: {
          type: 'string',
          description: '存储路径（默认: reports）',
          default: 'reports',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: '文件上传成功' })
  @ApiResponse({ status: 400, description: '未提供文件' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: utf8Storage,
      // 确保 multer 正确处理 UTF-8 编码的文件名
      fileFilter: (req, file, cb) => {
        // 修复文件名的编码问题
        if (file.originalname) {
          file.originalname = decodeFilename(file.originalname);
        }
        cb(null, true);
      },
    })
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder: string = 'reports'
  ) {
    if (!file) {
      throw new BadRequestException('未提供文件');
    }

    // 确保文件名正确解码
    const decodedFilename = decodeFilename(file.originalname);

    const result = await this.seaweedfsService.uploadFile(
      file.buffer,
      decodedFilename,
      file.mimetype,
      folder
    );

    return {
      success: true,
      url: result.url,
      key: result.key,
      filename: decodedFilename,
      size: file.size,
      contentType: file.mimetype,
    };
  }

  @Post('batch')
  @ApiOperation({ summary: '批量上传文件' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: '要上传的文件列表',
        },
        folder: {
          type: 'string',
          description: '存储路径（默认: reports）',
          default: 'reports',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: '文件上传成功' })
  @ApiResponse({ status: 400, description: '未提供文件' })
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: utf8Storage,
      fileFilter: (req, file, cb) => {
        if (file.originalname) {
          file.originalname = decodeFilename(file.originalname);
        }
        cb(null, true);
      },
    })
  )
  async uploadBatch(
    @UploadedFile() files: Express.Multer.File[],
    @Body('folder') folder: string = 'reports'
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('未提供文件');
    }

    const results = await Promise.all(
      files.map((file) => {
        const decodedFilename = decodeFilename(file.originalname);
        return this.seaweedfsService.uploadFile(
          file.buffer,
          decodedFilename,
          file.mimetype,
          folder
        );
      })
    );

    return {
      success: true,
      count: results.length,
      files: results.map((result, index) => ({
        url: result.url,
        key: result.key,
        filename: decodeFilename(files[index].originalname),
        size: files[index].size,
        contentType: files[index].mimetype,
      })),
    };
  }

  @Get('download')
  @ApiOperation({ summary: '获取文件签名下载链接' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['key'],
      properties: {
        key: {
          type: 'string',
          description: '文件路径（如 reports/123456-file.pdf）',
        },
        expires: {
          type: 'number',
          description: '链接有效期（秒，默认 3600）',
          default: 3600,
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: '签名链接已生成' })
  @ApiResponse({ status: 400, description: '缺少文件路径参数' })
  async getDownloadUrl(@Query('key') key: string, @Query('expires') expires: number = 3600) {
    if (!key) {
      throw new BadRequestException('文件路径参数缺失');
    }

    const url = await this.seaweedfsService.getSignedDownloadUrl(key, expires);

    return {
      success: true,
      url,
      expiresIn: expires,
    };
  }

  @Delete(':key')
  @ApiOperation({ summary: '删除文件' })
  @ApiResponse({ status: 200, description: '文件删除成功' })
  @ApiResponse({ status: 400, description: '缺少文件路径参数' })
  async deleteFile(@Param('key') key: string) {
    if (!key) {
      throw new BadRequestException('文件路径参数缺失');
    }

    await this.seaweedfsService.deleteFile(decodeURIComponent(key));

    return {
      success: true,
      message: '文件删除成功',
    };
  }

  @Get('preview')
  @ApiOperation({ summary: '预览文本文件（正确设置 Content-Type）' })
  @ApiQuery({ name: 'key', description: '文件路径（如 reports/xxx.txt）', required: true })
  @ApiResponse({ status: 200, description: '返回文件内容' })
  @ApiResponse({ status: 400, description: '缺少文件路径' })
  @ApiResponse({ status: 404, description: '文件不存在' })
  async previewFile(@Query('key') key: string, @Res() res: Response) {
    if (!key) {
      throw new BadRequestException('缺少文件路径参数');
    }

    const decodedKey = decodeURIComponent(key);

    try {
      const { body, contentType } = await this.seaweedfsService.getFile(decodedKey);

      const isTextFile =
        contentType.startsWith('text/') ||
        contentType.includes('application/json') ||
        decodedKey.match(/\.(txt|md|json|csv|xml|html|htm|css|js|yaml|yml)$/i);

      if (isTextFile) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.send(body);
      } else {
        res.setHeader('Content-Type', contentType);
        res.send(body);
      }
    } catch (error) {
      const err = error as unknown as {
        name?: string;
        $metadata?: { httpStatusCode?: number };
        message?: string;
      };
      if (err.name === 'NoSuchKey' || err.$metadata?.httpStatusCode === 404) {
        throw new BadRequestException('文件不存在或无法访问');
      }
      throw new BadRequestException('文件读取失败: ' + (err.message || String(error)));
    }
  }
}
