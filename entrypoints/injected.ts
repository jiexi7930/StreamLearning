/**
 * MAIN world script - injected into the page context to intercept fetch calls.
 * Detects when the user bookmarks a tweet by intercepting the CreateBookmark
 * GraphQL mutation, then fires a CustomEvent with the tweet ID.
 */
export default defineUnlistedScript(() => {
  const originalFetch = window.fetch;

  window.fetch = async function (...args: Parameters<typeof fetch>) {
    const [input, init] = args;
    const url =
      typeof input === 'string'
        ? input
        : input instanceof Request
          ? input.url
          : '';

    // Detect CreateBookmark GraphQL mutation
    if (url.includes('/i/api/graphql/') && url.includes('CreateBookmark')) {
      try {
        const body =
          typeof init?.body === 'string' ? JSON.parse(init.body) : null;
        const tweetId: string | undefined = body?.variables?.tweet_id;
        if (tweetId) {
          window.dispatchEvent(
            new CustomEvent('streamlearning:bookmark', {
              detail: { tweetId, timestamp: Date.now() },
            }),
          );
        }
      } catch {
        // Silently ignore parse errors
      }
    }

    return originalFetch.apply(this, args);
  };
});
