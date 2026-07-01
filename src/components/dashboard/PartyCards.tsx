'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';
import { PartyStats } from '@/data/types';
import { formatCurrency, formatPercent } from '@/utils/formatters';
import { CHART_COLORS } from '@/utils/constants';
import styles from './PartyCards.module.css';

interface Props {
  data: PartyStats[];
}

export default function PartyCards({ data }: Props) {
  return (
    <div className={styles.grid} id="party-breakdown">
      {data.map((ps) => {
        const officialPct = ps.total_spend > 0
          ? (ps.official_spend / ps.total_spend) * 100
          : 0;
        const unofficialPct = 100 - officialPct;
        const isPositive = ps.spend_trend >= 0;

        return (
          <div
            key={ps.party.slug}
            className={styles.card}
            id={`party-card-${ps.party.slug}`}
            style={{ '--party-color': ps.party.color } as React.CSSProperties}
          >
            <style>{`
              #party-card-${ps.party.slug}::after {
                background: linear-gradient(90deg, ${ps.party.color}, ${ps.party.colorLight});
              }
            `}</style>
            <div className={styles.cardHeader}>
              <span
                className={styles.partyDot}
                style={{ background: ps.party.color, color: ps.party.color }}
              />
              <span className={styles.partyName}>{ps.party.name}</span>
              <span className={styles.partyAbbr}>{ps.party.abbreviation}</span>
            </div>

            <div className={styles.totalSpend}>
              {formatCurrency(ps.total_spend, true)}
            </div>

            <div className={styles.breakdown}>
              <div className={styles.breakdownRow}>
                <span className={styles.breakdownLabel}>
                  <span className={styles.breakdownDot} style={{ background: CHART_COLORS.official }} />
                  Official
                </span>
                <span className={styles.breakdownValue}>
                  {formatCurrency(ps.official_spend, true)}
                </span>
              </div>
              <div className={styles.breakdownRow}>
                <span className={styles.breakdownLabel}>
                  <span className={styles.breakdownDot} style={{ background: CHART_COLORS.unofficial }} />
                  Unofficial
                </span>
                <span className={styles.breakdownValue}>
                  {formatCurrency(ps.unofficial_spend, true)}
                </span>
              </div>
            </div>

            <div className={styles.bar}>
              <div
                className={styles.barOfficial}
                style={{ width: `${officialPct}%`, background: CHART_COLORS.official }}
              />
              <div
                className={styles.barUnofficial}
                style={{ width: `${unofficialPct}%`, background: CHART_COLORS.unofficial }}
              />
            </div>

            <div className={styles.stats}>
              <div className={styles.stat}>
                <span className={styles.statValue}>{ps.total_advertisers}</span>
                <span className={styles.statLabel}>Advertisers</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>{ps.unofficial_advertisers}</span>
                <span className={styles.statLabel}>Unofficial</span>
              </div>
              <div className={styles.stat}>
                <span className={`${styles.trendBadge} ${isPositive ? styles.trendUp : styles.trendDown}`}>
                  {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                  {formatPercent(ps.spend_trend)}
                </span>
                <span className={styles.statLabel}>Trend</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
