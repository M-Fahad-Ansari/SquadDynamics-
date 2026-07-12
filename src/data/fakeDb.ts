import {
  Chapter,
  DL_LSE_Mapping,
  FakeDatabase,
  LocationType,
  ResourceType,
  Role,
  Squad,
  SquadEngineer,
  Technology,
  Tribe,
  User,
} from '@/types';

const TRIBE_NAME = 'Digital Products Everyday Banking';
const DEFAULT_PASSWORD = 'password123';

// Deterministic PRNG so the directory looks identical on every reload.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20260712);
const pick = <T,>(items: T[]): T => items[Math.floor(rand() * items.length)];
const pickInt = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));

const FIRST_NAMES = [
  'Ahmed', 'Fatima', 'Omar', 'Layla', 'Yousef', 'Mariam', 'Khalid', 'Noura', 'Rashid', 'Aisha',
  'Hassan', 'Zainab', 'Tariq', 'Huda', 'Bilal', 'Salma', 'Faisal', 'Reem', 'Adnan', 'Dana',
  'Priya', 'Rohan', 'Ananya', 'Vikram', 'Sneha', 'Arjun', 'Divya', 'Karthik', 'Meera', 'Sanjay',
  'Nikhil', 'Pooja', 'Rahul', 'Kavya', 'Deepak', 'Ishaan', 'Neha', 'Varun', 'Anjali', 'Suresh',
  'James', 'Sophia', 'Daniel', 'Emily', 'Michael', 'Olivia', 'Thomas', 'Hannah', 'Marcus', 'Claire',
  'Ivan', 'Elena', 'Pavel', 'Natalia', 'Marco', 'Giulia', 'Andrei', 'Irina', 'Lukas', 'Sofia',
  'Chen', 'Mei', 'Wei', 'Ling', 'Hiroshi', 'Yuki', 'Ravi', 'Nadia', 'Samir', 'Leila',
];

const LAST_NAMES = [
  'Al Mansoori', 'Al Zaabi', 'Khan', 'Rahman', 'Haddad', 'Nasser', 'Siddiqui', 'Farouk', 'Idris', 'Baig',
  'Sharma', 'Patel', 'Iyer', 'Nair', 'Reddy', 'Menon', 'Kulkarni', 'Rao', 'Chatterjee', 'Bose',
  'Whitfield', 'Harrington', 'Coleman', 'Baxter', 'Fletcher', 'Sinclair', 'Donovan', 'Ellis', 'Prescott', 'Kingsley',
  'Petrov', 'Volkov', 'Rossi', 'Conti', 'Novak', 'Kovacs', 'Larsen', 'Berg', 'Costa', 'Duarte',
  'Zhang', 'Lin', 'Tanaka', 'Okafor', 'Mensah', 'Silva', 'Torres', 'Navarro', 'Hussain', 'Qureshi',
];

const ALL_TECHNOLOGIES = Object.values(Technology);
const CORE_TECHNOLOGIES = [
  Technology.BE,
  Technology.WEB,
  Technology.AUTOMATION,
  Technology.IOS,
  Technology.ANDROID,
  Technology.FULL_STACK,
  Technology.DEVOPS,
];
const RESOURCES: ResourceType[] = ['FTE', 'FTE', 'FTE', 'FTC', 'Vendor', 'Vendor'];
const LOCATIONS: LocationType[] = ['Onsite', 'Onsite', 'Offshore', 'Offshore', 'Offshore'];

interface SquadSeed {
  name: string;
  code: string;
  chapter: Chapter;
  description: string;
}

