import {
  Advertiser, WeeklySpend, GeoSpend, CreativeStats,
  PartyStats, DashboardStats, FilterOptions, TimelineDataPoint,
} from '../data/types';
import { PARTIES } from '../data/parties';
import * as fs from 'fs';
import * as path from 'path';

// ── Data Loading ─────────────────────────────
// Try to load from BigQuery cache first, fall back to mock data

const CACHE_DIR = path.resolve(process.cwd(), 'src', 'data', 'cache');

function loadCacheFile<T>(filename: string): T | null {
  const filepath = path.join(CACHE_DIR, filename);
  try {
    if (fs.existsSync(filepath)) {
      const raw = fs.readFileSync(filepath, 'utf-8');
      return JSON.parse(raw) as T;
    }
  } catch (e) {
    console.warn(`Failed to load cache file ${filename}:`, e);
  }
  return null;
}

// Lazy-loaded data with fallback to mock
let _advertisers: Advertiser[] | null = null;
let _weeklySpend: WeeklySpend[] | null = null;
let _geoSpend: GeoSpend[] | null = null;
let _creatives: CreativeStats[] | null = null;

async function getAdvertiserData(): Promise<Advertiser[]> {
  if (!_advertisers) {
    const cached = loadCacheFile<Advertiser[]>('advertisers.json');
    if (cached && cached.length > 0) {
      console.log(`📊 Loaded ${cached.length} advertisers from BigQuery cache`);
      _advertisers = cached;
    } else {
      console.log('⚠️  No BigQuery cache found, using mock data');
      const { MOCK_ADVERTISERS } = await import('../data/mockData');
      _advertisers = MOCK_ADVERTISERS;
    }
  }
  return _advertisers;
}

async function getWeeklySpendData(): Promise<WeeklySpend[]> {
  if (!_weeklySpend) {
    const cached = loadCacheFile<WeeklySpend[]>('weeklySpend.json');
    if (cached && cached.length > 0) {
      console.log(`📈 Loaded ${cached.length} weekly spend records from BigQuery cache`);
      _weeklySpend = cached;
    } else {
      const { MOCK_WEEKLY_SPEND } = await import('../data/mockData');
      _weeklySpend = MOCK_WEEKLY_SPEND;
    }
  }
  return _weeklySpend;
}

async function getGeoSpendData(): Promise<GeoSpend[]> {
  if (!_geoSpend) {
    const cached = loadCacheFile<GeoSpend[]>('geoSpend.json');
    if (cached && cached.length > 0) {
      console.log(`🌍 Loaded ${cached.length} geo records from BigQuery cache`);
      _geoSpend = cached;
    } else {
      const { MOCK_GEO_SPEND } = await import('../data/mockData');
      _geoSpend = MOCK_GEO_SPEND;
    }
  }
  return _geoSpend;
}

async function getCreativeData(): Promise<CreativeStats[]> {
  if (!_creatives) {
    const cached = loadCacheFile<CreativeStats[]>('creatives.json');
    if (cached && cached.length > 0) {
      console.log(`🎨 Loaded ${cached.length} creatives from BigQuery cache`);
      _creatives = cached;
    } else {
      const { MOCK_CREATIVES } = await import('../data/mockData');
      _creatives = MOCK_CREATIVES;
    }
  }
  return _creatives;
}

// ── Advertiser Queries ───────────────────────

export async function getAdvertisers(filters?: FilterOptions): Promise<Advertiser[]> {
  const data = await getAdvertiserData();
  let results = [...data];

  if (filters?.party && filters.party !== 'all') {
    results = results.filter(a => a.affiliated_party === filters.party);
  }
  if (filters?.classification && filters.classification !== 'all') {
    results = results.filter(a => a.classification === filters.classification);
  }
  if (filters?.minSpend) {
    results = results.filter(a => a.total_spend_usd >= filters.minSpend!);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    results = results.filter(a => a.advertiser_name.toLowerCase().includes(q));
  }

  const sortBy = filters?.sortBy ?? 'total_spend_usd';
  const order = filters?.sortOrder ?? 'desc';
  results.sort((a, b) => {
    const aVal = (a as unknown as Record<string, unknown>)[sortBy] as number;
    const bVal = (b as unknown as Record<string, unknown>)[sortBy] as number;
    return order === 'desc' ? bVal - aVal : aVal - bVal;
  });

  return results;
}

export async function getAdvertiserById(id: string): Promise<Advertiser | undefined> {
  const data = await getAdvertiserData();
  return data.find(a => a.advertiser_id === id);
}

// ── Weekly Spend Queries ─────────────────────

export async function getWeeklySpend(advertiserId?: string): Promise<WeeklySpend[]> {
  const data = await getWeeklySpendData();
  if (advertiserId) {
    return data.filter(w => w.advertiser_id === advertiserId);
  }
  return data;
}

