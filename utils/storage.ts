import { storage } from 'wxt/utils/storage';
import type { ExtensionSettings, HistoryEntry } from './types';

export const settingsStorage = storage.defineItem<ExtensionSettings>(
  'local:settings',
  {
    defaultValue: {
      aiEnabled: true,
      aiProvider: 'gemini',
      apiKey: '',
      customBaseUrl: '',
      language: 'en',
      theme: 'auto',
      savePath: '',
      nativeHelperInstalled: false,
    },
  },
);

export const historyStorage = storage.defineItem<HistoryEntry[]>(
  'local:history',
  {
    defaultValue: [],
  },
);

export const processedIdsStorage = storage.defineItem<string[]>(
  'local:processedIds',
  {
    defaultValue: [],
  },
);
