import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bug, GitCommitHorizontal, Rocket, Timer, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCountUp } from '@/hooks/useCountUp';
import { useAppSelector } from '@/store/hooks';
import { selectEnrichedSquadById } from '@/store/orgSlice';

/** Mock numbers, but stable per squad — the same squad always shows the same figures. */
function squadSeed(id: string) {
  return [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

const SPRINTS = ['Sprint 44', 'Sprint 45', 'Sprint 46', 'Sprint 47', 'Sprint 48', 'Sprint 49'];

export default function SquadMetrics() {
  const { id } = useParams<{ id: string }>();
  const squad = useAppSelector((state) => selectEnrichedSquadById(state, id ?? ''));

  const seed = squadSeed(id ?? '');
  const velocity = 30 + (seed % 25);
  const sprintCompletion = 78 + (seed % 18);
  const codeQuality = 72 + (seed % 24);
  const deployments = 8 + (seed % 14);
  const cycleTime = (1.8 + (seed % 30) / 10).toFixed(1);
  const openBugs = 3 + (seed % 11);

  const animatedVelocity = useCountUp({ end: velocity, duration: 900 });
  const animatedCompletion = useCountUp({ end: sprintCompletion, duration: 1100 });
  const animatedQuality = useCountUp({ end: codeQuality, duration: 1300 });
  const animatedDeployments = useCountUp({ end: deployments, duration: 1000 });

  if (!squad) return <Navigate to="/squads" replace />;

  const velocityTrend = SPRINTS.map((sprint, i) => ({
    sprint,
    points: Math.max(18, velocity - 10 + ((seed + i * 7) % 20)),
  }));

  const peak = Math.max(...velocityTrend.map((point) => point.points));

  const cards = [
    { label: 'Avg velocity', value: `${animatedVelocity} pts`, icon: TrendingUp, accent: 'text-primary bg-primary/15' },
    { label: 'Sprint completion', value: `${animatedCompletion}%`, icon: GitCommitHorizontal, accent: 'text-role-tl bg-role-tl/15' },
    { label: 'Code quality', value: `${animatedQuality}%`, icon: Bug, accent: 'text-role-po bg-role-po/15' },
    { label: 'Deployments / month', value: `${animatedDeployments}`, icon: Rocket, accent: 'text-role-dl bg-role-dl/15' },
  ];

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
        <h1 className="text-2xl font-semibold">Delivery metrics</h1>
        <p className="text-sm text-muted-foreground">Last six sprints · {squad.name}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, accent }) => (
          <Card key={label} padding="default" className="animate-fade-in">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-md ${accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Velocity trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-52 items-end gap-3">
              {velocityTrend.map(({ sprint, points }) => (
                <div key={sprint} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs tabular-nums text-muted-foreground">{points}</span>
                  <div
                    className="w-full rounded-t-md bg-primary/80 transition-all hover:bg-primary"
                    style={{ height: `${(points / peak) * 100}%` }}
                  />
                  <span className="text-xs text-muted-foreground">{sprint.replace('Sprint ', 'S')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Flow</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Timer className="h-4 w-4" />
                Cycle time
              </div>
              <span className="font-semibold tabular-nums">{cycleTime} days</span>
            </div>

            <div className="flex items-center justify-between rounded-md border border-border px-3 py-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Bug className="h-4 w-4" />
                Open defects
              </div>
              <span className="font-semibold tabular-nums">{openBugs}</span>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Sprint completion</span>
                <span className="tabular-nums">{sprintCompletion}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-role-tl" style={{ width: `${sprintCompletion}%` }} />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Code quality</span>
                <span className="tabular-nums">{codeQuality}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-role-po" style={{ width: `${codeQuality}%` }} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
