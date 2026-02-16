import { useState, useEffect } from 'react';
import type { ExtensionSettings, HistoryEntry } from '@/utils/types';
import { t } from '@/utils/i18n';
import { SettingsPanel } from '@/components/SettingsPanel';
import { HistoryPanel } from '@/components/HistoryPanel';
import './style.css';

type Tab = 'settings' | 'history';

export default function App() {
  const [tab, setTab] = useState<Tab>('settings');
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    browser.runtime
      .sendMessage({ type: 'GET_SETTINGS' })
      .then((s: ExtensionSettings) => setSettings(s));

    browser.runtime
      .sendMessage({ type: 'GET_HISTORY' })
      .then((h: HistoryEntry[]) => setHistory(h));
  }, []);

  // Apply theme to document root
  useEffect(() => {
    if (settings) {
      document.documentElement.setAttribute('data-theme', settings.theme);
    }
  }, [settings?.theme]);

  const handleSettingsChange = async (
    updates: Partial<ExtensionSettings>,
  ) => {
    await browser.runtime.sendMessage({
      type: 'UPDATE_SETTINGS',
      payload: updates,
    });
    setSettings((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  if (!settings) {
    return <div className="sl-popup sl-loading">Loading...</div>;
  }

  const lang = settings.language;

  return (
    <div className="sl-popup">
      <header className="sl-header">
        <h1 className="sl-title">{t('app.name', lang)}</h1>
        <nav className="sl-tabs">
          <button
            className={`sl-tab ${tab === 'settings' ? 'sl-tab--active' : ''}`}
            onClick={() => setTab('settings')}
          >
            {t('tab.settings', lang)}
          </button>
          <button
            className={`sl-tab ${tab === 'history' ? 'sl-tab--active' : ''}`}
            onClick={() => setTab('history')}
          >
            {t('tab.history', lang)} ({history.length})
          </button>
        </nav>
      </header>

      <main className="sl-content">
        {tab === 'settings' ? (
          <SettingsPanel
            settings={settings}
            onChange={handleSettingsChange}
          />
        ) : (
          <HistoryPanel history={history} />
        )}
      </main>
    </div>
  );
}
