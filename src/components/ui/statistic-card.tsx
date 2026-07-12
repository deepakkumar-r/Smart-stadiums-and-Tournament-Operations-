'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, BusFront, Gauge, Radar, ShieldAlert, UserRound, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

type StatisticCardProps = {
  label: string;
  value: number;
  suffix?: string;
  status: string;
  delta: string;
  icon: 'users' | 'density' | 'volunteers' | 'medical' | 'security' | 'transport';
  variant?: 'primary' | 'success' | 'warning' | 'danger';
};

function useAnimatedNumber(target: number) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 700;

    const frame = (time: number) => {
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));

      if (progress < 1) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);

    return () => cancelAnimationFrame(raf);
  }, [target]);

  return value;
}

const variantStyles: Record<NonNullable<StatisticCardProps['variant']>, string> = {
  primary: 'border-[#00AEEF]/22 bg-[#00AEEF]/10 text-[#7ad9ff]',
  success: 'border-[#28C76F]/22 bg-[#28C76F]/10 text-[#9bf1c0]',
  warning: 'border-[#FF9F43]/22 bg-[#FF9F43]/10 text-[#ffd3a2]',
  danger: 'border-[#EA5455]/22 bg-[#EA5455]/10 text-[#ffb1b3]',
};

const iconMap = {
  users: Users,
  density: AlertTriangle,
  volunteers: UserRound,
  medical: ShieldAlert,
  security: Radar,
  transport: BusFront,
} as const;

export function StatisticCard({ label, value, suffix = '', status, delta, icon: iconKey, variant = 'primary' }: StatisticCardProps) {
  const animatedValue = useAnimatedNumber(value);
  const StatIcon = iconMap[iconKey];

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.18 }}>
      <Card className="h-full border-border/70 bg-card/95">
        <CardContent className="flex h-full items-start justify-between gap-4 p-5">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">{label}</p>
            <Badge variant={variant === 'danger' ? 'danger' : variant === 'warning' ? 'warning' : variant === 'success' ? 'success' : 'primary'}>{status}</Badge>
            <div className="flex items-end gap-2">
              <span className="font-stat text-3xl font-semibold text-foreground lg:text-[2.35rem]">
                {animatedValue}
                {suffix}
              </span>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">{delta}</p>
          </div>
          <div className={variantStyles[variant]}>
            <StatIcon className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
