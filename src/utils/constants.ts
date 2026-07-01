// App constants and configuration

export const DEFAULTS = {
  SPENDING_THRESHOLD_USD: 500,
  MIN_THRESHOLD: 0,
  MAX_THRESHOLD: 10000,
  THRESHOLD_STEP: 100,
  DEFAULT_COUNTRY: 'IN',
  ITEMS_PER_PAGE: 20,
} as const;

export const CLASSIFICATION_LABELS: Record<string, string> = {
  official: 'Official',
  unofficial: 'Unofficial',
  unclassified: 'Unclassified',
};

export const CLASSIFICATION_COLORS: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  official: {
    bg: 'rgba(6, 182, 212, 0.08)',
    text: '#67e8f9',
    border: 'rgba(6, 182, 212, 0.2)',
    dot: '#06b6d4',
  },
  unofficial: {
    bg: 'rgba(245, 158, 11, 0.08)',
    text: '#fcd34d',
    border: 'rgba(245, 158, 11, 0.2)',
    dot: '#f59e0b',
  },
  flagged: {
    bg: 'rgba(239, 68, 68, 0.08)',
    text: '#ef4444',
    border: 'rgba(239, 68, 68, 0.2)',
    dot: '#ef4444',
  },
  unclassified: {
    bg: 'rgba(255, 255, 255, 0.04)',
    text: '#94a3b8',
    border: 'rgba(255, 255, 255, 0.08)',
    dot: '#64748b',
  },
};

export const CHART_COLORS = {
  official: '#06b6d4',
  unofficial: '#f59e0b',
  flagged: '#ef4444',
  grid: 'rgba(255, 255, 255, 0.04)',
  axis: '#475569',
  tooltip: {
    bg: '#111827',
    border: 'rgba(255, 255, 255, 0.08)',
  },
};
