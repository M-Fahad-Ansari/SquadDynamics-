import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, MapPin, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { RoleTag } from '@/components/ui/role-tag';
import { useAppSelector } from '@/store/hooks';
import { selectEnrichedSquads, selectUserById } from '@/store/orgSlice';
import { EnrichedSquad, LeaderType } from '@/types';

const VALID_TYPES: LeaderType[] = ['dl', 'lse', 'tl', 'po'];

const matchesLeader = (squad: EnrichedSquad, type: LeaderType, id: string) => {
  switch (type) {
    case 'dl':
      return squad.dlId === id;
    case 'lse':
      return squad.lseId === id;
    case 'tl':
      return squad.tlId === id;
    case 'po':
      return squad.poId === id;
  }
};

export default function LeaderSquads() {
  const { type, id } = useParams<{ type: string; id: string }>();
  const squads = useAppSelector(selectEnrichedSquads);
  const leader = useAppSelector((state) => selectUserById(state, id ?? ''));

  const leaderType = VALID_TYPES.find((t) => t === type);

  if (!leaderType || !leader) return <Navigate to="/people" replace />;

  const owned = squads.filter((squad) => matchesLeader(squad, leaderType, leader.id));
  const engineerCount = owned.reduce((sum, squad) => sum + squad.engineers.length, 0);

  return (
    <div className="space-y-6">
      <Link
        to="/people"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        People
      </Link>

      <Card padding="default">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={leader.name} src={leader.avatar} size="lg" />
            <div>
              <h1 className="text-xl font-semibold">{leader.name}</h1>
              <a
                href={`mailto:${leader.email}`}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
              >
                <Mail className="h-3.5 w-3.5" />
                {leader.email}
              </a>
              <RoleTag role={leader.role} className="mt-2" />
            </div>
          </div>

          <div className="flex gap-6 sm:gap-8">
            <div>
              <p className="text-2xl font-semibold tabular-nums">{owned.length}</p>
              <p className="text-xs text-muted-foreground">Squads</p>
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums">{engineerCount}</p>
              <p className="text-xs text-muted-foreground">Engineers</p>
            </div>
          </div>
        </div>
      </Card>

      {owned.length === 0 ? (
        <Card padding="default" className="text-center text-sm text-muted-foreground">
          {leader.name} does not own any squads yet.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {owned.map((squad) => (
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

                <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm">
                  <Badge variant="muted">{squad.chapter}</Badge>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span className="tabular-nums">{squad.engineers.length}</span>
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
