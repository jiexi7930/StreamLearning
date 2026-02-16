import type { TweetData, AISummary } from './types';

/**
 * Generate markdown for a bookmarked tweet in "Original Text" mode (no AI).
 */
export function generateMarkdownOriginal(tweetData: TweetData): string {
  const lines: string[] = [];

  lines.push(`# ${tweetData.authorName} (@${tweetData.authorHandle})`);
  lines.push('');
  lines.push(`> Original post: [${tweetData.url}](${tweetData.url})`);
  if (tweetData.createdAt) {
    lines.push(`> Date: ${formatDate(tweetData.createdAt)}`);
  }
  lines.push(
    `> Likes: ${formatNumber(tweetData.metrics.likes)} | Retweets: ${formatNumber(tweetData.metrics.retweets)} | Replies: ${formatNumber(tweetData.metrics.replies)}${tweetData.metrics.views ? ` | Views: ${formatNumber(tweetData.metrics.views)}` : ''}`,
  );
  lines.push('');
  lines.push('---');
  lines.push('');

  // Original text
  lines.push('## Original Text');
  lines.push('');
  lines.push(tweetData.fullText);
  lines.push('');

  // Quoted tweet
  if (tweetData.quotedTweet) {
    lines.push(
      `### Quoted Tweet by @${tweetData.quotedTweet.authorHandle}`,
    );
    lines.push('');
    lines.push(`> ${tweetData.quotedTweet.fullText}`);
    lines.push('');
  }

  // Media
  if (tweetData.media.length > 0) {
    lines.push('## Media');
    lines.push('');
    for (const item of tweetData.media) {
      if (item.type === 'photo') {
        lines.push(
          `![${item.altText || 'Image'}](${item.url})`,
        );
      } else {
        lines.push(`- [${item.type}](${item.url})`);
      }
    }
    lines.push('');
  }

  // Links
  if (tweetData.entities.urls.length > 0) {
    lines.push('## Links');
    lines.push('');
    for (const link of tweetData.entities.urls) {
      lines.push(`- [${link.displayUrl}](${link.expandedUrl})`);
    }
    lines.push('');
  }

  // Hashtags
  if (tweetData.entities.hashtags.length > 0) {
    lines.push(
      `**Tags:** ${tweetData.entities.hashtags.map((t) => `#${t}`).join(' ')}`,
    );
    lines.push('');
  }

  lines.push('---');
  lines.push(`*Saved by StreamLearning on ${new Date().toISOString().split('T')[0]}*`);

  return lines.join('\n');
}

/**
 * Generate markdown for a bookmarked tweet with AI summary.
 */
export function generateMarkdownWithSummary(
  tweetData: TweetData,
  summary: AISummary,
): string {
  const lines: string[] = [];

  lines.push(`# ${tweetData.authorName} (@${tweetData.authorHandle})`);
  lines.push('');
  lines.push(`> Original post: [${tweetData.url}](${tweetData.url})`);
  if (tweetData.createdAt) {
    lines.push(`> Date: ${formatDate(tweetData.createdAt)}`);
  }
  lines.push(
    `> Credibility Score: ${summary.credibilityScore}/10 — ${summary.credibilityReason}`,
  );
  lines.push('');
  lines.push('---');
  lines.push('');

  // TLDR
  lines.push('## TLDR');
  lines.push('');
  lines.push(summary.tldr);
  lines.push('');

  // Key Points
  if (summary.keyPoints.length > 0) {
    lines.push('## Key Points');
    lines.push('');
    for (const point of summary.keyPoints) {
      lines.push(`- ${point}`);
    }
    lines.push('');
  }

  // Steps (if applicable)
  if (summary.steps && summary.steps.length > 0) {
    lines.push('## Step-by-Step');
    lines.push('');
    for (let i = 0; i < summary.steps.length; i++) {
      lines.push(`${i + 1}. ${summary.steps[i]}`);
    }
    lines.push('');
  }

  lines.push('---');
  lines.push('');

  // Original text in collapsible section
  lines.push('<details>');
  lines.push('<summary>Original Text</summary>');
  lines.push('');
  lines.push(tweetData.fullText);
  if (tweetData.quotedTweet) {
    lines.push('');
    lines.push(
      `**Quoted @${tweetData.quotedTweet.authorHandle}:** ${tweetData.quotedTweet.fullText}`,
    );
  }
  lines.push('');
  lines.push('</details>');
  lines.push('');

  // Media
  if (tweetData.media.length > 0) {
    lines.push('## Media');
    lines.push('');
    for (const item of tweetData.media) {
      if (item.type === 'photo') {
        lines.push(`![${item.altText || 'Image'}](${item.url})`);
      } else {
        lines.push(`- [${item.type}](${item.url})`);
      }
    }
    lines.push('');
  }

  // Links
  if (tweetData.entities.urls.length > 0) {
    lines.push('## Links');
    lines.push('');
    for (const link of tweetData.entities.urls) {
      lines.push(`- [${link.displayUrl}](${link.expandedUrl})`);
    }
    lines.push('');
  }

  lines.push('---');
  lines.push(`*Saved by StreamLearning on ${new Date().toISOString().split('T')[0]}*`);

  return lines.join('\n');
}

/**
 * Build a filename for the markdown file.
 */
export function buildFilename(tweetData: TweetData): string {
  const date = tweetData.createdAt
    ? new Date(tweetData.createdAt).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0];
  const handle = tweetData.authorHandle.replace(/[^a-zA-Z0-9_]/g, '');
  return `${handle}_${tweetData.id}_${date}`;
}

function formatDate(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoDate;
  }
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
