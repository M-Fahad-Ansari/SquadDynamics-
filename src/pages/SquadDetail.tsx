import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, BarChart3, ExternalLink, LineChart, MapPin, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { TechnologyTag } from '@/components/ui/technology-tag';
import { LeaderCard } from '@/components/org/LeaderCard';
import { useAppSelector } from '@/store/hooks';
import { selectEnrichedSquadById } from '@/store/orgSlice';
import { Technology } from '@/types';
import { formatDate } from '@/lib/utils';

export default function SquadDetail() {
  const { id } = useParams<{ id: string }>();
  const squad = useAppSelector((state) => selectEnrichedSquadById(state, id ?? ''));

  if (!squad) return <Navigate to="/squads" replace />;

  const techBreakdown = squad.engineers.reduce<Record<string, number>>((acc, engineer) => {
    if (!engineer.technology) return acc;
    acc[engineer.technology] = (acc[engineer.technology] ?? 0) + 1;
    return acc;
  }, {});

  const sortedTech = Object.entries(techBreakdown).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <Link
        to="/squads"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All squads
      </Link>

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold">{squad.name}</h1>
            <Badge variant="muted">{squad.chapter}</Badge>
            <Badge variant="outline">
              <MapPin className="h-3 w-3" />
              {squad.location}
            </Badge>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{squad.description}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {squad.tribe.name} · formed {formatDate(squad.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to={`/squads/${squad.id}/members`}>
            <Button variant="outline" size="sm">
              <Users className="h-4 w-4" />
              Members
            </Button>
          </Link>
          <Link to={`/squads/${squad.id}/metrics`}>
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4" />
              Metrics
            </Button>
          </Link>
          <Link to={`/squads/${squad.id}/engineer-analytics`}>
            <Button variant="outline" size="sm">
              <LineChart className="h-4 w-4" />
              Analytics
            </Button>
          </Link>
          {squad.jiraLink && (
            <a href={squad.jiraLink} target="_blank" rel="noreferrer">
              <Button variant="ghost" size="sm">
                <ExternalLink className="h-4 w-4" />
                Jira
              </Button>
            </a>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Leadership</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <LeaderCard user={squad.dl} type="dl" />
          <LeaderCard user={squad.lse} type="lse" />
          <LeaderCard user={squad.tl} type="tl" />
          <LeaderCard user={squad.po} type="po" />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Engineers ({squad.engineers.length})</CardTitle>
            <Link
              to={`/squads/${squad.id}/members`}
              className="text-sm font-medium text-primary hover:underline"
            >
              Full list
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {squad.engineers.map((engineer) => (
              <div
                key={engineer.id}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={engineer.name} src={engineer.avatar} size="sm" />
                  <div className="leading-tight">
                    <p className="text-sm font-medium">{engineer.name}</p>
                    <p className="text-xs text-muted-foreground">{engineer.staffId}</p>
                  </div>
                </div>
                {engineer.technology && <TechnologyTag technology={engineer.technology} />}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tech breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {sortedTech.map(([tech, count]) => {
              const share = Math.round((count / squad.engineers.length) * 100);

              return (
                <div key={tech}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <TechnologyTag technology={tech as Technology} />
                    <span className="text-muted-foreground tabular-nums">{count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${share}%` }} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
