import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ChatHistoryService } from './chat-history.service';
import { CreateChatHistoryDto, QueryChatHistoryDto } from './dto/chat-history.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, CurrentUserPayload } from '../auth/decorators/current-user.decorator';

@ApiTags('AI健康助手')
@Controller('chat-history')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatHistoryController {
  constructor(private readonly chatHistoryService: ChatHistoryService) {}

  @Post('send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '发送消息并获取AI回复（推荐）' })
  @ApiResponse({ status: 200, description: '返回AI回复，同时保存聊天记录' })
  async sendMessage(@CurrentUser() user: CurrentUserPayload, @Body('message') message: string) {
    return this.chatHistoryService.sendMessage(user.userId, message);
  }

  @Post()
  @ApiOperation({ summary: '保存聊天记录' })
  @ApiResponse({ status: 201, description: '记录保存成功' })
  async create(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateChatHistoryDto) {
    return this.chatHistoryService.saveMessage(user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取聊天记录列表' })
  @ApiQuery({ name: 'limit', required: false, description: '返回数量限制', example: 20 })
  @ApiQuery({ name: 'offset', required: false, description: '偏移量', example: 0 })
  @ApiResponse({ status: 200, description: '返回聊天记录列表' })
  async findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: QueryChatHistoryDto,
  ) {
    return this.chatHistoryService.findAll(user.userId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取单条聊天记录' })
  @ApiResponse({ status: 200, description: '返回聊天记录详情' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.chatHistoryService.findOne(id, user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除单条聊天记录' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async delete(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.chatHistoryService.delete(id, user.userId);
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '清空所有聊天记录' })
  @ApiResponse({ status: 200, description: '清空成功' })
  async deleteAll(@CurrentUser() user: CurrentUserPayload) {
    return this.chatHistoryService.deleteAll(user.userId);
  }
}
