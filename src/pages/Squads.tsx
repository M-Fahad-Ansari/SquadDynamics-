import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search as SearchIcon, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { useAppSelector } from '@/store/hooks';
import { selectEnrichedSquads } from '@/store/orgSlice';
import { cn } from '@/lib/utils';

const LOCATION_FILTERS = ['All', 'Onsite', 'Offshore'] as const;
type LocationFilter = (typeof LOCATION_FILTERS)[number];

export default function Squads() {
  const squads = useAppSelector(selectEnrichedSquads);

  const [query, setQuery] = useState('');
  const [location, setLocation] = useState<LocationFilter>('All');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return squads.filter((squad) => {
      const matchesLocation = location === 'All' || squad.location === location;
      const matchesQuery =
        !needle ||
        squad.name.toLowerCase().includes(needle) ||
        squad.chapter.toLowerCase().includes(needle) ||
        squad.description.toLowerCase().includes(needle);

      return matchesLocation && matchesQuery;
    });
  }, [squads, query, location]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Squads</h1>
        <p className="text-sm text-muted-foreground">
          {visible.length} of {squads.length} squads
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search squads or chapters…"
            className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex gap-1 rounded-md bg-muted p-1">
          {LOCATION_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setLocation(filter)}
              className={cn(
                'rounded-sm px-3 py-1.5 text-sm font-medium transition-colors',
                location === filter
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <Card padding="default" className="text-center text-sm text-muted-foreground">
          No squads match that filter.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((squad) => (
            <Link key={squad.id} to={`/squads/${squad.id}`}>
              <Card variant="interactive" padding="default" className="h-full">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold leading-tight">{squad.name}</h2>
                  <Badge variant="outline">
                    <MapPin className="h-3 w-3" />
                    {squad.location}
                  </Badge>
                </div>

                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{squad.description}</p>

                <Badge variant="muted" className="mt-3">
                  {squad.chapter}
                </Badge>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <div className="flex items-center gap-2">
                    <Avatar name={squad.tl?.name ?? '—'} size="sm" />
                    <div className="leading-tight">
                      <p className="text-xs font-medium">{squad.tl?.name}</p>
                      <p className="text-xs text-muted-foreground">Tech Lead</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span className="tabular-nums">{squad.engineers.length}</span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
