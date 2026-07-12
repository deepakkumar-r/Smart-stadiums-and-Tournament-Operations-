'use client';

import { useState, useTransition } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

type InsightComposerProps = {
  context: string;
};

export function InsightComposer({ context }: InsightComposerProps) {
  const [query, setQuery] = useState('Recommend the next operational action for the north and east gates.');
  const [insight, setInsight] = useState('Ask for an AI recommendation to see a response here.');
  const [isPending, startTransition] = useTransition();

  const submit = () => {
    startTransition(async () => {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context, query }),
      });

      const payload = await response.json();
      setInsight(payload.insight ?? 'No recommendation returned.');
    });
  };

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <Textarea
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="min-h-[150px] border-border/70 bg-card/80 text-foreground placeholder:text-muted-foreground"
        placeholder="Describe the operational question you want Gemini to answer."
      />
      <Button onClick={submit} className="w-full rounded-2xl bg-cyan-400 text-slate-950 hover:bg-cyan-300" disabled={isPending}>
        {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
        Generate recommendation
      </Button>
      <Card className="border-border/70 bg-card/80 shadow-none">
        <CardContent className="pt-6 text-sm leading-6 text-foreground/80">
          {insight}
        </CardContent>
      </Card>
    </motion.div>
  );
}
