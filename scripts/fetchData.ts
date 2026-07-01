/**
 * fetchData.ts — Data pipeline script (India-focused)
 *
 * Fetches real data from Google Political Ads BigQuery public dataset
 * filtered for India, using INR currency, and writes JSON to src/data/cache/.
 *
 * Run manually:   npx tsx scripts/fetchData.ts
 * Or via npm:     npm run fetch-data
 */

import { BigQuery } from '@google-cloud/bigquery';
import * as fs from 'fs';
import * as path from 'path';
import { GoogleGenAI } from '@google/genai';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// ── Setup ───────────────────────────────────────────

const credentialsPath =
  process.env.GOOGLE_APPLICATION_CREDENTIALS ||
  path.resolve(process.cwd(), 'secrets', 'service-account.json');

const projectId = process.env.GCP_PROJECT_ID || 'politicaladtracker';

const bigquery = new BigQuery({
  projectId,
  keyFilename: credentialsPath,
});

const DATASET = 'bigquery-public-data.google_political_ads';
const CACHE_DIR = path.resolve(process.cwd(), 'src', 'data', 'cache');
const CURRENT_YEAR = new Date().getFullYear();
const YEAR_START = `${CURRENT_YEAR}-01-01`;

fs.mkdirSync(CACHE_DIR, { recursive: true });

function writeCache(filename: string, data: unknown): void {
  const filepath = path.join(CACHE_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`  ✓ Wrote ${filepath} (${Array.isArray(data) ? data.length + ' records' : 'object'})`);
}

async function query<T>(sql: string): Promise<T[]> {
  const [rows] = await bigquery.query({ query: sql, location: 'US' });
  return rows as T[];
}

// ── Indian Party Affiliation Heuristics ─────────────
// Simple keyword matching for Indian political parties.
// Will be replaced by Gemini AI enrichment later.

const BJP_KEYWORDS = [
  'bjp', 'bharatiya janata', 'bharatiya janta', 'modi',
  'nda', 'kamal', 'lotus', 'hindutva',
];

const INC_KEYWORDS = [
  'congress', 'inc', 'indian national congress', 'gandhi',
  'rahul', 'sonia', 'upa', 'hand',
];

const AAP_KEYWORDS = [
  'aap', 'aam aadmi', 'kejriwal', 'arvind',
  'broom', 'jhaadu',
];

const TMC_KEYWORDS = [
  'trinamool', 'tmc', 'mamata', 'banerjee',
  'all india trinamool',
];

const DMK_KEYWORDS = [
  'dmk', 'dravida munnetra', 'stalin', 'karunanidhi',
  'dravidian',
];

const OTHER_PARTY_KEYWORDS = [
  'samajwadi', 'sp ', 'akhilesh', 'bsp', 'bahujan', 'mayawati',
  'ncp', 'nationalist congress', 'sharad pawar',
  'jd(u)', 'janata dal', 'nitish',
  'shiv sena', 'shivsena', 'thackeray', 'uddhav', 'eknath',
  'tdp', 'telugu desam', 'chandrababu',
  'ysrcp', 'ysr congress', 'jagan',
  'jmm', 'jharkhand mukti',
  'rjd', 'rashtriya janata', 'lalu', 'tejashwi',
  'cpim', 'cpi(m)', 'communist', 'left front',
  'brs', 'bharat rashtra samithi', 'trs', 'kcr',
];

