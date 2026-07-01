'use client';

import { useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TimelineDataPoint } from '@/data/types';
import { formatCurrency, formatWeek } from '@/utils/formatters';
import { CHART_COLORS } from '@/utils/constants';
import styles from './SpendingChart.module.css';

interface Props {
  data: TimelineDataPoint[];
  title?: string;
  subtitle?: string;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="label">{formatWeek(String(label ?? ''))}</div>
      {payload.map((entry: any) => (
        <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%',
            background: entry.color, flexShrink: 0,
          }} />
          <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            {entry.name === 'official' ? 'Official' : 'Unofficial'}:
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>
            {formatCurrency(Number(entry.value ?? 0), true)}
          </span>
        </div>
      ))}
    </div>
  );
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export default function SpendingChart({ data, title = 'Spending Timeline', subtitle = 'Official vs Unofficial spending over time' }: Props) {
  const chartData = useMemo(() => {
    // Sample every 4th point for smoother chart when there's lots of data
    if (data.length > 30) {
      return data.filter((_, i) => i % 2 === 0);
    }
    return data;
  }, [data]);

  return (
    <div className={styles.wrapper} id="spending-timeline-chart">
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <span className={styles.legendDot} style={{ background: CHART_COLORS.official }} />
            Official
          </div>
          <div className={styles.legendItem}>
            <span className={styles.legendDot} style={{ background: CHART_COLORS.unofficial }} />
            Unofficial
          </div>
        </div>
      </div>
      <div className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gradOfficial" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.official} stopOpacity={0.3} />
                <stop offset="100%" stopColor={CHART_COLORS.official} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradUnofficial" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.unofficial} stopOpacity={0.3} />
                <stop offset="100%" stopColor={CHART_COLORS.unofficial} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
            <XAxis
              dataKey="week"
              tickFormatter={formatWeek}
              stroke={CHART_COLORS.axis}
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={60}
            />
            <YAxis
              tickFormatter={(v: number) => formatCurrency(v, true)}
              stroke={CHART_COLORS.axis}
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={65}
            />
            <Tooltip content={CustomTooltip} />
            <Area
              type="monotone"
              dataKey="official"
              stroke={CHART_COLORS.official}
              strokeWidth={2}
              fill="url(#gradOfficial)"
              dot={false}
              activeDot={{ r: 4, fill: CHART_COLORS.official, strokeWidth: 0 }}
            />
            <Area
              type="monotone"
              dataKey="unofficial"
              stroke={CHART_COLORS.unofficial}
              strokeWidth={2}
              fill="url(#gradUnofficial)"
              dot={false}
              activeDot={{ r: 4, fill: CHART_COLORS.unofficial, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
