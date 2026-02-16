import { useState } from 'react';
import type { ExtensionSettings } from '@/utils/types';
import { t } from '@/utils/i18n';

interface SettingsPanelProps {
  settings: ExtensionSettings;
  onChange: (updates: Partial<ExtensionSettings>) => void;
}

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'fail'>('idle');
  const lang = settings.language;

  const handleTestConnection = async () => {
    setTestStatus('testing');
    try {
      const result = await browser.runtime.sendMessage({
        type: 'TEST_CONNECTION',
      }) as { success: boolean };
      setTestStatus(result?.success ? 'success' : 'fail');
    } catch {
      setTestStatus('fail');
    }
    setTimeout(() => setTestStatus('idle'), 3000);
  };

  return (
    <div>
      {/* AI Toggle */}
      <div className="sl-setting">
        <div className="sl-setting__label">
          <span className="sl-setting__name">{t('settings.ai', lang)}</span>
          <label className="sl-toggle">
            <input
              type="checkbox"
              checked={settings.aiEnabled}
              onChange={(e) => onChange({ aiEnabled: e.target.checked })}
            />
            <span className="sl-toggle__track" />
            <span className="sl-toggle__thumb" />
          </label>
        </div>
        <p className="sl-setting__desc">{t('settings.ai.desc', lang)}</p>
      </div>

      {settings.aiEnabled && (
        <>
          <hr className="sl-divider" />

          {/* AI Provider */}
          <div className="sl-setting">
            <div className="sl-setting__label">
              <span className="sl-setting__name">{t('settings.provider', lang)}</span>
            </div>
            <select
              className="sl-select"
              value={settings.aiProvider}
              onChange={(e) =>
                onChange({
                  aiProvider: e.target.value as ExtensionSettings['aiProvider'],
                })
              }
            >
              <option value="gemini">Gemini (Google)</option>
              <option value="claude">Claude (Anthropic)</option>
              <option value="qwen">Qwen (Alibaba)</option>
              <option value="kimi">Kimi (Moonshot)</option>
              <option value="zhipu">Zhipu (GLM)</option>
            </select>
          </div>

          {/* API Key */}
          <div className="sl-setting">
            <div className="sl-setting__label">
              <span className="sl-setting__name">{t('settings.apiKey', lang)}</span>
            </div>
            <input
              type="password"
              className="sl-input"
              placeholder={t('settings.apiKey.placeholder', lang)}
              value={settings.apiKey}
              onChange={(e) => onChange({ apiKey: e.target.value })}
            />
            <p className="sl-setting__desc">{t('settings.apiKey.desc', lang)}</p>

            {settings.apiKey && (
              <button
                className="sl-btn sl-btn--sm"
                onClick={handleTestConnection}
                disabled={testStatus === 'testing'}
              >
                {testStatus === 'testing'
                  ? '...'
                  : testStatus === 'success'
                    ? t('settings.testConnection.success', lang)
                    : testStatus === 'fail'
                      ? t('settings.testConnection.fail', lang)
                      : t('settings.testConnection', lang)}
              </button>
            )}
          </div>

          {/* Custom Base URL */}
          <div className="sl-setting">
            <div className="sl-setting__label">
              <span className="sl-setting__name">{t('settings.customUrl', lang)}</span>
            </div>
            <input
              type="text"
              className="sl-input"
              placeholder={t('settings.customUrl.placeholder', lang)}
              value={settings.customBaseUrl}
              onChange={(e) => onChange({ customBaseUrl: e.target.value })}
            />
            <p className="sl-setting__desc">{t('settings.customUrl.desc', lang)}</p>
          </div>
        </>
      )}

      <hr className="sl-divider" />

      {/* Language */}
      <div className="sl-setting">
        <div className="sl-setting__label">
          <span className="sl-setting__name">{t('settings.language', lang)}</span>
        </div>
        <select
          className="sl-select"
          value={settings.language}
          onChange={(e) =>
            onChange({
              language: e.target.value as ExtensionSettings['language'],
            })
          }
        >
          <option value="en">English</option>
          <option value="zh-CN">简体中文</option>
          <option value="zh-TW">繁體中文</option>
          <option value="ja">日本語</option>
          <option value="ko">한국어</option>
        </select>
      </div>

      {/* Theme */}
      <div className="sl-setting">
        <div className="sl-setting__label">
          <span className="sl-setting__name">{t('settings.theme', lang)}</span>
        </div>
        <div className="sl-theme-toggle">
          {(['auto', 'light', 'dark'] as const).map((mode) => (
            <button
              key={mode}
              className={`sl-theme-btn ${settings.theme === mode ? 'sl-theme-btn--active' : ''}`}
              onClick={() => onChange({ theme: mode })}
            >
              {t(`settings.theme.${mode}`, lang)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
