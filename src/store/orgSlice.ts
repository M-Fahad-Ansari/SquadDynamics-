import { createSelector, createSlice } from '@reduxjs/toolkit';
import { fakeDb } from '@/data/fakeDb';
import { EnrichedSquad, Role, Squad, User } from '@/types';
import type { RootState } from './index';

/**
 * The org data lives in the fakeDb singleton, not in the Redux tree — it is
 * read-only reference data, and copying 150 records into the store buys nothing.
 * What Redux owns is `revision`: admin mutations bump it, which invalidates the
 * memoised selectors below and re-renders anything reading the directory.
 */
interface OrgState {
  revision: number;
}

const orgSlice = createSlice({
  name: 'org',
  initialState: { revision: 0 } as OrgState,
  reducers: {
    dataChanged: (state) => {
      state.revision += 1;
    },
  },
});

export const { dataChanged } = orgSlice.actions;

const selectRevision = (state: RootState) => state.org.revision;

const userById = (id: string) => fakeDb.users.find((u) => u.id === id) ?? null;

function enrich(squad: Squad): EnrichedSquad {
  const engineerIds = fakeDb.squadEngineers
    .filter((se) => se.squadId === squad.id)
    .map((se) => se.engineerId);

  return {
    ...squad,
    tribe: fakeDb.tribes.find((t) => t.id === squad.tribeId) ?? fakeDb.tribes[0],
    dl: userById(squad.dlId),
    lse: userById(squad.lseId),
    tl: userById(squad.tlId),
    po: userById(squad.poId),
    engineers: fakeDb.users.filter((u) => engineerIds.includes(u.id)),
  };
}

export const selectAllUsers = createSelector([selectRevision], () => [...fakeDb.users]);

export const selectAllSquads = createSelector([selectRevision], () => [...fakeDb.squads]);

export const selectEnrichedSquads = createSelector([selectRevision], () =>
  fakeDb.squads.map(enrich),
);

export const selectEnrichedSquadById = createSelector(
  [selectEnrichedSquads, (_state: RootState, id: string) => id],
  (squads, id) => squads.find((squad) => squad.id === id),
);

export const selectUsersByRole = createSelector(
  [selectAllUsers, (_state: RootState, role: Role) => role],
  (users, role) => users.filter((u) => u.role === role),
);

export const selectAllDLs = (state: RootState) => selectUsersByRole(state, Role.DL);

export const selectSquadsByLSE = createSelector(
  [selectAllSquads, (_state: RootState, lseId: string) => lseId],
  (squads, lseId) => squads.filter((s) => s.lseId === lseId),
);

export const selectEngineersBySquad = createSelector(
  [selectAllUsers, selectRevision, (_state: RootState, squadId: string) => squadId],
  (users, _revision, squadId) => {
    const ids = fakeDb.squadEngineers
      .filter((se) => se.squadId === squadId)
      .map((se) => se.engineerId);

    return users.filter((u) => ids.includes(u.id));
  },
);

export const selectLSEsByDL = createSelector(
  [selectAllUsers, selectRevision, (_state: RootState, dlId: string) => dlId],
  (users, _revision, dlId) => {
    const lseIds = fakeDb.dlLseMapping.filter((m) => m.dlId === dlId).map((m) => m.lseId);
    return users.filter((u) => lseIds.includes(u.id));
  },
);

export const selectDLByLSE = createSelector(
  [selectAllUsers, (_state: RootState, lseId: string) => lseId],
  (users, lseId): User | null => {
    const mapping = fakeDb.dlLseMapping.find((m) => m.lseId === lseId);
    return users.find((u) => u.id === mapping?.dlId) ?? null;
  },
);

export const selectUserById = createSelector(
  [selectAllUsers, (_state: RootState, id: string) => id],
  (users, id) => users.find((u) => u.id === id) ?? null,
);

export default orgSlice.reducer;
