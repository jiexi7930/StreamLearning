import en from './locales/en';
import zhCN from './locales/zh-CN';
import zhTW from './locales/zh-TW';
import ja from './locales/ja';
import ko from './locales/ko';

type TranslationKey = keyof typeof en;

const locales: Record<string, Record<string, string>> = {
  en,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  ja,
  ko,
};

export function t(key: TranslationKey, language: string): string {
  const locale = locales[language] || locales.en;
  return locale[key] || en[key] || key;
}
