'use client';

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { motion } from 'framer-motion';
import { LoadingSkeleton } from '@/components/ui/loading-skeleton';

type TrendPoint = {
  time: string;
  crowdIndex: number;
  throughput: number;
};

type CrowdTrendChartProps = {
  data: TrendPoint[];
};

export function CrowdTrendChart({ data }: CrowdTrendChartProps) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} className="h-[320px] w-full">
      {data.length === 0 ? (
        <div className="grid h-full place-items-center">
          <LoadingSkeleton className="h-full w-full rounded-[1.35rem]" />
        </div>
      ) : (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 8, bottom: 4, left: 0 }}>
          <XAxis dataKey="time" stroke="#8ea2bf" tickLine={false} axisLine={false} />
          <YAxis stroke="#8ea2bf" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: 'rgba(8, 20, 38, 0.96)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '16px',
              color: '#fff',
            }}
          />
          <Line type="monotone" dataKey="crowdIndex" stroke="#00AEEF" strokeWidth={3} dot={false} />
          <Line type="monotone" dataKey="throughput" stroke="#28C76F" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
      )}
    </motion.div>
  );
}
