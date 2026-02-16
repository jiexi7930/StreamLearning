import { extractTweetFromDOMDeep } from '@/utils/tweet-extractor';
import type { ExtensionMessage, BookmarkCard } from '@/utils/types';
import { createShadowRootUi } from 'wxt/utils/content-script-ui/shadow-root';
import type { ContentScriptContext } from 'wxt/utils/content-script-context';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { CardStack } from '@/components/CardStack';
// @ts-expect-error -- raw CSS import
import cardStyles from './style.css?raw';

export default defineContentScript({
  matches: ['https://x.com/*', 'https://twitter.com/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'manual',

  async main(ctx: ContentScriptContext) {
    console.log('[StreamLearning] Content script loaded');

    // Inject the MAIN world script to intercept fetch calls
    injectMainWorldScript();

    // Listen for bookmark events from the MAIN world script
    window.addEventListener('streamlearning:bookmark', ((
      event: CustomEvent<{ tweetId: string; timestamp: number }>,
    ) => {
      const { tweetId } = event.detail;
      console.log('[StreamLearning] Bookmark detected:', tweetId);
      handleBookmark(tweetId);
    }) as EventListener);

    // Mount the card stack overlay using Shadow DOM
    try {
      const ui = await createShadowRootUi(ctx, {
        name: 'streamlearning-cards',
        position: 'overlay',
        anchor: 'body',
        onMount(container, shadow) {
          // Inject styles into shadow root
          const style = document.createElement('style');
          style.textContent = cardStyles;
          shadow.appendChild(style);

          const root = ReactDOM.createRoot(container);
          root.render(React.createElement(CardStack));
          return root;
        },
        onRemove(root) {
          root?.unmount();
        },
      });
      ui.mount();
    } catch (err) {
      console.error('[StreamLearning] Failed to mount card overlay:', err);
    }
  },
});

function injectMainWorldScript() {
  const script = document.createElement('script');
  script.src = browser.runtime.getURL('/injected.js');
  script.onload = () => script.remove();
  (document.head || document.documentElement).appendChild(script);
}

async function handleBookmark(tweetId: string) {
  // Small delay to let the DOM settle after the bookmark action
  await new Promise((resolve) => setTimeout(resolve, 300));

  // Extract tweet data from the DOM with deep extraction
  const tweetData = await extractTweetFromDOMDeep(tweetId);
  if (!tweetData) {
    console.warn('[StreamLearning] Could not extract tweet:', tweetId);
    return;
  }

  console.log('[StreamLearning] Extracted tweet data:', tweetData);

  // Send to background for processing
  try {
    const result = (await browser.runtime.sendMessage({
      type: 'BOOKMARK_DETECTED',
      payload: { tweetData },
    } satisfies ExtensionMessage)) as BookmarkCard;

    console.log('[StreamLearning] Bookmark processed:', result.status);
  } catch (err) {
    console.error('[StreamLearning] Failed to process bookmark:', err);
  }
}
