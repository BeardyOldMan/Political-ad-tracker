'use client';

import {
  IndianRupee, Shield, AlertTriangle, Users, Flag,
} from 'lucide-react';
import { DashboardStats, PartyStats, Advertiser, TimelineDataPoint, GeoSpend } from '@/data/types';
import { formatCurrency, formatNumber } from '@/utils/formatters';

import StatCard from '@/components/dashboard/StatCard';
import SpendingChart from '@/components/dashboard/SpendingChart';
import PartyCards from '@/components/dashboard/PartyCards';
import AdvertiserTable from '@/components/dashboard/AdvertiserTable';
import GeoChart from '@/components/dashboard/GeoChart';

import styles from './page.module.css';

interface DashboardClientProps {
  stats: DashboardStats;
  partyStats: PartyStats[];
  advertisers: Advertiser[];
  timeline: TimelineDataPoint[];
  geoData: GeoSpend[];
  lastFetched: string | null;
}

export default function DashboardClient({
  stats,
  partyStats,
  advertisers,
  timeline,
  geoData,
  lastFetched,
}: DashboardClientProps) {
  return (
    <main className={styles.dashboard} id="dashboard-main">
      {/* ── Hero Section ──────────────────────── */}
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div>
            <h1 className={styles.heroTitle}>
              Political Ad <span className={styles.heroTitleAccent}>Intelligence</span>
            </h1>
            <p className={styles.heroSubtitle}>
              Real-time tracking of Indian political ad spending across official and unofficial channels,
              powered by AI-driven analysis on Google Ads transparency data.
            </p>
          </div>
          <div className={styles.heroBadges}>
            <span className={styles.heroBadge}>
              <span className={styles.heroBadgeDot} style={{ background: 'var(--official-from)' }} />
              Google Ads Dataset
            </span>
            <span className={styles.heroBadge}>
              <span className={styles.heroBadgeDot} style={{ background: 'var(--success)' }} />
              AI Classification
            </span>
            <span className={styles.heroBadge}>
              <span className={styles.heroBadgeDot} style={{ background: 'var(--unofficial-from)' }} />
              India 🇮🇳
            </span>
            {lastFetched && (
              <span className={styles.heroBadge}>
                <span className={styles.heroBadgeDot} style={{ background: 'var(--success)' }} />
                Updated: {new Date(lastFetched).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ── Stat Cards ────────────────────────── */}
      <section className={styles.statsGrid}>
        <StatCard
          id="stat-total-spend"
          label="Total Spend"
          value={formatCurrency(stats.total_spend, true)}
          trend={stats.spend_trend}
          trendLabel="vs last month"
          icon={IndianRupee}
          accent="purple"
        />
        <StatCard
          id="stat-official-spend"
          label="Official Spend"
          value={formatCurrency(stats.official_spend, true)}
          trend={14.2}
          trendLabel="vs last month"
          icon={Shield}
          accent="cyan"
        />
        <StatCard
          id="stat-unofficial-spend"
          label="Unofficial Spend"
          value={formatCurrency(stats.unofficial_spend, true)}
          trend={18.7}
          trendLabel="vs last month"
          icon={AlertTriangle}
          accent="amber"
        />
        <StatCard
          id="stat-total-advertisers"
          label="Advertisers"
          value={formatNumber(stats.total_advertisers)}
          trend={stats.advertiser_trend}
          trendLabel="new this month"
          icon={Users}
          accent="green"
        />
        <StatCard
          id="stat-flagged"
          label="Flagged"
          value={formatNumber(stats.flagged_count)}
          icon={Flag}
          accent="red"
        />
      </section>

      {/* ── Charts Row: Timeline + Geo ────────── */}
      <section className={styles.chartsRow}>
        <SpendingChart
          data={timeline}
          title="Spending Timeline"
          subtitle="Official vs Unofficial spending over the past year"
        />
        <GeoChart data={geoData} />
      </section>

      {/* ── Party Breakdown ───────────────────── */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Party Breakdown</h2>
            <p className={styles.sectionSubtitle}>
              Spending analysis by political party — official accounts vs AI-detected unofficial channels
            </p>
          </div>
        </div>
        <PartyCards data={partyStats} />
      </section>

      {/* ── Advertiser Table ──────────────────── */}
      <section className={styles.section}>
        <AdvertiserTable data={advertisers} />
      </section>

      {/* ── Footer ────────────────────────────── */}
      <footer className={styles.footer}>
        <div className={styles.footerLeft}>
          <span className={styles.footerBrand}>PolitiTrack Intelligence Platform</span>
          <span className={styles.footerNote}>
            Data sourced from Google Political Ads Transparency Report. AI classifications are experimental.
          </span>
        </div>
        <div className={styles.footerRight}>
          <span className={styles.footerLink}>Privacy</span>
          <span className={styles.footerLink}>Terms</span>
          <span className={styles.footerLink}>API</span>
        </div>
      </footer>
    </main>
  );
}
