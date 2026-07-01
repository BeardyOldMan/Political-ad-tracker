'use client';

import { TrendingUp, TrendingDown, type LucideIcon } from 'lucide-react';
import { formatPercent } from '@/utils/formatters';
import styles from './StatCard.module.css';

interface StatCardProps {
  id: string;
  label: string;
  value: string;
  trend?: number;
  trendLabel?: string;
  icon: LucideIcon;
  accent: 'cyan' | 'amber' | 'red' | 'purple' | 'green';
}

export default function StatCard({ id, label, value, trend, trendLabel, icon: Icon, accent }: StatCardProps) {
  const isPositive = trend !== undefined && trend >= 0;

  return (
    <div className={`${styles.card} ${styles[accent]}`} id={id}>
      <div className={styles.header}>
        <div className={styles.labelRow}>
          <div className={`${styles.icon} ${styles[accent]}`}>
            <Icon size={16} />
          </div>
          <span className={styles.label}>{label}</span>
        </div>
      </div>
      <div className={styles.value}>{value}</div>
      {trend !== undefined && (
        <div className={styles.footer}>
          <span className={`${styles.trend} ${isPositive ? styles.up : styles.down}`}>
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {formatPercent(trend)}
          </span>
          {trendLabel && <span className={styles.trendLabel}>{trendLabel}</span>}
        </div>
      )}
    </div>
  );
}
