import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';

type ChartContainerProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  legend?: ReactNode;
  children: ReactNode;
};

export function ChartContainer({ eyebrow, title, description, action, legend, children }: ChartContainerProps) {
  return (
    <Card>
      <CardContent className="space-y-6 p-6">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} action={action} />
        {legend ? <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">{legend}</div> : null}
        <div className="rounded-[1.35rem] border border-border/70 bg-card/80 p-4">{children}</div>
      </CardContent>
    </Card>
  );
}
