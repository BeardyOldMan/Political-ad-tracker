import { Advertiser, WeeklySpend, GeoSpend, CreativeStats } from './types';

// Generate weeks for the last 12 months
function generateWeeks(): string[] {
  const weeks: string[] = [];
  const now = new Date('2026-04-01');
  for (let i = 51; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i * 7);
    weeks.push(d.toISOString().split('T')[0]);
  }
  return weeks;
}

const WEEKS = generateWeeks();

// ── Advertisers ──────────────────────────────
export const MOCK_ADVERTISERS: Advertiser[] = [
  // Democrats - Official
  { advertiser_id: 'D001', advertiser_name: 'Biden for America', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 342, spend_range_min_usd: 8000000, spend_range_max_usd: 12000000, classification: 'official', affiliated_party: 'democrat', sentiment_score: 0.9, sentiment_direction: 'supports', confidence_score: 1.0, total_spend_usd: 9800000, meets_threshold: true, is_verified: true },
  { advertiser_id: 'D002', advertiser_name: 'Democratic National Committee', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 589, spend_range_min_usd: 15000000, spend_range_max_usd: 20000000, classification: 'official', affiliated_party: 'democrat', sentiment_score: 0.85, sentiment_direction: 'supports', confidence_score: 1.0, total_spend_usd: 17500000, meets_threshold: true, is_verified: true },
  { advertiser_id: 'D003', advertiser_name: 'DCCC', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 267, spend_range_min_usd: 5000000, spend_range_max_usd: 7000000, classification: 'official', affiliated_party: 'democrat', sentiment_score: 0.8, sentiment_direction: 'supports', confidence_score: 1.0, total_spend_usd: 6200000, meets_threshold: true, is_verified: true },
  { advertiser_id: 'D004', advertiser_name: 'Senate Majority PAC', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 198, spend_range_min_usd: 4000000, spend_range_max_usd: 6000000, classification: 'official', affiliated_party: 'democrat', sentiment_score: 0.75, sentiment_direction: 'supports', confidence_score: 0.95, total_spend_usd: 5100000, meets_threshold: true, is_verified: true },
  { advertiser_id: 'D005', advertiser_name: 'Priorities USA Action', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 156, spend_range_min_usd: 3000000, spend_range_max_usd: 4500000, classification: 'official', affiliated_party: 'democrat', sentiment_score: 0.7, sentiment_direction: 'supports', confidence_score: 0.98, total_spend_usd: 3800000, meets_threshold: true, is_verified: true },

  // Democrats - Unofficial
  { advertiser_id: 'D010', advertiser_name: 'Future Forward USA', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 89, spend_range_min_usd: 1500000, spend_range_max_usd: 2500000, classification: 'unofficial', affiliated_party: 'democrat', sentiment_score: 0.72, sentiment_direction: 'supports', confidence_score: 0.88, total_spend_usd: 2100000, meets_threshold: true, is_verified: false, ai_reasoning: 'Consistently promotes Democratic policy positions and candidates.' },
  { advertiser_id: 'D011', advertiser_name: 'Climate Action Now PAC', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 67, spend_range_min_usd: 800000, spend_range_max_usd: 1200000, classification: 'unofficial', affiliated_party: 'democrat', sentiment_score: 0.65, sentiment_direction: 'supports', confidence_score: 0.82, total_spend_usd: 950000, meets_threshold: true, is_verified: false, ai_reasoning: 'Climate-focused messaging aligns with Democratic platform.' },
  { advertiser_id: 'D012', advertiser_name: 'Progressive Values Coalition', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 45, spend_range_min_usd: 400000, spend_range_max_usd: 700000, classification: 'unofficial', affiliated_party: 'democrat', sentiment_score: 0.6, sentiment_direction: 'supports', confidence_score: 0.79, total_spend_usd: 580000, meets_threshold: true, is_verified: false, ai_reasoning: 'Progressive policy advocacy matching DNC talking points.' },
  { advertiser_id: 'D013', advertiser_name: 'Healthcare for All Fund', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 34, spend_range_min_usd: 200000, spend_range_max_usd: 400000, classification: 'unofficial', affiliated_party: 'democrat', sentiment_score: 0.55, sentiment_direction: 'supports', confidence_score: 0.75, total_spend_usd: 310000, meets_threshold: true, is_verified: false },
  { advertiser_id: 'D014', advertiser_name: 'Blue Wave Digital', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 23, spend_range_min_usd: 50000, spend_range_max_usd: 150000, classification: 'unofficial', affiliated_party: 'democrat', sentiment_score: 0.5, sentiment_direction: 'supports', confidence_score: 0.71, total_spend_usd: 95000, meets_threshold: true, is_verified: false },

  // Republicans - Official
  { advertiser_id: 'R001', advertiser_name: 'Trump Save America', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 478, spend_range_min_usd: 10000000, spend_range_max_usd: 14000000, classification: 'official', affiliated_party: 'republican', sentiment_score: 0.92, sentiment_direction: 'supports', confidence_score: 1.0, total_spend_usd: 12200000, meets_threshold: true, is_verified: true },
  { advertiser_id: 'R002', advertiser_name: 'Republican National Committee', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 612, spend_range_min_usd: 18000000, spend_range_max_usd: 24000000, classification: 'official', affiliated_party: 'republican', sentiment_score: 0.88, sentiment_direction: 'supports', confidence_score: 1.0, total_spend_usd: 21000000, meets_threshold: true, is_verified: true },
  { advertiser_id: 'R003', advertiser_name: 'NRCC', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 312, spend_range_min_usd: 6000000, spend_range_max_usd: 9000000, classification: 'official', affiliated_party: 'republican', sentiment_score: 0.82, sentiment_direction: 'supports', confidence_score: 1.0, total_spend_usd: 7500000, meets_threshold: true, is_verified: true },
  { advertiser_id: 'R004', advertiser_name: 'Senate Leadership Fund', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 245, spend_range_min_usd: 5000000, spend_range_max_usd: 8000000, classification: 'official', affiliated_party: 'republican', sentiment_score: 0.78, sentiment_direction: 'supports', confidence_score: 0.97, total_spend_usd: 6800000, meets_threshold: true, is_verified: true },
  { advertiser_id: 'R005', advertiser_name: 'WinRed', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 189, spend_range_min_usd: 3500000, spend_range_max_usd: 5000000, classification: 'official', affiliated_party: 'republican', sentiment_score: 0.73, sentiment_direction: 'supports', confidence_score: 0.96, total_spend_usd: 4200000, meets_threshold: true, is_verified: true },

  // Republicans - Unofficial
  { advertiser_id: 'R010', advertiser_name: 'American Crossroads', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 102, spend_range_min_usd: 2000000, spend_range_max_usd: 3500000, classification: 'unofficial', affiliated_party: 'republican', sentiment_score: 0.7, sentiment_direction: 'supports', confidence_score: 0.86, total_spend_usd: 2800000, meets_threshold: true, is_verified: false, ai_reasoning: 'Conservative messaging consistently supports GOP candidates.' },
  { advertiser_id: 'R011', advertiser_name: 'Club for Growth Action', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 78, spend_range_min_usd: 1200000, spend_range_max_usd: 1800000, classification: 'unofficial', affiliated_party: 'republican', sentiment_score: 0.68, sentiment_direction: 'supports', confidence_score: 0.84, total_spend_usd: 1500000, meets_threshold: true, is_verified: false, ai_reasoning: 'Pro-business, tax-cut messaging aligned with Republican platform.' },
  { advertiser_id: 'R012', advertiser_name: 'Patriot Defense Fund', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 56, spend_range_min_usd: 600000, spend_range_max_usd: 900000, classification: 'unofficial', affiliated_party: 'republican', sentiment_score: 0.62, sentiment_direction: 'supports', confidence_score: 0.78, total_spend_usd: 750000, meets_threshold: true, is_verified: false, ai_reasoning: 'National security and border policy ads favor GOP stance.' },
  { advertiser_id: 'R013', advertiser_name: 'Freedom Works PAC', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 41, spend_range_min_usd: 300000, spend_range_max_usd: 500000, classification: 'unofficial', affiliated_party: 'republican', sentiment_score: 0.58, sentiment_direction: 'supports', confidence_score: 0.76, total_spend_usd: 420000, meets_threshold: true, is_verified: false },
  { advertiser_id: 'R014', advertiser_name: 'MAGA Nation Media', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 29, spend_range_min_usd: 100000, spend_range_max_usd: 200000, classification: 'unofficial', affiliated_party: 'republican', sentiment_score: 0.52, sentiment_direction: 'supports', confidence_score: 0.73, total_spend_usd: 145000, meets_threshold: true, is_verified: false },

  // Independent / Unclassified
  { advertiser_id: 'I001', advertiser_name: 'No Labels', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 67, spend_range_min_usd: 1000000, spend_range_max_usd: 1800000, classification: 'official', affiliated_party: 'independent', sentiment_score: 0.1, sentiment_direction: 'neutral', confidence_score: 0.95, total_spend_usd: 1400000, meets_threshold: true, is_verified: true },
  { advertiser_id: 'I002', advertiser_name: 'Forward Party', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 34, spend_range_min_usd: 400000, spend_range_max_usd: 700000, classification: 'official', affiliated_party: 'independent', sentiment_score: 0.05, sentiment_direction: 'neutral', confidence_score: 0.92, total_spend_usd: 550000, meets_threshold: true, is_verified: true },
  { advertiser_id: 'U001', advertiser_name: 'Citizens for Transparency', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 19, spend_range_min_usd: 50000, spend_range_max_usd: 100000, classification: 'unclassified', affiliated_party: null, sentiment_score: 0.0, sentiment_direction: 'neutral', confidence_score: 0.3, total_spend_usd: 72000, meets_threshold: true, is_verified: false },
  { advertiser_id: 'U002', advertiser_name: 'Voter Awareness Project', regions: ['US'], elections: ['2026 Midterm'], total_creatives: 12, spend_range_min_usd: 20000, spend_range_max_usd: 50000, classification: 'unclassified', affiliated_party: null, sentiment_score: -0.1, sentiment_direction: 'neutral', confidence_score: 0.25, total_spend_usd: 35000, meets_threshold: true, is_verified: false },
];

