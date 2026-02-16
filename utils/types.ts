export interface TweetData {
  id: string;
  fullText: string;
  authorName: string;
  authorHandle: string;
  createdAt: string;
  url: string;
  metrics: {
    replies: number;
    retweets: number;
    likes: number;
    views: number;
  };
  media: MediaItem[];
  quotedTweet?: TweetData;
  entities: {
    urls: { displayUrl: string; expandedUrl: string }[];
    hashtags: string[];
    mentions: string[];
  };
}

export interface MediaItem {
  type: 'photo' | 'video' | 'gif';
  url: string;
  altText?: string;
}

export interface BookmarkCard {
  id: string;
  tweetData: TweetData;
  summary?: AISummary;
  markdown: string;
  createdAt: number;
  status: 'extracting' | 'summarizing' | 'complete' | 'error';
  error?: string;
}

export interface AISummary {
  tldr: string;
  keyPoints: string[];
  steps?: string[];
  credibilityScore: number;
  credibilityReason: string;
}

export interface HistoryEntry {
  id: string;
  tweetId: string;
  authorHandle: string;
  authorName: string;
  tldr: string;
  originalUrl: string;
  savedAt: number;
  aiUsed: boolean;
  credibilityScore?: number;
}

export interface ExtensionSettings {
  aiEnabled: boolean;
  aiProvider: 'gemini' | 'claude' | 'qwen' | 'kimi' | 'zhipu';
  apiKey: string;
  customBaseUrl: string;
  language: 'zh-CN' | 'zh-TW' | 'en' | 'ja' | 'ko';
  theme: 'auto' | 'light' | 'dark';
  savePath: string;
  nativeHelperInstalled: boolean;
}

// Message types for communication between extension contexts
export type ExtensionMessage =
  | { type: 'BOOKMARK_DETECTED'; payload: { tweetData: TweetData } }
  | { type: 'BOOKMARK_RESULT'; payload: BookmarkCard }
  | { type: 'CARD_STATUS_UPDATE'; payload: { id: string; status: BookmarkCard['status']; error?: string } }
  | { type: 'GET_SETTINGS' }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<ExtensionSettings> }
  | { type: 'GET_HISTORY' }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'TEST_CONNECTION' };
