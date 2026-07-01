/**
 * BigQuery Client — connects to Google Political Ads public dataset.
 *
 * Uses the service account credentials from GOOGLE_APPLICATION_CREDENTIALS
 * and the project ID from GCP_PROJECT_ID (both set in .env.local).
 */

import { BigQuery } from '@google-cloud/bigquery';
import path from 'path';

function createClient(): BigQuery {
  const credentialsPath =
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    path.resolve(process.cwd(), 'secrets', 'service-account.json');

  const projectId = process.env.GCP_PROJECT_ID || 'politicaladtracker';

  return new BigQuery({
    projectId,
    keyFilename: credentialsPath,
  });
}

const bigquery = createClient();

// The public dataset containing Google Political Ads transparency data
const DATASET = 'bigquery-public-data.google_political_ads';

/**
 * Run a BigQuery SQL query and return typed rows.
 */
export async function queryBigQuery<T>(sql: string): Promise<T[]> {
  const [rows] = await bigquery.query({ query: sql, location: 'US' });
  return rows as T[];
}

export { bigquery, DATASET };