const SQUAD_SEEDS: SquadSeed[] = [
  { name: 'Core Banking Platform', code: 'CBP', chapter: 'Core & Tech', description: 'Owns the account and ledger services behind every retail product.' },
  { name: 'Identity & Access', code: 'IAM', chapter: 'Core & Tech', description: 'Authentication, biometric onboarding and session security.' },
  { name: 'API Gateway', code: 'APIG', chapter: 'Core & Tech', description: 'Edge routing, rate limiting and partner API exposure.' },
  { name: 'Data Fabric', code: 'DFAB', chapter: 'Core & Tech', description: 'Streaming pipelines and the customer 360 data layer.' },
  { name: 'Cloud & Reliability', code: 'CLR', chapter: 'Core & Tech', description: 'Kubernetes platform, observability and release tooling.' },

  { name: 'Egypt Digital', code: 'EGD', chapter: 'International', description: 'Localised mobile and web banking for the Egypt market.' },
  { name: 'KSA Retail', code: 'KSAR', chapter: 'International', description: 'Retail onboarding and servicing for Saudi Arabia.' },
  { name: 'UK Wealth', code: 'UKW', chapter: 'International', description: 'Wealth and investment journeys for the UK entity.' },
  { name: 'India Remittance', code: 'INR', chapter: 'International', description: 'Cross-border remittance corridors into India.' },
  { name: 'Singapore Operations', code: 'SGO', chapter: 'International', description: 'Corporate servicing and operations for the APAC hub.' },

  { name: 'Cards & Rewards', code: 'CRD', chapter: 'Products & Services', description: 'Credit and debit card lifecycle plus the loyalty engine.' },
  { name: 'Account Origination', code: 'AOR', chapter: 'Products & Services', description: 'Digital account opening and KYC journeys.' },
  { name: 'Deposits & Savings', code: 'DEP', chapter: 'Products & Services', description: 'Savings goals, term deposits and interest engines.' },
  { name: 'Lending & Loans', code: 'LND', chapter: 'Products & Services', description: 'Personal loans, auto finance and credit decisioning.' },
  { name: 'Wealth & Investments', code: 'WIN', chapter: 'Products & Services', description: 'Brokerage, funds and portfolio dashboards.' },

  { name: 'Payments Hub', code: 'PYH', chapter: 'Payments & Regulatory', description: 'Central payment orchestration across all rails.' },
  { name: 'Instant Transfers', code: 'IPT', chapter: 'Payments & Regulatory', description: 'Aani, IPI and real-time domestic transfers.' },
  { name: 'AML & Screening', code: 'AML', chapter: 'Payments & Regulatory', description: 'Sanctions screening and transaction monitoring.' },
  { name: 'Regulatory Reporting', code: 'REG', chapter: 'Payments & Regulatory', description: 'Central Bank reporting and audit trails.' },
  { name: 'Fraud & Risk', code: 'FRD', chapter: 'Payments & Regulatory', description: 'Real-time fraud scoring and dispute management.' },
];

let userCounter = 0;
const takenHandles = new Set<string>();

function buildHandle(name: string) {
  const [first, ...rest] = name.split(' ');
  const lastInitial = (rest[rest.length - 1] ?? first).replace(/[^a-z]/gi, '').charAt(0);
  const base = `${first}${lastInitial}`.toLowerCase().replace(/[^a-z]/g, '');

  let handle = base;
  let suffix = 2;
  while (takenHandles.has(handle)) {
    handle = `${base}${suffix++}`;
  }
  takenHandles.add(handle);
  return handle;
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 86400000).toISOString();
}

