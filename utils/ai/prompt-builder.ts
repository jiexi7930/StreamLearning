const LANG_NAMES: Record<string, string> = {
  en: 'English',
  'zh-CN': 'Simplified Chinese',
  'zh-TW': 'Traditional Chinese',
  ja: 'Japanese',
  ko: 'Korean',
};

export function buildSystemPrompt(language: string): string {
  const langName = LANG_NAMES[language] || 'English';

  return `You are a content analyst. Analyze the following social media post and provide:
1. A concise TLDR summary (1-2 sentences)
2. Key points as bullet points (3-5 points)
3. If the post describes a process or tutorial, extract step-by-step instructions
4. A credibility score from 1-10 with a brief justification considering: specificity of claims, evidence provided, author expertise signals, presence of verifiable data

Respond in ${langName}.
Return ONLY valid JSON in this exact format (no markdown fences):
{"tldr":"...","keyPoints":["...","..."],"steps":["...","..."],"credibilityScore":7,"credibilityReason":"..."}

If steps are not applicable, set "steps" to null.`;
}

export function buildUserPrompt(tweetText: string): string {
  return `Analyze this post:\n\n${tweetText}`;
}
