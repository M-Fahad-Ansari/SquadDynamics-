import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, GitPullRequest, GitCommitHorizontal, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { TechnologyTag } from '@/components/ui/technology-tag';
import { useAppSelector } from '@/store/hooks';
import { selectEnrichedSquadById } from '@/store/orgSlice';
import { User } from '@/types';

function hash(value: string) {
  return [...value].reduce((sum, char) => sum + char.charCodeAt(0) * 17, 0);
}

interface Contribution {
  engineer: User;
  commits: number;
  pullRequests: number;
  reviews: number;
}

function contributionsFor(engineers: User[]): Contribution[] {
  return engineers
    .map((engineer) => {
      const seed = hash(engineer.id);
      return {
        engineer,
        commits: 40 + (seed % 120),
        pullRequests: 6 + (seed % 22),
        reviews: 4 + (seed % 30),
      };
    })
    .sort((a, b) => b.commits - a.commits);
}

function distribution<K extends string>(values: (K | undefined)[]) {
  return values.reduce<Record<string, number>>((acc, value) => {
    if (!value) return acc;
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
}

function DistributionBars({ data, total }: { data: Record<string, number>; total: number }) {
  return (
    <div className="space-y-3">
      {Object.entries(data).map(([label, count]) => (
        <div key={label}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span>{label}</span>
            <span className="text-muted-foreground tabular-nums">
              {count} · {Math.round((count / total) * 100)}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(count / total) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function EngineerAnalytics() {
  const { id } = useParams<{ id: string }>();
  const squad = useAppSelector((state) => selectEnrichedSquadById(state, id ?? ''));

  if (!squad) return <Navigate to="/squads" replace />;

  const contributions = contributionsFor(squad.engineers);
  const total = squad.engineers.length;

  const resourceMix = distribution(squad.engineers.map((e) => e.resource));
  const locationMix = distribution(squad.engineers.map((e) => e.location));

  const totals = contributions.reduce(
    (acc, item) => ({
      commits: acc.commits + item.commits,
      pullRequests: acc.pullRequests + item.pullRequests,
      reviews: acc.reviews + item.reviews,
    }),
    { commits: 0, pullRequests: 0, reviews: 0 },
  );

  const busiest = Math.max(...contributions.map((c) => c.commits));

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
        <h1 className="text-2xl font-semibold">Engineer analytics</h1>
        <p className="text-sm text-muted-foreground">Last 90 days · {total} engineers</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card padding="default">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/15 text-primary">
              <GitCommitHorizontal className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Commits</p>
              <p className="text-2xl font-semibold tabular-nums">{totals.commits}</p>
            </div>
          </div>
        </Card>

        <Card padding="default">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-role-tl/15 text-role-tl">
              <GitPullRequest className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pull requests</p>
              <p className="text-2xl font-semibold tabular-nums">{totals.pullRequests}</p>
            </div>
          </div>
        </Card>

        <Card padding="default">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-role-po/15 text-role-po">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Reviews</p>
              <p className="text-2xl font-semibold tabular-nums">{totals.reviews}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Contribution by engineer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {contributions.map(({ engineer, commits, pullRequests, reviews }) => (
              <div key={engineer.id}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <Avatar name={engineer.name} src={engineer.avatar} size="sm" />
                    <span className="truncate text-sm font-medium">{engineer.name}</span>
                    {engineer.technology && (
                      <TechnologyTag technology={engineer.technology} showIcon={false} />
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {commits} commits · {pullRequests} PRs · {reviews} reviews
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(commits / busiest) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Resource mix</CardTitle>
            </CardHeader>
            <CardContent>
              <DistributionBars data={resourceMix} total={total} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Location</CardTitle>
            </CardHeader>
            <CardContent>
              <DistributionBars data={locationMix} total={total} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