// ── Weekly Spend Data ────────────────────────
function generateWeeklySpend(advertiserId: string, baseSpend: number, volatility: number): WeeklySpend[] {
  return WEEKS.map((week, i) => {
    const seasonality = 1 + 0.3 * Math.sin((i / 52) * Math.PI * 2 - Math.PI / 2);
    const ramp = 0.5 + 0.5 * (i / 52);
    const noise = 1 + (Math.random() - 0.5) * volatility;
    const spend = Math.round(baseSpend * seasonality * ramp * noise);
    return {
      advertiser_id: advertiserId,
      advertiser_name: MOCK_ADVERTISERS.find(a => a.advertiser_id === advertiserId)?.advertiser_name ?? '',
      week_start_date: week,
      spend_usd: Math.max(0, spend),
      election_cycle: '2026',
    };
  });
}

export const MOCK_WEEKLY_SPEND: WeeklySpend[] = [
  ...generateWeeklySpend('D001', 188000, 0.4),
  ...generateWeeklySpend('D002', 336000, 0.3),
  ...generateWeeklySpend('D003', 119000, 0.5),
  ...generateWeeklySpend('D010', 40000, 0.6),
  ...generateWeeklySpend('D011', 18000, 0.7),
  ...generateWeeklySpend('R001', 234000, 0.35),
  ...generateWeeklySpend('R002', 403000, 0.3),
  ...generateWeeklySpend('R003', 144000, 0.45),
  ...generateWeeklySpend('R010', 53000, 0.55),
  ...generateWeeklySpend('R011', 28000, 0.65),
  ...generateWeeklySpend('I001', 26000, 0.5),
];