function createUser(role: Role, overrides: Partial<User> = {}): User {
  const name = overrides.name ?? `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
  const handle = buildHandle(name);
  userCounter += 1;

  return {
    id: `u-${String(userCounter).padStart(3, '0')}`,
    name,
    username: handle,
    email: `${handle}@enbd.com`,
    password: DEFAULT_PASSWORD,
    role,
    staffId: `ENBD-${10000 + userCounter}`,
    createdAt: daysAgo(pickInt(30, 900)),
    ...overrides,
  };
}

function seed(): FakeDatabase {
  userCounter = 0;
  takenHandles.clear();

  const tribe: Tribe = {
    id: 't-001',
    name: TRIBE_NAME,
    description:
      'The tribe behind Emirates NBD retail banking — mobile, web, payments and the platforms that carry them.',
    createdAt: daysAgo(1200),
  };

  const admin = createUser(Role.ADMIN, {
    name: 'Aaliya Rahman',
    username: 'admin',
    email: 'admin@intelligenthub.com',
    password: 'admin123',
    staffId: 'ENBD-00001',
  });

  const dls = Array.from({ length: 4 }, () => createUser(Role.DL));
  const lses = Array.from({ length: 8 }, () => createUser(Role.LSE));
  const tls = Array.from({ length: 20 }, () => createUser(Role.TL));
  const pos = Array.from({ length: 20 }, () => createUser(Role.PO));

  const engineers = Array.from({ length: 100 }, (_, i) =>
    createUser(Role.ENGINEER, {
      // Keep the common chapters well populated, then sprinkle the niche stacks.
      technology: i % 5 === 4 ? pick(ALL_TECHNOLOGIES) : pick(CORE_TECHNOLOGIES),
      resource: pick(RESOURCES),
      location: pick(LOCATIONS),
    }),
  );

  // Two LSEs report into each DL.
  const dlLseMapping: DL_LSE_Mapping[] = lses.map((lse, i) => ({
    id: `map-${i + 1}`,
    dlId: dls[Math.floor(i / 2)].id,
    lseId: lse.id,
  }));

  const squads: Squad[] = SQUAD_SEEDS.map((seedSquad, i) => {
    const lse = lses[Math.floor(i / 2.5)];
    const mapping = dlLseMapping.find((m) => m.lseId === lse.id)!;

    return {
      id: `s-${String(i + 1).padStart(2, '0')}`,
      name: seedSquad.name,
      description: seedSquad.description,
      tribeId: tribe.id,
      dlId: mapping.dlId,
      lseId: lse.id,
      tlId: tls[i].id,
      poId: pos[i].id,
      chapter: seedSquad.chapter,
      location: pick(LOCATIONS),
      jiraLink: `https://jira.enbd.com/projects/${seedSquad.code}`,
      createdAt: daysAgo(pickInt(120, 800)),
    };
  });

  // Five engineers per squad, no one double-booked.
  const squadEngineers: SquadEngineer[] = engineers.map((engineer, i) => ({
    id: `se-${i + 1}`,
    squadId: squads[i % squads.length].id,
    engineerId: engineer.id,
  }));

  return {
    users: [admin, ...dls, ...lses, ...tls, ...pos, ...engineers],
    tribes: [tribe],
    squads,
    squadEngineers,
    dlLseMapping,
  };
}

export const fakeDb: FakeDatabase = seed();

// fakeDb is mutated in place, so anything caching a derived view of it (the Fuse
// indexes, the memoised selectors) watches this counter to know when to rebuild.
let revision = 0;
export const dbRevision = () => revision;
const touch = () => {
  revision += 1;
};

export function resetDatabase() {
  const fresh = seed();
  fakeDb.users = fresh.users;
  fakeDb.tribes = fresh.tribes;
  fakeDb.squads = fresh.squads;
  fakeDb.squadEngineers = fresh.squadEngineers;
  fakeDb.dlLseMapping = fresh.dlLseMapping;
  touch();
  return fakeDb;
}

export function updateUserRole(userId: string, role: Role, technology?: Technology) {
  const user = fakeDb.users.find((u) => u.id === userId);
  if (!user) return null;

  user.role = role;
  if (role === Role.ENGINEER) {
    user.technology = technology ?? user.technology ?? Technology.BE;
  } else {
    delete user.technology;
    // A promoted engineer keeps no squad seat.
    fakeDb.squadEngineers = fakeDb.squadEngineers.filter((se) => se.engineerId !== userId);
  }

  touch();
  return user;
}

export interface ImportRow {
  name?: string;
  email?: string;
  username?: string;
  role?: string;
  technology?: string;
  staffId?: string;
  resource?: string;
  location?: string;
  [key: string]: unknown;
}

