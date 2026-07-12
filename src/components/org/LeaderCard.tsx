import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { RoleTag } from '@/components/ui/role-tag';
import { LeaderType, User } from '@/types';

interface LeaderCardProps {
  user: User | null;
  type: LeaderType;
  linkToSquads?: boolean;
}

export function LeaderCard({ user, type, linkToSquads = true }: LeaderCardProps) {
  if (!user) {
    return (
      <Card padding="sm" className="text-sm text-muted-foreground">
        Unassigned
      </Card>
    );
  }

  const body = (
    <Card variant={linkToSquads ? 'interactive' : 'default'} padding="sm" className="h-full">
      <div className="flex items-center gap-3">
        <Avatar name={user.name} src={user.avatar} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
      </div>
      <RoleTag role={user.role} className="mt-3" />
    </Card>
  );

  return linkToSquads ? <Link to={`/leaders/${type}/${user.id}`}>{body}</Link> : body;
}
