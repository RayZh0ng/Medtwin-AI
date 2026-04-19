import { Injectable, Logger } from '@nestjs/common';
import type { JSONSchema7 } from '@ai-sdk/provider';
import { createOpenAI } from '@ai-sdk/openai';
import { generateObject, generateText, jsonSchema } from 'ai';

const openai = createOpenAI({
  apiKey: process.env.AI_API_KEY,
  baseURL: process.env.AI_BASE_URL,
});

export interface VisionImagePart {
  data: Buffer;
  mediaType: string;
}

export interface AIRequest {
  system?: string;
  prompt: string;
  data?: Record<string, unknown>;
  schema?: object;
  model?: string;
  /** 传入后使用多模态 messages（文本 + 图片），需 AI_MODEL 为支持视觉的模型 */
  vision?: { images: VisionImagePart[] };
}

export interface AIResponse {
  text: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);

  private replaceVariables(text: string, data?: Record<string, unknown>): string {
    if (!data) return text;
    return text.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
      const value = data[key] as string | number | boolean | object | null;
      if (value === undefined) return `{{${key}}}`;
      if (typeof value === 'object') return JSON.stringify(value);
      return String(value);
    });
  }

  async chat(request: AIRequest): Promise<AIResponse> {
    const { system, prompt, data, model = process.env.AI_MODEL } = request;
    const resolvedPrompt = this.replaceVariables(prompt, data);

    const messages: { role: 'system' | 'user'; content: string }[] = [];
    if (system) {
      messages.push({ role: 'system', content: system });
    }
    messages.push({ role: 'user', content: resolvedPrompt });

    const result = await generateText({
      model: openai(model),
      messages,
    });

    return {
      text: result.text,
      usage: result.usage
        ? {
            promptTokens: result.usage.inputTokens,
            completionTokens: result.usage.outputTokens,
            totalTokens: result.usage.inputTokens + result.usage.outputTokens,
          }
        : undefined,
    };
  }

  async analyze<T = Record<string, unknown>>(request: AIRequest): Promise<T> {
    const { system, prompt, data, schema, model = process.env.AI_MODEL, vision } = request;
    const resolvedPrompt = this.replaceVariables(prompt, data);
    const schemaHint = '\n\n请严格生成符合 Schema 的对象；所有面向用户的字符串为简体中文。';
    const visionImages = vision?.images?.filter((i) => i.data?.length) ?? [];

    if (schema) {
      try {
        if (visionImages.length > 0) {
          const result = await generateObject({
            model: openai(model),
            system,
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: `${resolvedPrompt}${schemaHint}` },
                  ...visionImages.map((img) => ({
                    type: 'image' as const,
                    image: img.data,
                    mediaType: img.mediaType,
                  })),
                ],
              },
            ],
            schema: jsonSchema(schema as JSONSchema7),
            schemaName: 'structured_json_result',
            schemaDescription: '结构化 JSON 输出',
          });
          return result.object as T;
        }
        const result = await generateObject({
          model: openai(model),
          system,
          prompt: `${resolvedPrompt}${schemaHint}`,
          schema: jsonSchema(schema as JSONSchema7),
          schemaName: 'structured_json_result',
          schemaDescription: '结构化 JSON 输出',
        });
        return result.object as T;
      } catch (err) {
        this.logger.warn(
          `generateObject 失败: ${err instanceof Error ? err.message : String(err)}`
        );
        throw err;
      }
    }

    if (visionImages.length > 0) {
      const result = await generateText({
        model: openai(model),
        system,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: resolvedPrompt },
              ...visionImages.map((img) => ({
                type: 'image' as const,
                image: img.data,
                mediaType: img.mediaType,
              })),
            ],
          },
        ],
      });
      return { text: result.text } as T;
    }

    const messages: { role: 'system' | 'user'; content: string }[] = [];
    if (system) {
      messages.push({ role: 'system', content: system });
    }
    messages.push({ role: 'user', content: resolvedPrompt });

    const result = await generateText({
      model: openai(model),
      messages,
    });
    return { text: result.text } as T;
  }
}