export interface ImportSummary {
  added: number;
  updated: number;
  errors: string[];
}

const normalise = (value: unknown) => String(value ?? '').trim();

function matchRole(value: string): Role | null {
  const key = value.toUpperCase().replace(/\s+/g, '_');
  return (Object.values(Role) as string[]).includes(key) ? (key as Role) : null;
}

function matchTechnology(value: string): Technology | undefined {
  if (!value) return undefined;
  const target = value.toLowerCase();
  return ALL_TECHNOLOGIES.find(
    (tech) => tech.toLowerCase() === target || tech.toLowerCase().replace(/\s+/g, '') === target.replace(/\s+/g, ''),
  );
}

export function bulkImportUsers(rows: ImportRow[]): ImportSummary {
  const summary: ImportSummary = { added: 0, updated: 0, errors: [] };

  rows.forEach((row, index) => {
    const line = index + 2; // account for the header row in the sheet
    const name = normalise(row.name);
    const email = normalise(row.email).toLowerCase();
    const role = matchRole(normalise(row.role));

    if (!name || !email) {
      summary.errors.push(`Row ${line}: name and email are required`);
      return;
    }

    if (!role) {
      summary.errors.push(`Row ${line}: "${normalise(row.role)}" is not a valid role`);
      return;
    }

    const technology = matchTechnology(normalise(row.technology));
    if (role === Role.ENGINEER && !technology) {
      summary.errors.push(`Row ${line}: engineers need a valid technology`);
      return;
    }

    const existing = fakeDb.users.find((u) => u.email.toLowerCase() === email);

    if (existing) {
      existing.name = name;
      existing.role = role;
      existing.technology = role === Role.ENGINEER ? technology : undefined;
      if (row.staffId) existing.staffId = normalise(row.staffId);
      if (row.resource) existing.resource = normalise(row.resource) as ResourceType;
      if (row.location) existing.location = normalise(row.location) as LocationType;
      summary.updated += 1;
      return;
    }

    userCounter += 1;
    const username = normalise(row.username).toLowerCase() || email.split('@')[0];

    fakeDb.users.push({
      id: `u-${String(userCounter).padStart(3, '0')}`,
      name,
      username,
      email,
      password: DEFAULT_PASSWORD,
      role,
      technology: role === Role.ENGINEER ? technology : undefined,
      staffId: normalise(row.staffId) || `ENBD-${10000 + userCounter}`,
      resource: (normalise(row.resource) as ResourceType) || 'FTE',
      location: (normalise(row.location) as LocationType) || 'Onsite',
      createdAt: new Date().toISOString(),
    });

    summary.added += 1;
  });

  touch();
  return summary;
}

type NewUser = Omit<User, 'id' | 'createdAt' | 'password' | 'username' | 'email'> & { email?: string };

export function addUser(input: NewUser) {
  userCounter += 1;
  const handle = buildHandle(input.name);

  // The generated fields go after the spread: an explicit `email: undefined`
  // from a form would otherwise wipe out the address we just derived.
  const created: User = {
    ...input,
    id: `u-${String(userCounter).padStart(3, '0')}`,
    username: handle,
    email: input.email || `${handle}@enbd.com`,
    password: DEFAULT_PASSWORD,
    staffId: input.staffId || `ENBD-${10000 + userCounter}`,
    createdAt: new Date().toISOString(),
  };

  fakeDb.users.push(created);
  touch();
  return created;
}

export function addSquad(squad: Omit<Squad, 'id' | 'createdAt' | 'tribeId'>) {
  const created: Squad = {
    ...squad,
    id: `s-${String(fakeDb.squads.length + 1).padStart(2, '0')}`,
    tribeId: fakeDb.tribes[0].id,
    createdAt: new Date().toISOString(),
  };

  fakeDb.squads.push(created);
  touch();
  return created;
}
