'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';

export function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex min-h-[4.5rem] items-center justify-between gap-3 rounded-[1.2rem] border border-border/70 bg-card/80 px-4 py-3 transition-all duration-200 hover:border-primary/20">
      <div className="min-w-0 flex-1 pr-3">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className={`text-[10px] font-semibold uppercase tracking-[0.24em] ${checked ? 'text-muted-foreground' : 'text-[#EA5455]'}`}>OFF</span>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-7 w-14 items-center rounded-full border border-border/70 p-1 shadow-inner transition-all duration-300 ${checked ? 'bg-[linear-gradient(90deg,rgba(0,174,239,0.28),rgba(40,199,111,0.28))] shadow-[0_0_20px_rgba(0,174,239,0.14)]' : 'bg-[linear-gradient(90deg,rgba(234,84,85,0.18),rgba(255,159,67,0.16))] shadow-[0_0_15px_rgba(234,84,85,0.12)]'}`}
        >
          <motion.span initial={false} animate={{ x: checked ? 28 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }} className="pointer-events-none flex h-5 w-5 items-center justify-center rounded-full bg-background shadow-sm">
            <span className={`h-2.5 w-2.5 rounded-full ${checked ? 'bg-[#28C76F]' : 'bg-[#EA5455]'}`} />
          </motion.span>
        </button>
        <span className={`text-[10px] font-semibold uppercase tracking-[0.24em] ${checked ? 'text-[#28C76F]' : 'text-muted-foreground'}`}>ON</span>
      </div>
    </div>
  );
}

export function SegmentedControl({ value, options, onChange }: { value: string; options: Array<{ label: string; value: string }>; onChange: (value: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button key={option.value} type="button" onClick={() => onChange(option.value)} className={`rounded-full border px-3 py-2 text-sm transition ${value === option.value ? 'border-primary bg-primary/10 text-primary' : 'border-border/70 bg-transparent text-muted-foreground hover:text-foreground'}`}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function SettingsSectionCard({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
  return (
    <Card className="premium-card">
      <CardContent className="space-y-5 p-6">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} />
        {children}
      </CardContent>
    </Card>
  );
}
