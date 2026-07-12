import { Badge, BadgeProps } from './badge';
import { technologyIconMap, technologyLabelMap } from '@/lib/technology';
import { Technology } from '@/types';

// Only the five headline stacks get their own colour; the rest fall back to muted.
const techVariant: Partial<Record<Technology, NonNullable<BadgeProps['variant']>>> = {
  [Technology.BE]: 'be',
  [Technology.WEB]: 'web',
  [Technology.AUTOMATION]: 'automation',
  [Technology.IOS]: 'ios',
  [Technology.ANDROID]: 'android',
};

interface TechnologyTagProps {
  technology: Technology;
  showIcon?: boolean;
  className?: string;
}

export function TechnologyTag({ technology, showIcon = true, className }: TechnologyTagProps) {
  const Icon = technologyIconMap[technology];

  return (
    <Badge variant={techVariant[technology] ?? 'muted'} className={className}>
      {showIcon && <Icon className="h-3 w-3" />}
      {technologyLabelMap[technology]}
    </Badge>
  );
}
