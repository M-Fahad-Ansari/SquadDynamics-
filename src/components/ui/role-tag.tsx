import { Badge, BadgeProps } from './badge';
import { Role } from '@/types';

const roleVariant: Record<Role, NonNullable<BadgeProps['variant']>> = {
  [Role.ADMIN]: 'admin',
  [Role.DL]: 'dl',
  [Role.LSE]: 'lse',
  [Role.TL]: 'tl',
  [Role.PO]: 'po',
  [Role.ENGINEER]: 'engineer',
};

export const roleLabel: Record<Role, string> = {
  [Role.ADMIN]: 'Admin',
  [Role.DL]: 'Delivery Lead',
  [Role.LSE]: 'Lead Software Engineer',
  [Role.TL]: 'Tech Lead',
  [Role.PO]: 'Product Owner',
  [Role.ENGINEER]: 'Engineer',
};

interface RoleTagProps {
  role: Role;
  short?: boolean;
  className?: string;
}

export function RoleTag({ role, short = false, className }: RoleTagProps) {
  return (
    <Badge variant={roleVariant[role]} className={className}>
      {short ? role : roleLabel[role]}
    </Badge>
  );
}
