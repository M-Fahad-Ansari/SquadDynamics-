import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { RoleTag } from '@/components/ui/role-tag';
import { TechnologyTag } from '@/components/ui/technology-tag';
import { useAppSelector } from '@/store/hooks';
import { selectEnrichedSquadById } from '@/store/orgSlice';
import { User } from '@/types';

function MemberRow({ user }: { user: User }) {
  return (
    <div className="flex flex-col gap-3 rounded-md border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <Avatar name={user.name} src={user.avatar} />
        <div className="leading-tight">
          <p className="font-medium">{user.name}</p>
          <a
            href={`mailto:${user.email}`}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
          >
            <Mail className="h-3 w-3" />
            {user.email}
          </a>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {user.technology && <TechnologyTag technology={user.technology} />}
        {user.resource && <Badge variant="outline">{user.resource}</Badge>}
        {user.location && <Badge variant="muted">{user.location}</Badge>}
      </div>
    </div>
  );
}

export default function SquadMembers() {
  const { id } = useParams<{ id: string }>();
  const squad = useAppSelector((state) => selectEnrichedSquadById(state, id ?? ''));

  if (!squad) return <Navigate to="/squads" replace />;

  const leaders = [squad.dl, squad.lse, squad.tl, squad.po].filter(Boolean) as User[];

  return (
    <div className="space-y-6">
      <Link
        to={`/squads/${squad.id}`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {squad.name}
      </Link>

      <div>
        <h1 className="text-2xl font-semibold">Members</h1>
        <p className="text-sm text-muted-foreground">
          {leaders.length + squad.engineers.length} people across leadership and engineering
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Leadership</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {leaders.map((leader) => (
            <div
              key={leader.id}
              className="flex items-center justify-between rounded-md border border-border p-4"
            >
              <div className="flex items-center gap-3">
                <Avatar name={leader.name} src={leader.avatar} />
                <div className="leading-tight">
                  <p className="font-medium">{leader.name}</p>
                  <p className="text-xs text-muted-foreground">{leader.email}</p>
                </div>
              </div>
              <RoleTag role={leader.role} short />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Engineers ({squad.engineers.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {squad.engineers.map((engineer) => (
            <MemberRow key={engineer.id} user={engineer} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
