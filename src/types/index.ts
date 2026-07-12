export enum Role {
  ADMIN = 'ADMIN',
  DL = 'DL',
  LSE = 'LSE',
  TL = 'TL',
  PO = 'PO',
  ENGINEER = 'ENGINEER',
}

export enum Technology {
  BE = 'Backend',
  AUTOMATION = 'Automation',
  WEB = 'Web',
  IOS = 'iOS',
  ANDROID = 'Android',
  DEVOPS = 'DevOps',
  SITECORE = 'Sitecore',
  FINACLE = 'Finacle',
  TIBCO = 'TIBCO',
  EDP = 'EDP',
  RTS = 'RTS',
  FULL_STACK = 'Full Stack',
  RUST = 'Rust',
}

export type ResourceType = 'FTE' | 'FTC' | 'Vendor';
export type LocationType = 'Onsite' | 'Offshore';

export interface Tribe {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  password: string;
  role: Role;
  technology?: Technology;
  avatar?: string;
  staffId?: string;
  resource?: ResourceType;
  location?: LocationType;
  createdAt: string;
}

export type Chapter =
  | 'Core & Tech'
  | 'International'
  | 'Products & Services'
  | 'Payments & Regulatory';

export interface Squad {
  id: string;
  name: string;
  description: string;
  tribeId: string;
  dlId: string;
  lseId: string;
  tlId: string;
  poId: string;
  chapter: Chapter;
  location?: string;
  jiraLink?: string;
  createdAt: string;
}

export interface SquadEngineer {
  id: string;
  squadId: string;
  engineerId: string;
}

export interface DL_LSE_Mapping {
  id: string;
  dlId: string;
  lseId: string;
}

export interface EnrichedSquad extends Squad {
  tribe: Tribe;
  dl: User | null;
  lse: User | null;
  tl: User | null;
  po: User | null;
  engineers: User[];
}

export interface FakeDatabase {
  users: User[];
  tribes: Tribe[];
  squads: Squad[];
  squadEngineers: SquadEngineer[];
  dlLseMapping: DL_LSE_Mapping[];
}

export interface SearchResult {
  type: 'user' | 'squad' | 'role' | 'technology';
  item: any;
  hierarchy?: {
    dl?: User;
    lse?: User;
    tl?: User;
    squad?: Squad;
  };
}

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: Role;
  avatar?: string;
}

export type LeaderType = 'dl' | 'lse' | 'tl' | 'po';
