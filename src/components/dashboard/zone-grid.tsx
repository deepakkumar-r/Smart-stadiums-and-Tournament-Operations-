"use client";

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type Zone = {
  name: string;
  occupancy: number;
  state: 'safe' | 'caution' | 'critical';
  note: string;
};

type ZoneGridProps = {
  zones: Zone[];
};

const stateStyles: Record<Zone['state'], string> = {
  safe: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/20',
  caution: 'bg-amber-400/15 text-amber-300 border-amber-400/20',
  critical: 'bg-rose-400/15 text-rose-300 border-rose-400/20',
};

export function ZoneGrid({ zones }: ZoneGridProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {zones.map((zone) => (
        <motion.div
          key={zone.name}
          className="rounded-3xl border border-border/70 bg-card/80 p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">{zone.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{zone.note}</p>
            </div>
            <span className={cn('rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide', stateStyles[zone.state])}>
              {zone.state}
            </span>
          </div>
          <div className="mt-4 h-2 rounded-full bg-muted/40">
            <div
              className={cn('h-full rounded-full', zone.state === 'safe' && 'bg-emerald-300', zone.state === 'caution' && 'bg-amber-300', zone.state === 'critical' && 'bg-rose-300')}
              style={{ width: `${zone.occupancy}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-foreground/80">{zone.occupancy}% occupancy</p>
        </motion.div>
      ))}
    </div>
  );
}
