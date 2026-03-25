import { Injectable } from '@nestjs/common';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

const openai = createOpenAI({
  apiKey: process.env.AI_API_KEY,
  baseURL: process.env.AI_BASE_URL,
});

export interface AIRequest {
  system?: string;
  prompt: string;
  data?: Record<string, unknown>;
  schema?: object;
  model?: string;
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
    const { system, prompt, data, schema, model = process.env.AI_MODEL } = request;
    const resolvedPrompt = this.replaceVariables(prompt, data);

    const messages: { role: 'system' | 'user'; content: string }[] = [];
    if (system) {
      messages.push({ role: 'system', content: system });
    }
    messages.push({
      role: 'user',
      content: schema ? `${resolvedPrompt}\n\n请以 JSON 格式返回结果。` : resolvedPrompt,
    });

    const result = await generateText({
      model: openai(model),
      messages,
      ...(schema ? { schema } : {}),
    });

    if (schema) {
      try {
        return JSON.parse(result.text) as T;
      } catch {
        return { text: result.text } as T;
      }
    }
    return { text: result.text } as T;
  }
}
