'use client';

import { Classification } from '@/data/types';
import { Shield, AlertTriangle, HelpCircle, Eye } from 'lucide-react';
import styles from './ClassificationBadge.module.css';

interface Props {
  classification: Classification;
  size?: 'sm' | 'md';
  showIcon?: boolean;
}

const config: Record<Classification, { label: string; className: string; Icon: typeof Shield }> = {
  official: { label: 'Official', className: styles.official, Icon: Shield },
  unofficial: { label: 'Unofficial', className: styles.unofficial, Icon: Eye },
  unclassified: { label: 'Unclassified', className: styles.unclassified, Icon: HelpCircle },
};

// Add flagged as a special case
const flaggedConfig = { label: 'Flagged', className: styles.flagged, Icon: AlertTriangle };

export default function ClassificationBadge({ classification, size = 'md', showIcon = true }: Props) {
  const cfg = config[classification] ?? flaggedConfig;
  const { label, className, Icon } = cfg;

  return (
    <span className={`${styles.badge} ${className} ${size === 'sm' ? styles.sm : ''}`} id={`badge-${classification}`}>
      {showIcon && <Icon size={size === 'sm' ? 10 : 12} />}
      {label}
    </span>
  );
}
