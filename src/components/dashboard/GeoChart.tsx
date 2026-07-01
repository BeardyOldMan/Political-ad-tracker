'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { GeoSpend } from '@/data/types';
import { formatCurrency } from '@/utils/formatters';
import { CHART_COLORS } from '@/utils/constants';
import styles from './GeoChart.module.css';

interface Props {
  data: GeoSpend[];
}

const INITIAL_VISIBLE = 8;

export default function GeoChart({ data }: Props) {
  const [expanded, setExpanded] = useState(false);
  const maxSpend = Math.max(...data.map(g => g.total_spend_usd));

  const visibleData = expanded ? data : data.slice(0, INITIAL_VISIBLE);
  const hiddenCount = data.length - INITIAL_VISIBLE;

  return (
    <div className={styles.wrapper} id="geo-spend-chart">
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h3 className={styles.title}>Geographic Spending</h3>
          <p className={styles.subtitle}>Top states/regions by political ad spend</p>
        </div>
        <span className={styles.regionCount}>{data.length} states</span>
      </div>

      <div className={styles.grid}>
        {visibleData.map((geo, i) => {
          const totalPct = (geo.total_spend_usd / maxSpend) * 100;
          const officialPct = (geo.official_spend_usd / maxSpend) * 100;
          const unofficialPct = (geo.unofficial_spend_usd / maxSpend) * 100;

          return (
            <div key={`${geo.region_code}-${i}`} className={styles.row}>
              <span className={styles.rank}>{i + 1}</span>
              <span className={styles.regionName}>{geo.region}</span>
              <div className={styles.barContainer}>
                <div className={styles.barTrack} style={{ width: `${totalPct}%` }}>
                  <div
                    className={styles.barSegmentOfficial}
                    style={{
                      width: `${(geo.official_spend_usd / geo.total_spend_usd) * 100}%`,
                      background: CHART_COLORS.official,
                      borderRadius: unofficialPct > 0 ? '4px 0 0 4px' : '4px',
                    }}
                    title={`Official: ${formatCurrency(geo.official_spend_usd, true)}`}
                  />
                  <div
                    className={styles.barSegmentUnofficial}
                    style={{
                      width: `${(geo.unofficial_spend_usd / geo.total_spend_usd) * 100}%`,
                      background: CHART_COLORS.unofficial,
                      borderRadius: officialPct > 0 ? '0 4px 4px 0' : '4px',
                    }}
                    title={`Unofficial: ${formatCurrency(geo.unofficial_spend_usd, true)}`}
                  />
                </div>
              </div>
              <span className={styles.totalLabel}>
                {formatCurrency(geo.total_spend_usd, true)}
              </span>
              <span className={styles.advertiserCount}>
                {geo.advertiser_count} adv
              </span>
            </div>
          );
        })}
      </div>

      {hiddenCount > 0 && (
        <button
          className={styles.expandButton}
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
        >
          {expanded ? (
            <>
              <ChevronUp size={16} />
              Show less
            </>
          ) : (
            <>
              <ChevronDown size={16} />
              Show {hiddenCount} more states
            </>
          )}
        </button>
      )}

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
  );
}
