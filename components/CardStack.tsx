import { useState, useCallback, useEffect } from 'react';
import type { BookmarkCard as BookmarkCardType, ExtensionMessage } from '@/utils/types';
import { BookmarkCard } from './BookmarkCard';

const MAX_VISIBLE_CARDS = 5;

export function CardStack() {
  const [cards, setCards] = useState<BookmarkCardType[]>([]);

  // Listen for bookmark results from background
  useEffect(() => {
    const handler = (message: ExtensionMessage) => {
      if (message.type === 'BOOKMARK_RESULT') {
        setCards((prev) => {
          const existing = prev.find((c) => c.id === message.payload.id);
          if (existing) {
            return prev.map((c) =>
              c.id === message.payload.id ? message.payload : c,
            );
          }
          return [message.payload, ...prev];
        });
      }

      if (message.type === 'CARD_STATUS_UPDATE') {
        setCards((prev) =>
          prev.map((c) =>
            c.id === message.payload.id
              ? { ...c, status: message.payload.status }
              : c,
          ),
        );
      }
    };

    browser.runtime.onMessage.addListener(handler);
    return () => browser.runtime.onMessage.removeListener(handler);
  }, []);

  const dismissCard = useCallback((id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  }, []);

  if (cards.length === 0) return null;

  const visibleCards = cards.slice(0, MAX_VISIBLE_CARDS);
  const hiddenCount = Math.max(0, cards.length - MAX_VISIBLE_CARDS);

  return (
    <div className="sl-stack">
      {hiddenCount > 0 && (
        <div className="sl-stack__overflow">+{hiddenCount} more</div>
      )}
      {visibleCards.map((card) => (
        <BookmarkCard key={card.id} card={card} onDismiss={dismissCard} />
      ))}
    </div>
  );
}
