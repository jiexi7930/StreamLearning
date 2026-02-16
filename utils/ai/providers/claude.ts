import type { AISummary } from '@/utils/types';
import type { AIProvider, SummarizeOptions } from '../ai-service';
import { buildSystemPrompt, buildUserPrompt } from '../prompt-builder';
import { parseAIResponse } from '../response-parser';

export class ClaudeProvider implements AIProvider {
  name = 'Claude (Anthropic)';
  private baseUrl: string;

  constructor(
    private apiKey: string,
    customBaseUrl?: string,
  ) {
    this.baseUrl = customBaseUrl || 'https://api.anthropic.com';
  }

  async summarize(
    tweetText: string,
    options: SummarizeOptions,
  ): Promise<AISummary> {
    const systemPrompt = buildSystemPrompt(options.language);
    const userPrompt = buildUserPrompt(tweetText);

    const response = await fetch(`${this.baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Claude API error (${response.status}): ${error}`);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text;
    if (!text) throw new Error('Empty response from Claude');

    return parseAIResponse(text);
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Hi' }],
        }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