// ── Geographic Spend ─────────────────────────
export const MOCK_GEO_SPEND: GeoSpend[] = [
  { region: 'California', region_code: 'CA', total_spend_usd: 14200000, official_spend_usd: 11800000, unofficial_spend_usd: 2400000, advertiser_count: 45 },
  { region: 'Texas', region_code: 'TX', total_spend_usd: 12100000, official_spend_usd: 10200000, unofficial_spend_usd: 1900000, advertiser_count: 38 },
  { region: 'Florida', region_code: 'FL', total_spend_usd: 10800000, official_spend_usd: 8900000, unofficial_spend_usd: 1900000, advertiser_count: 34 },
  { region: 'Pennsylvania', region_code: 'PA', total_spend_usd: 9200000, official_spend_usd: 7600000, unofficial_spend_usd: 1600000, advertiser_count: 29 },
  { region: 'Georgia', region_code: 'GA', total_spend_usd: 8500000, official_spend_usd: 6900000, unofficial_spend_usd: 1600000, advertiser_count: 27 },
  { region: 'Michigan', region_code: 'MI', total_spend_usd: 7800000, official_spend_usd: 6400000, unofficial_spend_usd: 1400000, advertiser_count: 24 },
  { region: 'Arizona', region_code: 'AZ', total_spend_usd: 7200000, official_spend_usd: 5800000, unofficial_spend_usd: 1400000, advertiser_count: 22 },
  { region: 'Wisconsin', region_code: 'WI', total_spend_usd: 6100000, official_spend_usd: 5100000, unofficial_spend_usd: 1000000, advertiser_count: 19 },
  { region: 'Nevada', region_code: 'NV', total_spend_usd: 5400000, official_spend_usd: 4500000, unofficial_spend_usd: 900000, advertiser_count: 17 },
  { region: 'North Carolina', region_code: 'NC', total_spend_usd: 5100000, official_spend_usd: 4200000, unofficial_spend_usd: 900000, advertiser_count: 16 },
  { region: 'Ohio', region_code: 'OH', total_spend_usd: 4600000, official_spend_usd: 3800000, unofficial_spend_usd: 800000, advertiser_count: 15 },
  { region: 'New York', region_code: 'NY', total_spend_usd: 4200000, official_spend_usd: 3600000, unofficial_spend_usd: 600000, advertiser_count: 14 },
];

