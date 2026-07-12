import { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary/15 text-primary',
        outline: 'border-border text-muted-foreground',
        muted: 'border-transparent bg-muted text-muted-foreground',

        dl: 'border-role-dl/30 bg-role-dl/15 text-role-dl',
        lse: 'border-role-lse/30 bg-role-lse/15 text-role-lse',
        tl: 'border-role-tl/30 bg-role-tl/15 text-role-tl',
        po: 'border-role-po/30 bg-role-po/15 text-role-po',
        engineer: 'border-role-engineer/30 bg-role-engineer/15 text-role-engineer',
        admin: 'border-role-admin/30 bg-role-admin/15 text-role-admin',

        be: 'border-tech-be/30 bg-tech-be/15 text-tech-be',
        web: 'border-tech-web/30 bg-tech-web/15 text-tech-web',
        automation: 'border-tech-automation/30 bg-tech-automation/15 text-tech-automation',
        ios: 'border-tech-ios/30 bg-tech-ios/15 text-tech-ios',
        android: 'border-tech-android/30 bg-tech-android/15 text-tech-android',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge = ({ className, variant, ...props }: BadgeProps) => (
  <span className={cn(badgeVariants({ variant }), className)} {...props} />
);

export { badgeVariants };
