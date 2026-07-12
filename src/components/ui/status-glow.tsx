import { cn } from '@/lib/utils';

type StatusGlowProps = {
  status?: 'live' | 'warning' | 'critical' | 'idle';
  className?: string;
  label?: string;
};

const statusStyles = {
  live: 'bg-accent shadow-[0_0_12px_rgba(40,199,111,0.65)]',
  warning: 'bg-warning shadow-[0_0_12px_rgba(255,159,67,0.65)]',
  critical: 'bg-danger shadow-[0_0_12px_rgba(234,84,85,0.65)]',
  idle: 'bg-muted-foreground/50',
};

export function StatusGlow({ status = 'live', className, label }: StatusGlowProps) {
  return (
    <span className="inline-flex items-center gap-2" role="status" aria-label={label ?? status}>
      <span className={cn('h-2.5 w-2.5 rounded-full animate-glow-pulse', statusStyles[status], className)} />
      {label ? <span className="text-xs text-muted">{label}</span> : null}
    </span>
  );
}