function classifyAdvertiser(name: string): {
  affiliated_party: string | null;
  classification: 'official' | 'unofficial' | 'unclassified';
  confidence_score: number;
  sentiment_score: number;
  sentiment_direction: 'supports' | 'opposes' | 'neutral';
} {
  const lower = name.toLowerCase();

  // Check BJP keywords
  for (const kw of BJP_KEYWORDS) {
    if (lower.includes(kw)) {
      const isOfficial = ['bjp', 'bharatiya janata', 'bharatiya janta', 'modi'].some(o => lower.includes(o));
      return {
        affiliated_party: 'bjp',
        classification: isOfficial ? 'official' : 'unofficial',
        confidence_score: isOfficial ? 1.0 : 0.75,
        sentiment_score: 0.7,
        sentiment_direction: 'supports',
      };
    }
  }

  // Check INC keywords
  for (const kw of INC_KEYWORDS) {
    if (lower.includes(kw)) {
      const isOfficial = ['congress', 'inc', 'indian national congress'].some(o => lower.includes(o));
      return {
        affiliated_party: 'inc',
        classification: isOfficial ? 'official' : 'unofficial',
        confidence_score: isOfficial ? 1.0 : 0.75,
        sentiment_score: 0.7,
        sentiment_direction: 'supports',
      };
    }
  }

  // Check AAP keywords
  for (const kw of AAP_KEYWORDS) {
    if (lower.includes(kw)) {
      const isOfficial = ['aap', 'aam aadmi'].some(o => lower.includes(o));
      return {
        affiliated_party: 'aap',
        classification: isOfficial ? 'official' : 'unofficial',
        confidence_score: isOfficial ? 1.0 : 0.75,
        sentiment_score: 0.7,
        sentiment_direction: 'supports',
      };
    }
  }

  // Check TMC keywords
  for (const kw of TMC_KEYWORDS) {
    if (lower.includes(kw)) {
      return {
        affiliated_party: 'tmc',
        classification: 'official',
        confidence_score: 0.85,
        sentiment_score: 0.7,
        sentiment_direction: 'supports',
      };
    }
  }

  // Check DMK keywords
  for (const kw of DMK_KEYWORDS) {
    if (lower.includes(kw)) {
      return {
        affiliated_party: 'dmk',
        classification: 'official',
        confidence_score: 0.85,
        sentiment_score: 0.7,
        sentiment_direction: 'supports',
      };
    }
  }

  // Check other regional parties
  for (const kw of OTHER_PARTY_KEYWORDS) {
    if (lower.includes(kw)) {
      return {
        affiliated_party: 'other',
        classification: 'unofficial',
        confidence_score: 0.7,
        sentiment_score: 0.5,
        sentiment_direction: 'supports',
      };
    }
  }

  return {
    affiliated_party: null,
    classification: 'unclassified',
    confidence_score: 0.3,
    sentiment_score: 0.0,
    sentiment_direction: 'neutral',
  };
}

