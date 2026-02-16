import type { TweetData } from './types';

/**
 * Attempt to expand truncated text by clicking "Show more" button.
 * Returns the expanded text or null if not applicable.
 */
export async function expandTruncatedText(
  article: Element,
): Promise<string | null> {
  const showMoreBtn = article.querySelector(
    '[data-testid="tweet-text-show-more-link"]',
  ) as HTMLElement | null;

  if (!showMoreBtn) return null;

  showMoreBtn.click();
  await waitForDOMChange(article, 2000);

  const textEl = article.querySelector('[data-testid="tweetText"]');
  return textEl?.textContent?.trim() || null;
}

/**
 * Extract quoted tweet data from a nested quote container.
 */
export function extractQuotedTweetDeep(
  article: Element,
): TweetData | undefined {
  // Look for quoted tweet container
  const quoteContainer = article.querySelector(
    '[data-testid="quoteTweet"]',
  );
  if (!quoteContainer) return undefined;

  const textEl = quoteContainer.querySelector('[data-testid="tweetText"]');
  const text = textEl?.textContent?.trim() || '';

  const userEl = quoteContainer.querySelector('[data-testid="User-Name"]');
  const links = userEl?.querySelectorAll('a') || [];
  let authorHandle = '';
  let authorName = '';

  for (const link of links) {
    const href = link.getAttribute('href') || '';
    if (href.startsWith('/') && !href.includes('/status/')) {
      if (!authorHandle) authorHandle = href.replace(/^\//, '');
      const linkText = link.textContent?.trim() || '';
      if (!authorName && linkText && !linkText.startsWith('@')) {
        authorName = linkText;
      }
    }
  }

  const timeEl = quoteContainer.querySelector('time[datetime]');
  const statusLink = quoteContainer.querySelector(
    'a[href*="/status/"]',
  ) as HTMLAnchorElement | null;
  const href = statusLink?.getAttribute('href') || '';
  const idMatch = href.match(/\/status\/(\d+)/);

  // Attempt to expand quoted tweet text too
  const showMoreBtn = quoteContainer.querySelector(
    '[data-testid="tweet-text-show-more-link"]',
  ) as HTMLElement | null;
  if (showMoreBtn) {
    showMoreBtn.click();
    // Don't await here, just try to click
  }

  return {
    id: idMatch?.[1] || '',
    fullText: text,
    authorName: authorName || authorHandle,
    authorHandle,
    createdAt: timeEl?.getAttribute('datetime') || '',
    url: href ? `https://x.com${href}` : '',
    metrics: { replies: 0, retweets: 0, likes: 0, views: 0 },
    media: [],
    entities: { urls: [], hashtags: [], mentions: [] },
  };
}

/**
 * Detect if a tweet contains an X Article link and extract its URL.
 */
export function detectArticleLink(article: Element): string | null {
  const links = article.querySelectorAll('a[href*="/articles/"]');
  for (const link of links) {
    const href = link.getAttribute('href');
    if (href && href.includes('/articles/')) {
      return href.startsWith('http') ? href : `https://x.com${href}`;
    }
  }
  return null;
}

/**
 * Wait for a DOM change within an element (e.g., after clicking "Show more").
 */
function waitForDOMChange(
  element: Element,
  timeoutMs: number,
): Promise<void> {
  return new Promise((resolve) => {
    const observer = new MutationObserver(() => {
      observer.disconnect();
      resolve();
    });
    observer.observe(element, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    setTimeout(() => {
      observer.disconnect();
      resolve();
    }, timeoutMs);
  });
}
