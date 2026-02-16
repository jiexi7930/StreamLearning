import { settingsStorage, historyStorage, processedIdsStorage } from '@/utils/storage';
import {
  generateMarkdownOriginal,
  generateMarkdownWithSummary,
  buildFilename,
} from '@/utils/markdown-generator';
import { saveMarkdownFile } from '@/utils/file-saver';
import { createAIProvider } from '@/utils/ai/ai-service';
import type {
  ExtensionMessage,
  TweetData,
  AISummary,
  HistoryEntry,
  BookmarkCard,
} from '@/utils/types';

export default defineBackground(() => {
  // Register listener synchronously (critical for MV3 service worker)
  browser.runtime.onMessage.addListener(
    (message: ExtensionMessage, sender, sendResponse) => {
      handleMessage(message, sender)
        .then(sendResponse)
        .catch((err) => {
          console.error('[StreamLearning] Message handler error:', err);
          sendResponse({ error: err.message });
        });
      return true; // Keep channel open for async response
    },
  );

  console.log('[StreamLearning] Background service worker initialized');
});

async function handleMessage(
  message: ExtensionMessage,
  sender: browser.Runtime.MessageSender,
): Promise<unknown> {
  switch (message.type) {
    case 'BOOKMARK_DETECTED':
      return handleBookmarkDetected(message.payload.tweetData, sender);

    case 'GET_SETTINGS':
      return settingsStorage.getValue();

    case 'UPDATE_SETTINGS': {
      const current = await settingsStorage.getValue();
      await settingsStorage.setValue({ ...current, ...message.payload });
      return { success: true };
    }

    case 'GET_HISTORY':
      return historyStorage.getValue();

    case 'CLEAR_HISTORY':
      await historyStorage.setValue([]);
      return { success: true };

    case 'TEST_CONNECTION': {
      const s = await settingsStorage.getValue();
      if (!s.apiKey) return { success: false };
      try {
        const provider = createAIProvider(
          s.aiProvider,
          s.apiKey,
          s.customBaseUrl || undefined,
        );
        const ok = await provider.testConnection();
        return { success: ok };
      } catch {
        return { success: false };
      }
    }

    default:
      return { error: 'Unknown message type' };
  }
}

async function handleBookmarkDetected(
  tweetData: TweetData,
  sender: browser.Runtime.MessageSender,
): Promise<BookmarkCard> {
  // Check if already processed
  const processedIds = await processedIdsStorage.getValue();
  if (processedIds.includes(tweetData.id)) {
    return {
      id: tweetData.id,
      tweetData,
      markdown: '',
      createdAt: Date.now(),
      status: 'complete',
    };
  }

  const settings = await settingsStorage.getValue();

  let markdown: string;
  let summary: AISummary | undefined;

  if (settings.aiEnabled && settings.apiKey) {
    // Notify content script: summarizing
    if (sender.tab?.id) {
      browser.tabs.sendMessage(sender.tab.id, {
        type: 'CARD_STATUS_UPDATE',
        payload: { id: tweetData.id, status: 'summarizing' },
      }).catch(() => {}); // Ignore if content script isn't ready
    }

    try {
      const provider = createAIProvider(
        settings.aiProvider,
        settings.apiKey,
        settings.customBaseUrl || undefined,
      );
      summary = await provider.summarize(tweetData.fullText, {
        language: settings.language,
      });
      markdown = generateMarkdownWithSummary(tweetData, summary);
    } catch (err) {
      console.error('[StreamLearning] AI summarization failed:', err);
      // Fallback to original text on AI error
      markdown = generateMarkdownOriginal(tweetData);
    }
  } else {
    markdown = generateMarkdownOriginal(tweetData);
  }

  // Save the markdown file
  const filename = buildFilename(tweetData);
  try {
    await saveMarkdownFile(filename, markdown);
  } catch (err) {
    console.error('[StreamLearning] Failed to save file:', err);
  }

  // Save to history
  const historyEntry: HistoryEntry = {
    id: `${tweetData.id}_${Date.now()}`,
    tweetId: tweetData.id,
    authorHandle: tweetData.authorHandle,
    authorName: tweetData.authorName,
    tldr: summary?.tldr || tweetData.fullText.slice(0, 100) + (tweetData.fullText.length > 100 ? '...' : ''),
    originalUrl: tweetData.url,
    savedAt: Date.now(),
    aiUsed: !!summary,
    credibilityScore: summary?.credibilityScore,
  };

  const history = await historyStorage.getValue();
  await historyStorage.setValue([historyEntry, ...history]);

  // Mark as processed
  await processedIdsStorage.setValue([...processedIds, tweetData.id]);

  const result: BookmarkCard = {
    id: tweetData.id,
    tweetData,
    summary,
    markdown,
    createdAt: Date.now(),
    status: 'complete',
  };

  // Push result to content script for card overlay
  if (sender.tab?.id) {
    browser.tabs.sendMessage(sender.tab.id, {
      type: 'BOOKMARK_RESULT',
      payload: result,
    }).catch(() => {});
  }

  return result;
}