async function getAiClassification(advertiserName: string, samples: any[]) {
  const prompt = `
You are an expert AI political analyst for India.
Classify the following advertiser based on their name and a sample of their ads (which includes ad types, targeted regions, and max spend).

Advertiser Name: ${advertiserName}
Sample Ads: ${JSON.stringify(samples || [])}

Respond ONLY with a valid JSON object matching exactly this structure:
{
  "affiliated_party": "bjp" | "inc" | "aap" | "tmc" | "dmk" | "other" | null,
  "classification": "official" | "unofficial" | "unclassified",
  "sentiment_score": number, // -1.0 to 1.0 (-1=opposes, 1=supports, 0=neutral)
  "sentiment_direction": "supports" | "opposes" | "neutral",
  "confidence_score": number, // 0.0 to 1.0 (how confident are you)
  "ai_reasoning": "string" // A brief explanation (max 2 sentences) of why you made this classification based on the name and ad sample.
}
If they seem like a legitimate official political party account, mark classification as "official". If they are a PAC, fan page, or unverified proxy, mark "unofficial".
If there's not enough info to classify, use "unclassified" and null for party.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });
    return JSON.parse(response.text);
  } catch (err) {
    // Silent fail and return null to use heuristic fallback
    console.error(`  [AI] Failed for ${advertiserName}:`, (err as Error).message);
    return null;
  }
}

// ── Fetch Functions ─────────────────────────────────

async function fetchAdvertisers(): Promise<void> {
  console.log(`\n📊 Fetching advertiser stats (India, ${CURRENT_YEAR})...`);

  // advertiser_stats has all-time totals with no date column, so we
  // compute current-year spend by aggregating from weekly_spend instead.
  const sql = `
    SELECT
      a.advertiser_id,
      a.advertiser_name,
      a.regions,
      a.elections,
      a.total_creatives,
      COALESCE(ws_year.spend_inr_year, 0) AS spend_inr
    FROM \`${DATASET}.advertiser_stats\` a
    INNER JOIN (
      SELECT advertiser_id, SUM(spend_inr) AS spend_inr_year
      FROM \`${DATASET}.advertiser_weekly_spend\`
      WHERE week_start_date >= '${YEAR_START}'
        AND spend_inr > 0
      GROUP BY advertiser_id
    ) ws_year ON a.advertiser_id = ws_year.advertiser_id
    WHERE a.regions LIKE '%IN%'
      AND a.total_creatives > 0
    ORDER BY ws_year.spend_inr_year DESC
    LIMIT 200
  `;

  interface RawAdvertiser {
    advertiser_id: string;
    advertiser_name: string;
    regions: string;
    elections: string;
    total_creatives: number;
    spend_inr: number;
  }

  const rows = await query<RawAdvertiser>(sql);
  console.log(`  Found ${rows.length} advertisers from BigQuery`);

  console.log(`  Fetching sample ads for AI context...`);
  const samplesSql = `
    SELECT
      advertiser_id,
      ARRAY_AGG(STRUCT(ad_type, geo_targeting_included, spend_range_max_inr) LIMIT 5) as samples
    FROM \`${DATASET}.creative_stats\`
    WHERE regions LIKE '%IN%' AND date_range_start >= '${YEAR_START}'
    GROUP BY advertiser_id
  `;
  const samplesRows = await query<{ advertiser_id: string; samples: any[] }>(samplesSql);
  const samplesMap = new Map(samplesRows.map(r => [r.advertiser_id, r.samples]));

  console.log(`  Running Gemini AI classification...`);
  
  const advertisers = [];
  const BATCH_SIZE = 15;
  
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    
    const batchResults = await Promise.all(batch.map(async row => {
      const samples = samplesMap.get(row.advertiser_id) || [];
      const aiResult = await getAiClassification(row.advertiser_name, samples);
      const fallback = classifyAdvertiser(row.advertiser_name);
      
      const enrichment = aiResult || fallback;

      return {
        advertiser_id: row.advertiser_id,
        advertiser_name: row.advertiser_name,
        regions: row.regions ? row.regions.split(',').map((r: string) => r.trim()) : ['IN'],
        elections: row.elections ? row.elections.split(',').map((e: string) => e.trim()) : [],
        total_creatives: row.total_creatives,
        spend_range_min_usd: Math.round(row.spend_inr * 0.8),
        spend_range_max_usd: Math.round(row.spend_inr * 1.2),
        total_spend_usd: row.spend_inr,
        meets_threshold: row.spend_inr > 50000,
        is_verified: enrichment.classification === 'official',
        ...enrichment,
        ai_reasoning: enrichment.ai_reasoning || (aiResult ? undefined : 'Classified using fallback heuristics.'),
      };
    }));
    
    advertisers.push(...batchResults);
    process.stdout.write(`\r  Processed ${Math.min(i + BATCH_SIZE, rows.length)} / ${rows.length} advertisers`);
  }
  console.log();

  writeCache('advertisers.json', advertisers);
}

async function fetchWeeklySpend(): Promise<void> {
  console.log(`\n📈 Fetching weekly spend data (India, ${CURRENT_YEAR})...`);

  const sql = `
    SELECT
      ws.advertiser_id,
      ws.advertiser_name,
      ws.week_start_date,
      ws.spend_inr,
      ws.election_cycle
    FROM \`${DATASET}.advertiser_weekly_spend\` ws
    INNER JOIN (
      SELECT DISTINCT advertiser_id
      FROM \`${DATASET}.advertiser_stats\`
      WHERE regions LIKE '%IN%'
    ) india ON ws.advertiser_id = india.advertiser_id
    WHERE ws.spend_inr > 0
      AND ws.week_start_date >= '${YEAR_START}'
    ORDER BY ws.week_start_date DESC
    LIMIT 5000
  `;

  interface RawWeeklySpend {
    advertiser_id: string;
    advertiser_name: string;
    week_start_date: { value: string } | string;
    spend_inr: number;
    election_cycle: string;
  }

  const rows = await query<RawWeeklySpend>(sql);
  console.log(`  Found ${rows.length} weekly spend records`);

  const weeklySpend = rows.map(row => ({
    advertiser_id: row.advertiser_id,
    advertiser_name: row.advertiser_name,
    week_start_date: typeof row.week_start_date === 'object' && row.week_start_date !== null
      ? (row.week_start_date as { value: string }).value
      : String(row.week_start_date),
    spend_usd: row.spend_inr,
    election_cycle: row.election_cycle || '2024',
  }));

  writeCache('weeklySpend.json', weeklySpend);
}

