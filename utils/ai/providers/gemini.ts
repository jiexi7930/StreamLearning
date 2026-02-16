import type { AISummary } from '@/utils/types';
import type { AIProvider, SummarizeOptions } from '../ai-service';
import { buildSystemPrompt, buildUserPrompt } from '../prompt-builder';
import { parseAIResponse } from '../response-parser';

export class GeminiProvider implements AIProvider {
  name = 'Gemini (Google)';
  private baseUrl: string;

  constructor(
    private apiKey: string,
    customBaseUrl?: string,
  ) {
    this.baseUrl =
      customBaseUrl || 'https://generativelanguage.googleapis.com';
  }

  async summarize(
    tweetText: string,
    options: SummarizeOptions,
  ): Promise<AISummary> {
    const systemPrompt = buildSystemPrompt(options.language);
    const userPrompt = buildUserPrompt(tweetText);

    const response = await fetch(
      `${this.baseUrl}/v1beta/models/gemini-2.0-flash:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 1024,
          },
        }),
      },
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${error}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini');

    return parseAIResponse(text);
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.baseUrl}/v1beta/models?key=${this.apiKey}`,
      );
      return response.ok;
    } catch {
      return false;
    }
  }
}
