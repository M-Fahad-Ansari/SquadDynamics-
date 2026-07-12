import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Search as SearchIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { RoleTag } from '@/components/ui/role-tag';
import { TechnologyTag } from '@/components/ui/technology-tag';
import { globalSearch } from '@/lib/globalSearch';
import { SearchResult, Squad, User } from '@/types';

function HierarchyChain({ hierarchy }: { hierarchy: NonNullable<SearchResult['hierarchy']> }) {
  const links = [
    hierarchy.dl && { label: hierarchy.dl.name, to: `/leaders/dl/${hierarchy.dl.id}` },
    hierarchy.lse && { label: hierarchy.lse.name, to: `/leaders/lse/${hierarchy.lse.id}` },
    hierarchy.tl && { label: hierarchy.tl.name, to: `/leaders/tl/${hierarchy.tl.id}` },
    hierarchy.squad && { label: hierarchy.squad.name, to: `/squads/${hierarchy.squad.id}` },
  ].filter(Boolean) as Array<{ label: string; to: string }>;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-border pt-3 text-xs text-muted-foreground">
      {links.map((link, i) => (
        <span key={link.to} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="h-3 w-3" />}
          <Link to={link.to} className="hover:text-primary hover:underline">
            {link.label}
          </Link>
        </span>
      ))}
    </div>
  );
}

function SquadResult({ squad }: { squad: Squad }) {
  return (
    <Link to={`/squads/${squad.id}`}>
      <Card variant="interactive" padding="sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-medium">{squad.name}</p>
            <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{squad.description}</p>
          </div>
          <Badge variant="muted">{squad.chapter}</Badge>
        </div>
      </Card>
    </Link>
  );
}

function UserResult({ result }: { result: SearchResult }) {
  const user = result.item as User;

  return (
    <Card padding="sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={user.name} src={user.avatar} />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-medium">{user.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            {user.staffId && <p className="text-xs text-muted-foreground">{user.staffId}</p>}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          {user.technology && <TechnologyTag technology={user.technology} />}
          <RoleTag role={user.role} short />
        </div>
      </div>

      {result.hierarchy && <HierarchyChain hierarchy={result.hierarchy} />}
    </Card>
  );
}

export default function Search() {
  const [params] = useSearchParams();
  const query = params.get('q') ?? '';

  const results = useMemo(() => globalSearch(query), [query]);

  const grouped = useMemo(
    () => ({
      people: results.filter((r) => r.type === 'user' || r.type === 'role' || r.type === 'technology'),
      squads: results.filter((r) => r.type === 'squad'),
    }),
    [results],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Search</h1>
        <p className="text-sm text-muted-foreground">
          {results.length} result{results.length === 1 ? '' : 's'} for “{query}”
        </p>
      </div>

      {results.length === 0 ? (
        <Card padding="default" className="flex flex-col items-center gap-2 py-12 text-center">
          <SearchIcon className="h-8 w-8 text-muted-foreground" />
          <p className="font-medium">Nothing found</p>
          <p className="text-sm text-muted-foreground">
            Try a name, a squad, a role like “LSE”, or a technology like “Backend”.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {grouped.people.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                People ({grouped.people.length})
              </h2>
              {grouped.people.map((result, i) => (
                <UserResult key={`${result.item.id}-${i}`} result={result} />
              ))}
            </section>
          )}

          {grouped.squads.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                Squads ({grouped.squads.length})
              </h2>
              {grouped.squads.map((result) => (
                <SquadResult key={result.item.id} squad={result.item as Squad} />
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