async function fetchGeoSpend(): Promise<void> {
  console.log(`\n🌍 Fetching geographic spend data (India, ${CURRENT_YEAR})...`);

  // The advertiser_geo_spend table only has US/GB data, so we derive
  // state-level spending from creative_stats.geo_targeting_included
  // Format: "Tamil Nadu,India" or "Delhi,India" etc.
  const sql = `
    SELECT
      geo_targeting_included,
      COUNT(*) AS creative_count,
      COUNT(DISTINCT advertiser_id) AS advertiser_count,
      SUM(spend_range_min_inr) AS spend_min,
      SUM(spend_range_max_inr) AS spend_max
    FROM \`${DATASET}.creative_stats\`
    WHERE regions LIKE '%IN%'
      AND geo_targeting_included IS NOT NULL
      AND geo_targeting_included != ''
      AND spend_range_max_inr > 0
      AND date_range_start >= '${YEAR_START}'
    GROUP BY geo_targeting_included
    ORDER BY spend_max DESC
    LIMIT 200
  `;

  interface RawGeoRow {
    geo_targeting_included: string;
    creative_count: number;
    advertiser_count: number;
    spend_min: number;
    spend_max: number;
  }

  const rows = await query<RawGeoRow>(sql);
  console.log(`  Found ${rows.length} geo-targeting groups`);

  // Indian states list for matching
  const INDIAN_STATES = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Puducherry',
    'Chandigarh', 'Andaman and Nicobar Islands', 'Dadra and Nagar Haveli and Daman and Diu',
    'Lakshadweep',
  ];

  // Aggregate spending by state
  const stateMap = new Map<string, { total: number; advertiserIds: Set<number>; creatives: number }>();

  for (const row of rows) {
    const geoStr = row.geo_targeting_included;
    const midSpend = Math.round((row.spend_min + row.spend_max) / 2);

    // Find which state(s) this geo_targeting matches
    const matchedStates = new Set<string>();

    // Simple state-level entries like "Tamil Nadu,India"
    for (const state of INDIAN_STATES) {
      if (geoStr.includes(state)) {
        matchedStates.add(state);
      }
    }

    // If just "India" with no state, skip (it's national-level)
    if (matchedStates.size === 0) continue;

    // Distribute spend equally among matched states
    const spendPerState = Math.round(midSpend / matchedStates.size);

    for (const state of matchedStates) {
      const existing = stateMap.get(state) ?? { total: 0, advertiserIds: new Set<number>(), creatives: 0 };
      existing.total += spendPerState;
      existing.advertiserIds.add(row.advertiser_count);
      existing.creatives += row.creative_count;
      stateMap.set(state, existing);
    }
  }

  const geoSpend = Array.from(stateMap.entries())
    .map(([state, data]) => ({
      region: state,
      region_code: state.substring(0, 2).toUpperCase(),
      total_spend_usd: data.total,
      official_spend_usd: Math.round(data.total * 0.7),
      unofficial_spend_usd: Math.round(data.total * 0.3),
      advertiser_count: data.advertiserIds.size,
    }))
    .sort((a, b) => b.total_spend_usd - a.total_spend_usd)
    .slice(0, 36);

  console.log(`  Aggregated into ${geoSpend.length} Indian states`);
  writeCache('geoSpend.json', geoSpend);
}

