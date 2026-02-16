import type { AISummary } from '@/utils/types';
import type { AIProvider, SummarizeOptions } from '../ai-service';
import { buildSystemPrompt, buildUserPrompt } from '../prompt-builder';
import { parseAIResponse } from '../response-parser';

export class KimiProvider implements AIProvider {
  name = 'Kimi (Moonshot)';
  private baseUrl: string;

  constructor(
    private apiKey: string,
    customBaseUrl?: string,
  ) {
    this.baseUrl = customBaseUrl || 'https://api.moonshot.cn';
  }

  async summarize(
    tweetText: string,
    options: SummarizeOptions,
  ): Promise<AISummary> {
    const systemPrompt = buildSystemPrompt(options.language);
    const userPrompt = buildUserPrompt(tweetText);

    const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: 'moonshot-v1-8k',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Kimi API error (${response.status}): ${error}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty response from Kimi');

    return parseAIResponse(text);
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'moonshot-v1-8k',
          messages: [{ role: 'user', content: 'Hi' }],
          max_tokens: 10,
        }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
