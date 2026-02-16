import { settingsStorage } from './storage';
import { saveViaNativeHost } from './native-messenger';

/**
 * Save markdown content as a file.
 * Uses native messaging host for custom paths, falls back to chrome.downloads.
 */
export async function saveMarkdownFile(
  filename: string,
  content: string,
): Promise<void> {
  const settings = await settingsStorage.getValue();

  if (settings.nativeHelperInstalled && settings.savePath) {
    // Use native messaging host for custom save path
    const fullPath = `${settings.savePath}/${filename}.md`;
    const result = await saveViaNativeHost(fullPath, content);
    if (!result.success) {
      console.error('[StreamLearning] Native save failed:', result.error);
      // Fallback to downloads API
      await saveViaDownloads(filename, content);
    }
  } else {
    await saveViaDownloads(filename, content);
  }
}

async function saveViaDownloads(
  filename: string,
  content: string,
): Promise<void> {
  const base64 = btoa(unescape(encodeURIComponent(content)));
  const dataUrl = `data:text/markdown;base64,${base64}`;

  await browser.downloads.download({
    url: dataUrl,
    filename: `StreamLearning/${filename}.md`,
    saveAs: false,
    conflictAction: 'uniquify',
  });
}
