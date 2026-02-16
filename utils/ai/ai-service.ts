import type { AISummary, ExtensionSettings } from '@/utils/types';
import { GeminiProvider } from './providers/gemini';
import { ClaudeProvider } from './providers/claude';
import { QwenProvider } from './providers/qwen';
import { KimiProvider } from './providers/kimi';
import { ZhipuProvider } from './providers/zhipu';

export interface AIProvider {
  name: string;
  summarize(tweetText: string, options: SummarizeOptions): Promise<AISummary>;
  testConnection(): Promise<boolean>;
}

export interface SummarizeOptions {
  language: string;
}

export function createAIProvider(
  provider: ExtensionSettings['aiProvider'],
  apiKey: string,
  customBaseUrl?: string,
): AIProvider {
  switch (provider) {
    case 'gemini':
      return new GeminiProvider(apiKey, customBaseUrl);
    case 'claude':
      return new ClaudeProvider(apiKey, customBaseUrl);
    case 'qwen':
      return new QwenProvider(apiKey, customBaseUrl);
    case 'kimi':
      return new KimiProvider(apiKey, customBaseUrl);
    case 'zhipu':
      return new ZhipuProvider(apiKey, customBaseUrl);
  }
}
