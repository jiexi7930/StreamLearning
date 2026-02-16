import type { AISummary } from '@/utils/types';
import type { AIProvider, SummarizeOptions } from '../ai-service';
import { buildSystemPrompt, buildUserPrompt } from '../prompt-builder';
import { parseAIResponse } from '../response-parser';

export class ZhipuProvider implements AIProvider {
  name = 'Zhipu (GLM)';
  private baseUrl: string;

  constructor(
    private apiKey: string,
    customBaseUrl?: string,
  ) {
    this.baseUrl = customBaseUrl || 'https://open.bigmodel.cn';
  }

  async summarize(
    tweetText: string,
    options: SummarizeOptions,
  ): Promise<AISummary> {
    const systemPrompt = buildSystemPrompt(options.language);
    const userPrompt = buildUserPrompt(tweetText);

    const response = await fetch(
      `${this.baseUrl}/api/paas/v4/chat/completions`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'glm-4-flash',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 1024,
        }),
      },
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Zhipu API error (${response.status}): ${error}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty response from Zhipu');

    return parseAIResponse(text);
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/paas/v4/chat/completions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model: 'glm-4-flash',
            messages: [{ role: 'user', content: 'Hi' }],
            max_tokens: 10,
          }),
        },
      );
      return response.ok;
    } catch {
      return false;
    }
  }
}
