import {
  getDashboardStats, getPartyStats, getAdvertisers,
  getTimelineData, getGeoSpend, getCacheMetadata,
} from '@/services/dataService';

import DashboardClient from './DashboardClient';

export default async function Dashboard() {
  const [stats, partyStats, advertisers, timeline, geoData] = await Promise.all([
    getDashboardStats(),
    getPartyStats(),
    getAdvertisers(),
    getTimelineData(),
    getGeoSpend(),
  ]);

  const metadata = getCacheMetadata();

  return (
    <DashboardClient
      stats={stats}
      partyStats={partyStats}
      advertisers={advertisers}
      timeline={timeline}
      geoData={geoData}
      lastFetched={metadata?.last_fetched ?? null}
    />
  );
}
