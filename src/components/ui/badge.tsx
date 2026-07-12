import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors', {
  variants: {
    variant: {
      default: 'border-border bg-muted/70 text-foreground',
      primary: 'border-[#00AEEF]/30 bg-[#00AEEF]/12 text-[#0b6fa4]',
      success: 'border-[#28C76F]/30 bg-[#28C76F]/12 text-[#1d743d]',
      warning: 'border-[#FF9F43]/30 bg-[#FF9F43]/12 text-[#945017]',
      danger: 'border-[#EA5455]/30 bg-[#EA5455]/12 text-[#c3383e]',
      outline: 'border-border/80 bg-transparent text-foreground/80',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge };
