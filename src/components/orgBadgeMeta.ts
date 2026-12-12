export type OrgLogoType =
  | 'cnss'
  | 'cimr'
  | 'amo'
  | 'cmr'
  | 'cnops'
  | 'rcar'
  | 'ir'
  | 'mutuelle';

export interface OrgMeta {
  code: string;
  gradStart: string;
  gradEnd: string;
  accent: string;
  fontSize: number;
}

export const ORG_META: Record<OrgLogoType, OrgMeta> = {
  cnss: {
    code: 'CNSS',
    gradStart: '#0284C7',
    gradEnd: '#1E3A8A',
    accent: '#F59E0B',
    fontSize: 9.5,
  },
  cimr: {
    code: 'CIMR',
    gradStart: '#7C3AED',
    gradEnd: '#4C1D95',
    accent: '#C4B5FD',
    fontSize: 9.5,
  },
  amo: {
    code: 'AMO',
    gradStart: '#06B6D4',
    gradEnd: '#0E7490',
    accent: '#A5F3FC',
    fontSize: 10.5,
  },
  cmr: {
    code: 'CMR',
    gradStart: '#059669',
    gradEnd: '#064E3B',
    accent: '#FBBF24',
    fontSize: 10.5,
  },
  cnops: {
    code: 'CNOPS',
    gradStart: '#0D9488',
    gradEnd: '#115E59',
    accent: '#99F6E4',
    fontSize: 8.2,
  },
  rcar: {
    code: 'RCAR',
    gradStart: '#4F46E5',
    gradEnd: '#312E81',
    accent: '#FDE68A',
    fontSize: 9.5,
  },
  ir: {
    code: 'IR',
    gradStart: '#D97706',
    gradEnd: '#92400E',
    accent: '#FDE68A',
    fontSize: 12,
  },
  mutuelle: {
    code: 'MUT',
    gradStart: '#DB2777',
    gradEnd: '#831843',
    accent: '#FBCFE8',
    fontSize: 10,
  },
};

/**
 * Generates a pure inline SVG badge string for exported A4 HTML/PDF documents.
 */
export function getOrgBadgeSvgString(org: OrgLogoType, px = 26): string {
  const meta = ORG_META[org];
  return `<svg width="${px}" height="${px}" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" style="vertical-align:middle;flex-shrink:0;">
    <defs>
      <linearGradient id="pdf_${org}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${meta.gradStart}"/>
        <stop offset="100%" stop-color="${meta.gradEnd}"/>
      </linearGradient>
    </defs>
    <rect x="1" y="1" width="38" height="38" rx="11" fill="url(#pdf_${org})" stroke="rgba(255,255,255,0.4)" stroke-width="1.2"/>
    <path d="M4 10 C4 5.5 7.5 3 12 3 H28 C32.5 3 36 5.5 36 10 V14 C26 17 14 17 4 14 Z" fill="rgba(255,255,255,0.22)"/>
    <circle cx="31" cy="9" r="2.4" fill="${meta.accent}"/>
    <text x="20" y="25" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="${meta.fontSize}" font-weight="800" text-anchor="middle">${meta.code}</text>
  </svg>`;
}
