interface CredibilityBadgeProps {
  score: number;
}

export function CredibilityBadge({ score }: CredibilityBadgeProps) {
  const getColor = () => {
    if (score >= 7) return 'var(--sl-success, #00ba7c)';
    if (score >= 4) return 'var(--sl-warning, #ffd400)';
    return 'var(--sl-danger, #f4212e)';
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '2px 8px',
        borderRadius: '12px',
        fontSize: '11px',
        fontWeight: 600,
        color: '#fff',
        background: getColor(),
      }}
    >
      {score}/10
    </span>
  );
}
