export interface OperationHub {
  id: string;
  region: string;
  countries: string;
  /** Editable number of completed export/OEM operations for client credibility */
  operationsCount: number;
  /** Real geographic coordinates [longitude, latitude] */
  coords: [number, number];
  /** ISO 3166-1 numeric codes highlighted on the real world map when active */
  isoCodes: string[];
  regulatoryBodies: string;
  transitWindow: string;
  coldChainReady: boolean;
}

/**
 * Seoul HQ origin — real coordinates [longitude, latitude]
 */
export const SEOUL_ORIGIN = {
  label: 'SEOUL (HQ)',
  coords: [126.978, 37.5665] as [number, number],
  isoCode: '410', // South Korea
};

/**
 * EASY CLIENT CONFIGURATION:
 * Update `operationsCount`, `countries`, or `regulatoryBodies` below
 * to reflect OperaBio's exact regional shipment / OEM operation totals.
 */
export const OPERATION_HUBS: OperationHub[] = [
  {
    id: 'latam',
    region: 'Latin America',
    countries: 'Brazil · Paraguay · Colombia · Mexico · Chile',
    operationsCount: 148,
    coords: [-55.5, -18.5],
    isoCodes: ['076', '600', '170', '484', '152', '032', '604'],
    regulatoryBodies: 'ANVISA · DINAVISA · INVIMA · COFEPRIS',
    transitWindow: '4–6 days · Cold-Chain Air',
    coldChainReady: true,
  },
  {
    id: 'europe',
    region: 'Europe & UK',
    countries: 'Spain · Germany · Poland · UK · Italy · France',
    operationsCount: 96,
    coords: [9.5, 49.5],
    isoCodes: ['724', '276', '616', '826', '380', '250', '528', '620'],
    regulatoryBodies: 'CPNP · EU MDR Technical File',
    transitWindow: '3–5 days · Express Air',
    coldChainReady: true,
  },
  {
    id: 'mena',
    region: 'MENA & GCC',
    countries: 'UAE · Saudi Arabia · Turkey · Qatar',
    operationsCount: 112,
    coords: [48.5, 25.5],
    isoCodes: ['784', '682', '792', '634', '414', '818'],
    regulatoryBodies: 'MOH · SFDA · Legalized CFS',
    transitWindow: '3–4 days · Cold-Chain Air',
    coldChainReady: true,
  },
  {
    id: 'cis',
    region: 'CIS & Eurasia',
    countries: 'Kazakhstan · Uzbekistan · Georgia · Armenia',
    operationsCount: 84,
    coords: [68.5, 48.0],
    isoCodes: ['398', '860', '268', '051', '031'],
    regulatoryBodies: 'EAEU · Local MOH Dossiers',
    transitWindow: '3–5 days · Direct Cargo',
    coldChainReady: true,
  },
  {
    id: 'apac',
    region: 'Asia-Pacific',
    countries: 'Vietnam · Thailand · Singapore · Philippines · Australia',
    operationsCount: 175,
    coords: [105.8, 13.5],
    isoCodes: ['704', '764', '702', '608', '360', '458', '036'],
    regulatoryBodies: 'ASEAN Cosmetic & Medical Pathway',
    transitWindow: '2–3 days · Priority Cold-Chain',
    coldChainReady: true,
  },
  {
    id: 'na',
    region: 'North America',
    countries: 'United States · Canada',
    operationsCount: 62,
    coords: [-98.5, 39.8],
    isoCodes: ['840', '124'],
    regulatoryBodies: 'FDA / Health Canada Partner Support',
    transitWindow: '3–4 days · Express Air',
    coldChainReady: true,
  },
];
