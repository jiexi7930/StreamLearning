import { useState, useEffect } from 'react';
import type { BookmarkCard as BookmarkCardType } from '@/utils/types';
import { CredibilityBadge } from './CredibilityBadge';

interface BookmarkCardProps {
  card: BookmarkCardType;
  onDismiss: (id: string) => void;
}

export function BookmarkCard({ card, onDismiss }: BookmarkCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [autoDismiss, setAutoDismiss] = useState(true);

  // Auto-dismiss after 8 seconds unless user interacts
  useEffect(() => {
    if (card.status !== 'complete' || !autoDismiss) return;
    const timer = setTimeout(() => onDismiss(card.id), 8000);
    return () => clearTimeout(timer);
  }, [card.status, autoDismiss, card.id, onDismiss]);

  const handleMouseEnter = () => setAutoDismiss(false);

  return (
    <div
      className={`sl-card sl-card--${card.status}`}
      onMouseEnter={handleMouseEnter}
    >
      <div className="sl-card__header">
        <span className="sl-card__author">
          @{card.tweetData.authorHandle}
        </span>
        <div className="sl-card__actions">
          {card.summary && (
            <CredibilityBadge score={card.summary.credibilityScore} />
          )}
          <button
            className="sl-card__close"
            onClick={() => onDismiss(card.id)}
            aria-label="Dismiss"
          >
            &times;
          </button>
        </div>
      </div>

      <div className="sl-card__body">
        {(card.status === 'extracting' || card.status === 'summarizing') && (
          <div className="sl-card__spinner">
            <div className="sl-spinner" />
            <span>
              {card.status === 'extracting'
                ? 'Extracting...'
                : 'Summarizing...'}
            </span>
          </div>
        )}

        {card.status === 'complete' && card.summary && (
          <>
            <p className="sl-card__tldr">{card.summary.tldr}</p>
            {expanded && card.summary.keyPoints.length > 0 && (
              <ul className="sl-card__points">
                {card.summary.keyPoints.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            )}
            {card.summary.keyPoints.length > 0 && (
              <button
                className="sl-card__toggle"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? 'Show less' : 'Show more'}
              </button>
            )}
          </>
        )}

        {card.status === 'complete' && !card.summary && (
          <p className="sl-card__saved">Saved as markdown</p>
        )}

        {card.status === 'error' && (
          <p className="sl-card__error">{card.error || 'An error occurred'}</p>
        )}
      </div>
    </div>
  );
}