// ── Sample Creatives ─────────────────────────
export const MOCK_CREATIVES: CreativeStats[] = [
  { ad_id: 'CR001', ad_url: '#', ad_type: 'TEXT', advertiser_id: 'D001', advertiser_name: 'Biden for America', date_range_start: '2026-03-01', date_range_end: '2026-03-15', spend_usd: 250000, impressions_min: 5000000, impressions_max: 8000000, ad_text: 'Together, we can build a better future for every American family. Vote for progress.', regions: ['US'], sentiment_score: 0.85, sentiment_direction: 'supports', affiliated_party: 'democrat' },
  { ad_id: 'CR002', ad_url: '#', ad_type: 'TEXT', advertiser_id: 'D002', advertiser_name: 'Democratic National Committee', date_range_start: '2026-03-10', date_range_end: '2026-03-25', spend_usd: 180000, impressions_min: 3500000, impressions_max: 5500000, ad_text: 'Protect your rights. Protect democracy. Stand with Democrats this November.', regions: ['US'], sentiment_score: 0.78, sentiment_direction: 'supports', affiliated_party: 'democrat' },
  { ad_id: 'CR003', ad_url: '#', ad_type: 'TEXT', advertiser_id: 'R001', advertiser_name: 'Trump Save America', date_range_start: '2026-03-05', date_range_end: '2026-03-20', spend_usd: 320000, impressions_min: 7000000, impressions_max: 10000000, ad_text: 'Make America Great Again! We will secure our borders and bring back jobs. Join the movement!', regions: ['US'], sentiment_score: 0.9, sentiment_direction: 'supports', affiliated_party: 'republican' },
  { ad_id: 'CR004', ad_url: '#', ad_type: 'TEXT', advertiser_id: 'R002', advertiser_name: 'Republican National Committee', date_range_start: '2026-03-12', date_range_end: '2026-03-28', spend_usd: 200000, impressions_min: 4000000, impressions_max: 6500000, ad_text: 'Lower taxes. Stronger economy. Safer communities. That is the Republican promise.', regions: ['US'], sentiment_score: 0.82, sentiment_direction: 'supports', affiliated_party: 'republican' },
  { ad_id: 'CR005', ad_url: '#', ad_type: 'TEXT', advertiser_id: 'D010', advertiser_name: 'Future Forward USA', date_range_start: '2026-02-15', date_range_end: '2026-03-01', spend_usd: 95000, impressions_min: 1800000, impressions_max: 2800000, ad_text: 'The current administration has failed working families. It is time for real change and real leadership.', regions: ['US'], sentiment_score: -0.65, sentiment_direction: 'opposes', affiliated_party: 'democrat' },
  { ad_id: 'CR006', ad_url: '#', ad_type: 'TEXT', advertiser_id: 'R010', advertiser_name: 'American Crossroads', date_range_start: '2026-02-20', date_range_end: '2026-03-05', spend_usd: 120000, impressions_min: 2200000, impressions_max: 3500000, ad_text: 'Liberal policies have destroyed our economy. It is time for conservative solutions.', regions: ['US'], sentiment_score: -0.72, sentiment_direction: 'opposes', affiliated_party: 'republican' },
];
