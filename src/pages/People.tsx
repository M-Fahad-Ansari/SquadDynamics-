import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Search as SearchIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { RoleTag } from '@/components/ui/role-tag';
import { TechnologyTag } from '@/components/ui/technology-tag';
import { LeaderCard } from '@/components/org/LeaderCard';
import { useAppSelector } from '@/store/hooks';
import { selectAllSquads, selectAllUsers } from '@/store/orgSlice';
import { fakeDb } from '@/data/fakeDb';
import { LeaderType, Role, User } from '@/types';
import { cn } from '@/lib/utils';

const ROLE_TABS: Array<{ label: string; value: Role | 'ALL' }> = [
  { label: 'Everyone', value: 'ALL' },
  { label: 'DL', value: Role.DL },
  { label: 'LSE', value: Role.LSE },
  { label: 'TL', value: Role.TL },
  { label: 'PO', value: Role.PO },
  { label: 'Engineers', value: Role.ENGINEER },
];

const leaderTypeFor = (role: Role): LeaderType | null => {
  switch (role) {
    case Role.DL:
      return 'dl';
    case Role.LSE:
      return 'lse';
    case Role.TL:
      return 'tl';
    case Role.PO:
      return 'po';
    default:
      return null;
  }
};

function PersonRow({ user }: { user: User }) {
  const leaderType = leaderTypeFor(user.role);

  const body = (
    <div className="flex items-center justify-between rounded-md border border-border p-3 transition-colors hover:border-primary/50">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={user.name} src={user.avatar} size="sm" />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {user.technology && <TechnologyTag technology={user.technology} showIcon={false} />}
        {user.location && <Badge variant="outline">{user.location}</Badge>}
        <RoleTag role={user.role} short />
      </div>
    </div>
  );

  return leaderType ? <Link to={`/leaders/${leaderType}/${user.id}`}>{body}</Link> : body;
}

export default function People() {
  const users = useAppSelector(selectAllUsers);
  const squads = useAppSelector(selectAllSquads);

  const dls = useMemo(() => users.filter((u) => u.role === Role.DL), [users]);
  const [expanded, setExpanded] = useState<string[]>(() => dls.slice(0, 1).map((dl) => dl.id));
  const [tab, setTab] = useState<Role | 'ALL'>('ALL');
  const [query, setQuery] = useState('');

  const lsesByDL = (dlId: string) => {
    const lseIds = fakeDb.dlLseMapping.filter((m) => m.dlId === dlId).map((m) => m.lseId);
    return users.filter((u) => lseIds.includes(u.id));
  };

  const squadCountForLSE = (lseId: string) => squads.filter((s) => s.lseId === lseId).length;

  const toggle = (dlId: string) =>
    setExpanded((current) =>
      current.includes(dlId) ? current.filter((id) => id !== dlId) : [...current, dlId],
    );

  const directory = useMemo(() => {
    const pool = users.filter((user) =>
      tab === 'ALL' ? user.role !== Role.ADMIN : user.role === tab,
    );

    const needle = query.trim().toLowerCase();
    if (!needle) return pool;

    return pool.filter(
      (user) =>
        user.name.toLowerCase().includes(needle) ||
        user.email.toLowerCase().includes(needle) ||
        user.technology?.toLowerCase().includes(needle) ||
        user.staffId?.toLowerCase().includes(needle),
    );
  }, [users, tab, query]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">People</h1>
        <p className="text-sm text-muted-foreground">
          Leadership structure and the full engineering directory
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Org leadership</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {dls.map((dl) => {
            const isOpen = expanded.includes(dl.id);
            const lses = lsesByDL(dl.id);
            const Chevron = isOpen ? ChevronDown : ChevronRight;

            return (
              <div key={dl.id} className="rounded-md border border-border">
                <button
                  type="button"
                  onClick={() => toggle(dl.id)}
                  className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-secondary/50"
                >
                  <div className="flex items-center gap-3">
                    <Chevron className="h-4 w-4 text-muted-foreground" />
                    <Avatar name={dl.name} src={dl.avatar} />
                    <div className="leading-tight">
                      <p className="font-medium">{dl.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {lses.length} LSEs ·{' '}
                        {lses.reduce((sum, lse) => sum + squadCountForLSE(lse.id), 0)} squads
                      </p>
                    </div>
                  </div>
                  <RoleTag role={dl.role} />
                </button>

                {isOpen && (
                  <div className="grid gap-3 border-t border-border p-4 sm:grid-cols-2">
                    {lses.map((lse) => (
                      <LeaderCard key={lse.id} user={lse} type="lse" />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Directory ({directory.length})</CardTitle>

            <div className="relative w-full sm:max-w-xs">
              <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, email, tech…"
                className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1 rounded-md bg-muted p-1">
            {ROLE_TABS.map(({ label, value }) => (
              <button
                key={value}
                type="button"
                onClick={() => setTab(value)}
                className={cn(
                  'rounded-sm px-3 py-1.5 text-sm font-medium transition-colors',
                  tab === value
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="max-h-[32rem] space-y-2 overflow-y-auto scrollbar-thin">
          {directory.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No one matches that search.</p>
          ) : (
            directory.map((user) => <PersonRow key={user.id} user={user} />)
          )}
        </CardContent>
      </Card>
    </div>
  );
}
