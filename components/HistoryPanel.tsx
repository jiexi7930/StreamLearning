import type { HistoryEntry } from '@/utils/types';

interface HistoryPanelProps {
  history: HistoryEntry[];
}

export function HistoryPanel({ history }: HistoryPanelProps) {
  if (history.length === 0) {
    return (
      <div className="sl-history-empty">
        <p>No bookmarks saved yet.</p>
        <p style={{ marginTop: 8, fontSize: 12 }}>
          Bookmark a post on X to get started!
        </p>
      </div>
    );
  }

  return (
    <div>
      {history.map((entry) => (
        <div key={entry.id} className="sl-history-item">
          <div className="sl-history-item__header">
            <span className="sl-history-item__author">
              @{entry.authorHandle}
            </span>
            <span className="sl-history-item__date">
              {formatRelativeTime(entry.savedAt)}
            </span>
          </div>
          <p className="sl-history-item__text">{entry.tldr}</p>
          <a
            className="sl-history-item__link"
            href={entry.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            View original post
          </a>
        </div>
      ))}
    </div>
  );
}

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'just now';
}
