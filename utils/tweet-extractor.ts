import type { TweetData, MediaItem } from './types';
import { expandTruncatedText, extractQuotedTweetDeep, detectArticleLink } from './deep-extractor';

/**
 * Find and extract tweet data from the DOM by tweet ID.
 * Performs deep extraction: expands truncated text, fetches quoted tweets.
 */
export async function extractTweetFromDOMDeep(tweetId: string): Promise<TweetData | null> {
  const articles = document.querySelectorAll('article[data-testid="tweet"]');

  for (const article of articles) {
    const statusLink = article.querySelector(
      `a[href*="/status/${tweetId}"]`,
    ) as HTMLAnchorElement | null;
    if (statusLink) {
      const tweetData = parseTweetArticle(article, tweetId, statusLink.href);

      // Deep extraction: expand "Show more" text
      const expanded = await expandTruncatedText(article);
      if (expanded) {
        tweetData.fullText = expanded;
      }

      // Deep extraction: better quoted tweet extraction
      const deepQuoted = extractQuotedTweetDeep(article);
      if (deepQuoted) {
        tweetData.quotedTweet = deepQuoted;
      }

      // Detect X Article links
      const articleUrl = detectArticleLink(article);
      if (articleUrl) {
        tweetData.entities.urls.push({
          displayUrl: 'X Article',
          expandedUrl: articleUrl,
        });
      }

      return tweetData;
    }
  }

  return null;
}

/**
 * Find and extract tweet data from the DOM by tweet ID (sync, no deep extraction).
 */
export function extractTweetFromDOM(tweetId: string): TweetData | null {
  const articles = document.querySelectorAll('article[data-testid="tweet"]');

  for (const article of articles) {
    const statusLink = article.querySelector(
      `a[href*="/status/${tweetId}"]`,
    ) as HTMLAnchorElement | null;
    if (statusLink) {
      return parseTweetArticle(article, tweetId, statusLink.href);
    }
  }

  return null;
}

function parseTweetArticle(
  article: Element,
  tweetId: string,
  statusUrl: string,
): TweetData {
  // Extract tweet text
  const textEl = article.querySelector('[data-testid="tweetText"]');
  const fullText = textEl?.textContent?.trim() || '';

  // Extract author info from User-Name container
  const userNameEl = article.querySelector('[data-testid="User-Name"]');
  const { authorName, authorHandle } = parseUserName(userNameEl);

  // Extract timestamp
  const timeEl = article.querySelector('time[datetime]');
  const createdAt = timeEl?.getAttribute('datetime') || '';

  // Extract engagement metrics
  const metrics = parseMetrics(article);

  // Extract media
  const media = parseMedia(article);

  // Extract quoted tweet (if present)
  const quotedTweet = parseQuotedTweet(article);

  // Extract entities (URLs, hashtags, mentions)
  const entities = parseEntities(textEl);

  // Build the full URL
  const url = statusUrl.startsWith('http')
    ? statusUrl
    : `https://x.com${statusUrl}`;

  return {
    id: tweetId,
    fullText,
    authorName,
    authorHandle,
    createdAt,
    url,
    metrics,
    media,
    quotedTweet,
    entities,
  };
}

