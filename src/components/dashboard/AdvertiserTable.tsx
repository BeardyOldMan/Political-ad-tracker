'use client';

import { useState, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronDown, ChevronUp } from 'lucide-react';
import { Advertiser } from '@/data/types';
import { formatCurrency } from '@/utils/formatters';
import { getPartyColor, getPartyName } from '@/data/parties';
import ClassificationBadge from '@/components/shared/ClassificationBadge';
import styles from './AdvertiserTable.module.css';

interface Props {
  data: Advertiser[];
}

type SortKey = 'advertiser_name' | 'total_spend_usd' | 'sentiment_score' | 'confidence_score';

const INITIAL_VISIBLE = 10;

export default function AdvertiserTable({ data }: Props) {
  const [sortBy, setSortBy] = useState<SortKey>('total_spend_usd');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filter, setFilter] = useState<'all' | 'official' | 'unofficial' | 'unclassified'>('all');
  const [expanded, setExpanded] = useState(false);

  const filtered = useMemo(() => {
    let result = [...data];
    if (filter !== 'all') {
      result = result.filter(a => a.classification === filter);
    }
    result.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortOrder === 'asc'
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });
    return result;
  }, [data, filter, sortBy, sortOrder]);

  function handleSort(key: SortKey) {
    if (sortBy === key) {
      setSortOrder(o => o === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('desc');
    }
  }

  function SortHeader({ label, field }: { label: string; field: SortKey }) {
    const isActive = sortBy === field;
    return (
      <th onClick={() => handleSort(field)}>
        {label}
        <span className={`${styles.sortIcon} ${isActive ? styles.sortIconActive : ''}`}>
          {isActive
            ? (sortOrder === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />)
            : <ArrowUpDown size={11} />
          }
        </span>
      </th>
    );
  }

  function getSentimentColor(score: number): string {
    if (score > 0.3) return 'var(--success)';
    if (score < -0.3) return 'var(--flagged-color)';
    return 'var(--text-muted)';
  }

  return (
    <div className={styles.wrapper} id="advertiser-table">
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h3 className={styles.title}>Advertiser Intelligence</h3>
          <p className={styles.subtitle}>AI-classified advertisers with sentiment analysis</p>
        </div>
        <div className={styles.filters}>
          {(['all', 'official', 'unofficial', 'unclassified'] as const).map(f => (
            <button
              key={f}
              className={`${styles.filterBtn} ${filter === f ? styles.filterBtnActive : ''}`}
              onClick={() => setFilter(f)}
              id={`filter-${f}`}
            >
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <SortHeader label="Advertiser" field="advertiser_name" />
              <th>Party</th>
              <th>Classification</th>
              <SortHeader label="Total Spend" field="total_spend_usd" />
              <SortHeader label="Sentiment" field="sentiment_score" />
              <SortHeader label="Confidence" field="confidence_score" />
              <th>AI Reasoning</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className={styles.empty}>
                  No advertisers match the current filters.
                </td>
              </tr>
            )}
            {(expanded ? filtered : filtered.slice(0, INITIAL_VISIBLE)).map(adv => (
              <tr key={adv.advertiser_id}>
                <td>
                  <span className={styles.advertiserName}>{adv.advertiser_name}</span>
                </td>
                <td>
                  {adv.affiliated_party ? (
                    <span className={styles.partyTag}>
                      <span
                        className={styles.partyTagDot}
                        style={{ background: getPartyColor(adv.affiliated_party) }}
                      />
                      {getPartyName(adv.affiliated_party)}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>—</span>
                  )}
                </td>
                <td>
                  <ClassificationBadge classification={adv.classification} size="sm" />
                </td>
                <td>
                  <span className={styles.spend}>{formatCurrency(adv.total_spend_usd, true)}</span>
                </td>
                <td>
                  <div className={styles.sentimentBar}>
                    <div className={styles.sentimentTrack}>
                      <div
                        className={styles.sentimentFill}
                        style={{
                          width: `${Math.abs(adv.sentiment_score) * 100}%`,
                          background: getSentimentColor(adv.sentiment_score),
                        }}
                      />
                    </div>
                    <span className={styles.sentimentValue}>
                      {adv.sentiment_score > 0 ? '+' : ''}{adv.sentiment_score.toFixed(2)}
                    </span>
                  </div>
                </td>
                <td>
                  <span className={`${styles.confidencePill} ${adv.confidence_score >= 0.8 ? styles.confidenceHigh : ''}`}>
                    {(adv.confidence_score * 100).toFixed(0)}%
                  </span>
                </td>
                <td>
                  <span className={styles.aiReason}>
                    {adv.ai_reasoning || '—'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length > INITIAL_VISIBLE && (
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
              Show {filtered.length - INITIAL_VISIBLE} more advertisers
            </>
          )}
        </button>
      )}

      <div className={styles.footer}>
        <span>Showing <span className={styles.count}>{expanded ? filtered.length : Math.min(filtered.length, INITIAL_VISIBLE)}</span> of <span className={styles.count}>{data.length}</span> advertisers</span>
        <span>Sorted by {sortBy.replace(/_usd/g, '_inr').replace(/_/g, ' ')} ({sortOrder})</span>
      </div>
    </div>
  );
}