export async function getTimelineData(partySlug?: string): Promise<TimelineDataPoint[]> {
  const advertisers = await getAdvertiserData();
  const weeklySpend = await getWeeklySpendData();

  const filteredAdvertisers = partySlug
    ? advertisers.filter(a => a.affiliated_party === partySlug)
    : advertisers;

  const advertiserIds = new Set(filteredAdvertisers.map(a => a.advertiser_id));
  const relevantSpend = weeklySpend.filter(w => advertiserIds.has(w.advertiser_id));

  const weekMap = new Map<string, { official: number; unofficial: number }>();

  for (const ws of relevantSpend) {
    const adv = filteredAdvertisers.find(a => a.advertiser_id === ws.advertiser_id);
    if (!adv) continue;
    const existing = weekMap.get(ws.week_start_date) ?? { official: 0, unofficial: 0 };
    if (adv.classification === 'official') {
      existing.official += ws.spend_usd;
    } else {
      existing.unofficial += ws.spend_usd;
    }
    weekMap.set(ws.week_start_date, existing);
  }

  return Array.from(weekMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, data]) => ({
      week,
      official: data.official,
      unofficial: data.unofficial,
      total: data.official + data.unofficial,
    }));
}

// ── Geographic Queries ───────────────────────

export async function getGeoSpend(): Promise<GeoSpend[]> {
  return getGeoSpendData();
}

// ── Creative Queries ─────────────────────────

export async function getCreatives(advertiserId?: string): Promise<CreativeStats[]> {
  const data = await getCreativeData();
  if (advertiserId) {
    return data.filter(c => c.advertiser_id === advertiserId);
  }
  return data;
}

// ── Party Stats ──────────────────────────────

export async function getPartyStats(): Promise<PartyStats[]> {
  const advertisers = await getAdvertiserData();
  const weeklySpend = await getWeeklySpendData();

  return PARTIES.map(party => {
    const partyAdvertisers = advertisers.filter(a => a.affiliated_party === party.slug);
    const officialAdv = partyAdvertisers.filter(a => a.classification === 'official');
    const unofficialAdv = partyAdvertisers.filter(a => a.classification === 'unofficial');

    const officialSpend = officialAdv.reduce((s, a) => s + a.total_spend_usd, 0);
    const unofficialSpend = unofficialAdv.reduce((s, a) => s + a.total_spend_usd, 0);

    const topAdv = [...partyAdvertisers].sort((a, b) => b.total_spend_usd - a.total_spend_usd)[0];

    // Generate weekly data for this party
    const advertiserIds = new Set(partyAdvertisers.map(a => a.advertiser_id));
    const relevantSpend = weeklySpend.filter(w => advertiserIds.has(w.advertiser_id));
    const weekMap = new Map<string, { official: number; unofficial: number }>();
    for (const ws of relevantSpend) {
      const adv = partyAdvertisers.find(a => a.advertiser_id === ws.advertiser_id);
      if (!adv) continue;
      const existing = weekMap.get(ws.week_start_date) ?? { official: 0, unofficial: 0 };
      if (adv.classification === 'official') existing.official += ws.spend_usd;
      else existing.unofficial += ws.spend_usd;
      weekMap.set(ws.week_start_date, existing);
    }
    const weeklyData = Array.from(weekMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([week, data]) => ({ week, official: data.official, unofficial: data.unofficial }));

    return {
      party,
      total_spend: officialSpend + unofficialSpend,
      official_spend: officialSpend,
      unofficial_spend: unofficialSpend,
      total_advertisers: partyAdvertisers.length,
      official_advertisers: officialAdv.length,
      unofficial_advertisers: unofficialAdv.length,
      flagged_advertisers: 0,
      top_advertiser: topAdv?.advertiser_name ?? 'N/A',
      spend_trend: Math.round((Math.random() * 30 - 5) * 10) / 10,
      weekly_data: weeklyData,
    };
  });
}

// ── Dashboard Stats ──────────────────────────

export async function getDashboardStats(): Promise<DashboardStats> {
  const all = await getAdvertiserData();
  const official = all.filter(a => a.classification === 'official');
  const unofficial = all.filter(a => a.classification === 'unofficial');
  const flagged = all.filter(a => a.classification === 'unclassified' && a.total_spend_usd > 50000);

  return {
    total_spend: all.reduce((s, a) => s + a.total_spend_usd, 0),
    official_spend: official.reduce((s, a) => s + a.total_spend_usd, 0),
    unofficial_spend: unofficial.reduce((s, a) => s + a.total_spend_usd, 0),
    total_advertisers: all.length,
    flagged_count: flagged.length,
    spend_trend: 12.4,
    advertiser_trend: 8.2,
  };
}

// ── Cache Metadata ───────────────────────────

export function getCacheMetadata(): { last_fetched: string; source: string } | null {
  return loadCacheFile<{ last_fetched: string; source: string }>('_metadata.json');
}
