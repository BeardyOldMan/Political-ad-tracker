// ============================================
// PolitiTrack — TypeScript Interfaces
// Mirrors Google Political Ads BigQuery schema
// with our AI enrichment extensions
// ============================================

export type Classification = 'official' | 'unofficial' | 'unclassified';
export type SentimentDirection = 'supports' | 'opposes' | 'neutral';

export interface Party {
  slug: string;
  name: string;
  abbreviation: string;
  color: string;
  colorLight: string;
  description: string;
}

export interface Advertiser {
  advertiser_id: string;
  advertiser_name: string;
  regions: string[];
  elections: string[];
  total_creatives: number;
  spend_range_min_usd: number;
  spend_range_max_usd: number;

  // Our AI enrichments
  classification: Classification;
  affiliated_party: string | null; // party slug
  sentiment_score: number;         // -1.0 to 1.0
  sentiment_direction: SentimentDirection;
  confidence_score: number;        // 0.0 to 1.0
  total_spend_usd: number;
  meets_threshold: boolean;
  is_verified: boolean;
  ai_reasoning?: string;
}

export interface CreativeStats {
  ad_id: string;
  ad_url: string;
  ad_type: 'TEXT' | 'IMAGE' | 'VIDEO';
  advertiser_id: string;
  advertiser_name: string;
  date_range_start: string;
  date_range_end: string;
  spend_usd: number;
  impressions_min: number;
  impressions_max: number;
  ad_text?: string;
  regions: string[];

  // AI enrichment
  sentiment_score: number;
  sentiment_direction: SentimentDirection;
  affiliated_party: string | null;
}

export interface WeeklySpend {
  advertiser_id: string;
  advertiser_name: string;
  week_start_date: string;
  spend_usd: number;
  election_cycle: string;
}

export interface GeoSpend {
  region: string;
  region_code: string;
  total_spend_usd: number;
  official_spend_usd: number;
  unofficial_spend_usd: number;
  advertiser_count: number;
}

export interface PartyStats {
  party: Party;
  total_spend: number;
  official_spend: number;
  unofficial_spend: number;
  total_advertisers: number;
  official_advertisers: number;
  unofficial_advertisers: number;
  flagged_advertisers: number;
  top_advertiser: string;
  spend_trend: number; // percentage change
  weekly_data: { week: string; official: number; unofficial: number }[];
}

export interface DashboardStats {
  total_spend: number;
  official_spend: number;
  unofficial_spend: number;
  total_advertisers: number;
  flagged_count: number;
  spend_trend: number;
  advertiser_trend: number;
}

export interface FilterOptions {
  party?: string;
  classification?: Classification | 'all';
  dateRange?: { start: string; end: string };
  minSpend?: number;
  search?: string;
  region?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface TimelineDataPoint {
  week: string;
  official: number;
  unofficial: number;
  total: number;
}
