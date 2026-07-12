import { Link } from 'react-router-dom';
import { ArrowUpRight, Boxes, Code2, LucideIcon, Users, UserCog } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { useCountUp } from '@/hooks/useCountUp';
import { useAppSelector } from '@/store/hooks';
import { selectAuthUser } from '@/store/authSlice';
import { selectEnrichedSquads, selectUsersByRole } from '@/store/orgSlice';
import { fakeDb } from '@/data/fakeDb';
import { Role } from '@/types';
import { roleLabel } from '@/components/ui/role-tag';

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  accent: string;
  delay: number;
}

function StatCard({ label, value, icon: Icon, accent, delay }: StatCardProps) {
  const count = useCountUp({ end: value, duration: 1000 + delay });

  return (
    <Card variant="interactive" padding="default" className="animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{count}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-md ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

const LEADERSHIP_ROLES: Role[] = [Role.DL, Role.LSE, Role.TL, Role.PO];

export default function Dashboard() {
  const user = useAppSelector(selectAuthUser);
  const squads = useAppSelector(selectEnrichedSquads);
  const engineers = useAppSelector((state) => selectUsersByRole(state, Role.ENGINEER));

  const dls = useAppSelector((state) => selectUsersByRole(state, Role.DL));
  const lses = useAppSelector((state) => selectUsersByRole(state, Role.LSE));
  const tls = useAppSelector((state) => selectUsersByRole(state, Role.TL));
  const pos = useAppSelector((state) => selectUsersByRole(state, Role.PO));

  const tribe = fakeDb.tribes[0];

  const leadershipCounts = LEADERSHIP_ROLES.map((role, i) => ({
    role,
    count: [dls, lses, tls, pos][i].length,
  }));

  const technologies = new Set(engineers.map((e) => e.technology).filter(Boolean));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Welcome back, {user?.name.split(' ')[0]}</h1>
        <p className="text-sm text-muted-foreground">{tribe.name}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Squads" value={squads.length} icon={Boxes} accent="bg-primary/15 text-primary" delay={0} />
        <StatCard label="Engineers" value={engineers.length} icon={Users} accent="bg-role-engineer/15 text-role-engineer" delay={120} />
        <StatCard
          label="Leaders"
          value={leadershipCounts.reduce((sum, item) => sum + item.count, 0)}
          icon={UserCog}
          accent="bg-role-dl/15 text-role-dl"
          delay={240}
        />
        <StatCard label="Technologies" value={technologies.size} icon={Code2} accent="bg-tech-be/15 text-tech-be" delay={360} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Squads</CardTitle>
            <Link
              to="/squads"
              className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>

          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="pb-2 font-medium">Squad</th>
                  <th className="pb-2 font-medium">Chapter</th>
                  <th className="pb-2 font-medium">Tech Lead</th>
                  <th className="pb-2 text-right font-medium">Engineers</th>
                </tr>
              </thead>
              <tbody>
                {squads.slice(0, 5).map((squad) => (
                  <tr key={squad.id} className="border-b border-border/50 last:border-0">
                    <td className="py-3">
                      <Link to={`/squads/${squad.id}`} className="font-medium hover:text-primary">
                        {squad.name}
                      </Link>
                    </td>
                    <td className="py-3 text-muted-foreground">{squad.chapter}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={squad.tl?.name ?? '—'} size="sm" />
                        <span className="text-muted-foreground">{squad.tl?.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-right tabular-nums">{squad.engineers.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Leadership</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {leadershipCounts.map(({ role, count }) => (
              <div
                key={role}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2.5"
              >
                <div className="flex items-center gap-2">
                  <Badge variant={role.toLowerCase() as 'dl'}>{role}</Badge>
                  <span className="text-sm text-muted-foreground">{roleLabel[role]}</span>
                </div>
                <span className="text-lg font-semibold tabular-nums">{count}</span>
              </div>
            ))}

            <Link
              to="/people"
              className="flex items-center justify-center gap-1 pt-2 text-sm font-medium text-primary hover:underline"
            >
              Browse the org
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