function parseUserName(el: Element | null): {
  authorName: string;
  authorHandle: string;
} {
  if (!el) return { authorName: 'Unknown', authorHandle: 'unknown' };

  // The User-Name container typically has the display name and @handle
  const links = el.querySelectorAll('a');
  let authorName = '';
  let authorHandle = '';

  for (const link of links) {
    const href = link.getAttribute('href') || '';
    if (href.startsWith('/') && !href.includes('/status/')) {
      // This is a link to the user's profile
      const handle = href.replace(/^\//, '').replace(/\/$/, '');
      if (!authorHandle && handle) {
        authorHandle = handle;
      }
      // The first profile link with substantial text is likely the display name
      const text = link.textContent?.trim() || '';
      if (!authorName && text && !text.startsWith('@')) {
        authorName = text;
      }
    }
  }

  // Fallback: try to get handle from text containing @
  if (!authorHandle) {
    const allText = el.textContent || '';
    const handleMatch = allText.match(/@(\w+)/);
    if (handleMatch) {
      authorHandle = handleMatch[1];
    }
  }

  return { authorName: authorName || authorHandle, authorHandle };
}

function parseMetrics(article: Element): TweetData['metrics'] {
  const metrics = { replies: 0, retweets: 0, likes: 0, views: 0 };

  // Reply count
  const replyBtn = article.querySelector('[data-testid="reply"]');
  if (replyBtn) {
    metrics.replies = parseMetricValue(replyBtn.getAttribute('aria-label'));
  }

  // Retweet count
  const retweetBtn = article.querySelector('[data-testid="retweet"]');
  if (retweetBtn) {
    metrics.retweets = parseMetricValue(retweetBtn.getAttribute('aria-label'));
  }

  // Like count
  const likeBtn = article.querySelector('[data-testid="like"]');
  if (likeBtn) {
    metrics.likes = parseMetricValue(likeBtn.getAttribute('aria-label'));
  }

  // Views - often in the analytics link aria-label
  const viewsEl = article.querySelector('a[href*="/analytics"]');
  if (viewsEl) {
    metrics.views = parseMetricValue(viewsEl.getAttribute('aria-label'));
  }

  return metrics;
}

function parseMetricValue(ariaLabel: string | null): number {
  if (!ariaLabel) return 0;
  // aria-label format is like "123 replies", "1.2K likes", "45 Retweets"
  const match = ariaLabel.match(/([\d,.]+[KMB]?)\s/i);
  if (!match) return 0;

  let value = match[1].replace(/,/g, '');
  const multipliers: Record<string, number> = {
    K: 1_000,
    M: 1_000_000,
    B: 1_000_000_000,
  };
  const suffix = value.slice(-1).toUpperCase();
  if (multipliers[suffix]) {
    return Math.round(parseFloat(value.slice(0, -1)) * multipliers[suffix]);
  }
  return parseInt(value, 10) || 0;
}

function parseMedia(article: Element): MediaItem[] {
  const items: MediaItem[] = [];

  // Photos
  const photos = article.querySelectorAll('[data-testid="tweetPhoto"] img');
  for (const img of photos) {
    const src = img.getAttribute('src');
    if (src && !src.includes('profile_images')) {
      items.push({
        type: 'photo',
        url: src,
        altText: img.getAttribute('alt') || undefined,
      });
    }
  }

  // Videos
  const videos = article.querySelectorAll('video');
  for (const video of videos) {
    const src = video.getAttribute('src') || video.querySelector('source')?.getAttribute('src');
    if (src) {
      items.push({ type: 'video', url: src });
    }
  }

  return items;
}

function parseQuotedTweet(article: Element): TweetData | undefined {
  // Quoted tweets appear as a nested card-like container
  // Look for a nested tweet text element that's inside a quoted tweet wrapper
  const quotedContainer = article.querySelector(
    '[data-testid="quoteTweet"] [data-testid="tweetText"]',
  );
  if (!quotedContainer) return undefined;

  const quotedWrapper =
    quotedContainer.closest('[data-testid="quoteTweet"]') ||
    quotedContainer.parentElement?.parentElement;
  if (!quotedWrapper) return undefined;

  const text = quotedContainer.textContent?.trim() || '';
  const userEl = quotedWrapper.querySelector('[data-testid="User-Name"]');
  const { authorName, authorHandle } = parseUserName(userEl);
  const timeEl = quotedWrapper.querySelector('time[datetime]');

  // Try to find the quoted tweet's status link
  const statusLink = quotedWrapper.querySelector(
    'a[href*="/status/"]',
  ) as HTMLAnchorElement | null;
  const href = statusLink?.getAttribute('href') || '';
  const idMatch = href.match(/\/status\/(\d+)/);

  return {
    id: idMatch?.[1] || '',
    fullText: text,
    authorName,
    authorHandle,
    createdAt: timeEl?.getAttribute('datetime') || '',
    url: href ? `https://x.com${href}` : '',
    metrics: { replies: 0, retweets: 0, likes: 0, views: 0 },
    media: [],
    entities: { urls: [], hashtags: [], mentions: [] },
  };
}

function parseEntities(textEl: Element | null): TweetData['entities'] {
  const urls: TweetData['entities']['urls'] = [];
  const hashtags: string[] = [];
  const mentions: string[] = [];

  if (!textEl) return { urls, hashtags, mentions };

  const links = textEl.querySelectorAll('a');
  for (const link of links) {
    const href = link.getAttribute('href') || '';
    const text = link.textContent?.trim() || '';

    if (text.startsWith('#')) {
      hashtags.push(text.slice(1));
    } else if (text.startsWith('@')) {
      mentions.push(text.slice(1));
    } else if (href.startsWith('http') || href.startsWith('https://t.co')) {
      urls.push({ displayUrl: text, expandedUrl: href });
    }
  }

  return { urls, hashtags, mentions };
}
