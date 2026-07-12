import Fuse from 'fuse.js';
import { dbRevision, fakeDb } from '@/data/fakeDb';
import { Role, SearchResult, Squad, Technology, User } from '@/types';

const MAX_RESULTS = 10;

let indexedAt = -1;
let userFuse: Fuse<User>;
let squadFuse: Fuse<Squad>;

// Rebuilt whenever someone is added, imported or re-roled — otherwise the index
// would still be describing the org as it looked at page load.
function indexes() {
  if (indexedAt !== dbRevision()) {
    userFuse = new Fuse(fakeDb.users, {
      keys: ['name', 'email', 'role', 'technology', 'staffId'],
      threshold: 0.3,
    });

    squadFuse = new Fuse(fakeDb.squads, {
      keys: ['name', 'description', 'chapter'],
      threshold: 0.3,
    });

    indexedAt = dbRevision();
  }

  return { userFuse, squadFuse };
}

const ROLE_KEYWORDS: Record<string, Role> = {
  dl: Role.DL,
  dls: Role.DL,
  'delivery lead': Role.DL,
  lse: Role.LSE,
  lses: Role.LSE,
  tl: Role.TL,
  tls: Role.TL,
  'tech lead': Role.TL,
  po: Role.PO,
  pos: Role.PO,
  'product owner': Role.PO,
  engineer: Role.ENGINEER,
  engineers: Role.ENGINEER,
  admin: Role.ADMIN,
};

const TECH_KEYWORDS = Object.values(Technology).reduce<Record<string, Technology>>((acc, tech) => {
  acc[tech.toLowerCase()] = tech;
  return acc;
}, {});

/** Walks a user up to their squad, then to the leaders above that squad. */
function hierarchyFor(user: User): SearchResult['hierarchy'] {
  let squad: Squad | undefined;

  if (user.role === Role.ENGINEER) {
    const seat = fakeDb.squadEngineers.find((se) => se.engineerId === user.id);
    squad = fakeDb.squads.find((s) => s.id === seat?.squadId);
  } else {
    squad = fakeDb.squads.find(
      (s) => s.tlId === user.id || s.poId === user.id || s.lseId === user.id || s.dlId === user.id,
    );
  }

  if (!squad) return undefined;

  const byId = (id: string) => fakeDb.users.find((u) => u.id === id);

  return {
    squad,
    dl: byId(squad.dlId),
    lse: byId(squad.lseId),
    tl: byId(squad.tlId),
  };
}

const asUserResult = (user: User): SearchResult => ({
  type: 'user',
  item: user,
  hierarchy: hierarchyFor(user),
});

export function globalSearch(query: string): SearchResult[] {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const key = trimmed.toLowerCase();

  // "engineers", "backend", "dl" and friends should list the whole group
  // rather than fuzzy-matching a single name.
  const role = ROLE_KEYWORDS[key];
  if (role) {
    return fakeDb.users
      .filter((u) => u.role === role)
      .slice(0, MAX_RESULTS)
      .map((user) => ({ type: 'role', item: user, hierarchy: hierarchyFor(user) }));
  }

  const technology = TECH_KEYWORDS[key];
  if (technology) {
    return fakeDb.users
      .filter((u) => u.technology === technology)
      .slice(0, MAX_RESULTS)
      .map((user) => ({ type: 'technology', item: user, hierarchy: hierarchyFor(user) }));
  }

  const { userFuse: users_, squadFuse: squads_ } = indexes();

  const users = users_.search(trimmed, { limit: MAX_RESULTS }).map((hit) => asUserResult(hit.item));
  const squads: SearchResult[] = squads_
    .search(trimmed, { limit: MAX_RESULTS })
    .map((hit) => ({ type: 'squad', item: hit.item }));

  return [...users, ...squads].slice(0, MAX_RESULTS);
}
