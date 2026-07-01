import { Party } from './types';

export const PARTIES: Party[] = [
  {
    slug: 'bjp',
    name: 'Bharatiya Janata Party',
    abbreviation: 'BJP',
    color: '#f97316',
    colorLight: '#fdba74',
    description: 'India\'s ruling national party, part of the NDA alliance.',
  },
  {
    slug: 'inc',
    name: 'Indian National Congress',
    abbreviation: 'INC',
    color: '#22c55e',
    colorLight: '#86efac',
    description: 'India\'s oldest national party, leading the INDIA alliance.',
  },
  {
    slug: 'aap',
    name: 'Aam Aadmi Party',
    abbreviation: 'AAP',
    color: '#3b82f6',
    colorLight: '#93c5fd',
    description: 'Anti-corruption party governing Delhi and Punjab.',
  },
  {
    slug: 'tmc',
    name: 'All India Trinamool Congress',
    abbreviation: 'TMC',
    color: '#06b6d4',
    colorLight: '#67e8f9',
    description: 'Regional party governing West Bengal.',
  },
  {
    slug: 'dmk',
    name: 'Dravida Munnetra Kazhagam',
    abbreviation: 'DMK',
    color: '#ef4444',
    colorLight: '#fca5a5',
    description: 'Dravidian party governing Tamil Nadu.',
  },
  {
    slug: 'other',
    name: 'Other / Regional Parties',
    abbreviation: 'OTH',
    color: '#8b5cf6',
    colorLight: '#c4b5fd',
    description: 'SP, BSP, NCP, JD(U), Shiv Sena, and other regional parties.',
  },
];

export function getPartyBySlug(slug: string): Party | undefined {
  return PARTIES.find(p => p.slug === slug);
}

export function getPartyColor(slug: string): string {
  return getPartyBySlug(slug)?.color ?? '#6b7280';
}

export function getPartyName(slug: string): string {
  return getPartyBySlug(slug)?.name ?? 'Unknown';
}