async function fetchCreatives(): Promise<void> {
  console.log(`\n🎨 Fetching creative stats (India, ${CURRENT_YEAR})...`);

  const sql = `
    SELECT
      ad_id,
      ad_url,
      ad_type,
      advertiser_id,
      advertiser_name,
      date_range_start,
      date_range_end,
      spend_range_min_inr,
      spend_range_max_inr,
      impressions,
      regions
    FROM \`${DATASET}.creative_stats\`
    WHERE spend_range_max_inr > 0
      AND regions LIKE '%IN%'
      AND date_range_start >= '${YEAR_START}'
    ORDER BY spend_range_max_inr DESC
    LIMIT 500
  `;

  interface RawCreative {
    ad_id: string;
    ad_url: string;
    ad_type: string;
    advertiser_id: string;
    advertiser_name: string;
    date_range_start: { value: string } | string;
    date_range_end: { value: string } | string;
    spend_range_min_inr: number;
    spend_range_max_inr: number;
    impressions: string | null;
    regions: string;
  }

  const rows = await query<RawCreative>(sql);
  console.log(`  Found ${rows.length} creatives`);

  const creatives = rows.map(row => {
    const enrichment = classifyAdvertiser(row.advertiser_name);

    let impressionsMin = 0;
    let impressionsMax = 0;
    if (row.impressions) {
      const impStr = row.impressions.toLowerCase().replace(/,/g, '');
      const parseNum = (s: string): number => {
        if (s.includes('k')) return parseFloat(s.replace('k', '')) * 1000;
        if (s.includes('m')) return parseFloat(s.replace('m', '')) * 1000000;
        return parseFloat(s) || 0;
      };
      if (impStr.includes('-')) {
        const parts = impStr.split('-');
        impressionsMin = parseNum(parts[0].replace(/[≤≥<>]/g, '').trim());
        impressionsMax = parseNum(parts[1].trim());
      } else {
        const num = parseNum(impStr.replace(/[≤≥<>]/g, '').trim());
        impressionsMin = 0;
        impressionsMax = num;
      }
    }

    const startDate = typeof row.date_range_start === 'object' && row.date_range_start !== null
      ? (row.date_range_start as { value: string }).value
      : String(row.date_range_start || '');
    const endDate = typeof row.date_range_end === 'object' && row.date_range_end !== null
      ? (row.date_range_end as { value: string }).value
      : String(row.date_range_end || '');

    const spendMid = Math.round((row.spend_range_min_inr + row.spend_range_max_inr) / 2);

    return {
      ad_id: row.ad_id,
      ad_url: row.ad_url || '#',
      ad_type: (row.ad_type || 'TEXT') as 'TEXT' | 'IMAGE' | 'VIDEO',
      advertiser_id: row.advertiser_id,
      advertiser_name: row.advertiser_name,
      date_range_start: startDate,
      date_range_end: endDate,
      spend_usd: spendMid,
      impressions_min: impressionsMin,
      impressions_max: impressionsMax,
      regions: row.regions ? row.regions.split(',').map((r: string) => r.trim()) : ['IN'],
      sentiment_score: enrichment.sentiment_score,
      sentiment_direction: enrichment.sentiment_direction,
      affiliated_party: enrichment.affiliated_party,
    };
  });

  writeCache('creatives.json', creatives);
}

async function fetchMetadata(): Promise<void> {
  writeCache('_metadata.json', {
    last_fetched: new Date().toISOString(),
    source: 'Google Political Ads BigQuery Public Dataset',
    dataset: DATASET,
    project_id: projectId,
    country: 'India',
    currency: 'INR',
    year: CURRENT_YEAR,
  });
}

// ── Main ────────────────────────────────────────────

async function main(): Promise<void> {
  console.log('🚀 PolitiTrack Data Pipeline (India 🇮🇳)');
  console.log('═══════════════════════════════════════');
  console.log(`  Project:  ${projectId}`);
  console.log(`  Dataset:  ${DATASET}`);
  console.log(`  Country:  India (IN)`);
  console.log(`  Currency: INR (₹)`);
  console.log(`  Year:     ${CURRENT_YEAR} (from ${YEAR_START})`);
  console.log(`  Cache:    ${CACHE_DIR}`);
  console.log(`  Time:     ${new Date().toISOString()}`);
  console.log('═══════════════════════════════════════');

  try {
    await fetchAdvertisers();
    await fetchWeeklySpend();
    await fetchGeoSpend();
    await fetchCreatives();
    await fetchMetadata();

    console.log('\n✅ Data pipeline complete!');
    console.log(`   All cache files written to ${CACHE_DIR}`);
  } catch (error) {
    console.error('\n❌ Pipeline failed:', error);
    process.exit(1);
  }
}

main();
