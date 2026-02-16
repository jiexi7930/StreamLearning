import type { AISummary } from '@/utils/types';

/**
 * Parse the AI response into a structured AISummary.
 * Handles responses wrapped in markdown code fences or with extra whitespace.
 */
export function parseAIResponse(raw: string): AISummary {
  let cleaned = raw.trim();

  // Strip markdown code fences if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned
      .replace(/^```(?:json)?\s*\n?/, '')
      .replace(/\n?\s*```$/, '');
  }

  // Try to find JSON in the response if it's wrapped in other text
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }

  const parsed = JSON.parse(cleaned);

  return {
    tldr: String(parsed.tldr || ''),
    keyPoints: Array.isArray(parsed.keyPoints)
      ? parsed.keyPoints.map(String)
      : [],
    steps:
      parsed.steps && Array.isArray(parsed.steps)
        ? parsed.steps.map(String)
        : undefined,
    credibilityScore: Math.min(
      10,
      Math.max(1, Math.round(Number(parsed.credibilityScore) || 5)),
    ),
    credibilityReason: String(parsed.credibilityReason || ''),
  };
}
