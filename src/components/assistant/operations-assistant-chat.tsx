'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquareText, Sparkles, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { usePreferences } from '@/components/theme/theme-provider';
import type { DashboardSnapshot } from '@/lib/dashboard-types';
import type { StadiumInsight } from '@/lib/gemini-types';

type AssistantSource = 'gemini' | 'fallback';

type AssistantInsight = StadiumInsight & {
  source?: AssistantSource;
};

type ChatRole = 'user' | 'assistant';

type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  insight?: AssistantInsight;
  timestamp: Date;
};

type OperationsAssistantChatProps = {
  dashboard: DashboardSnapshot;
};

const priorityTone: Record<StadiumInsight['priority'], 'primary' | 'success' | 'warning' | 'danger'> = {
  Critical: 'danger',
  High: 'warning',
  Elevated: 'primary',
  Standard: 'success',
};

const suggestedPrompts = [
  'Why is Gate C becoming crowded?',
  'Predict crowd movement during the next fifteen minutes.',
  'Recommend the best volunteer deployment strategy.',
  'Which stadium gate is currently the safest for incoming spectators?',
  'Generate an emergency response plan.',
  'Summarize the current stadium operational status.',
  'Identify the highest operational risk at this moment.',
] as const;

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatTimestamp(date: Date) {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

function formatAssistantContent(insight: StadiumInsight) {
  return [
    `Operational Summary: ${insight.stadiumSummary}`,
    `Prediction: ${insight.prediction}`,
    `Reasoning: ${insight.reasoning}`,
    `Recommended Actions: ${insight.recommendedActions.join(' | ')}`,
    `Priority Level: ${insight.priority}`,
    `Confidence Score: ${insight.confidenceScore}%`,
  ].join('\n');
}

function getSourceBadge(source?: AssistantSource) {
  return source === 'fallback'
    ? { label: 'Demo Mode • Simulated AI Recommendation', variant: 'warning' as const }
    : { label: 'Live Gemini AI', variant: 'success' as const };
}

function getWelcomeMessage(dashboard: DashboardSnapshot): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    content: `Stadium command assistant online. I analyze the live dashboard before every response. Current context: ${dashboard.aiContext}`,
    timestamp: new Date(),
  };
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="max-w-[80%] rounded-3xl border border-border/70 bg-card/90 px-4 py-4 text-foreground shadow-[0_18px_50px_rgba(2,8,23,0.16)]">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-[#00AEEF]" />
          <span className="typing-cursor">StadiumPilot AI is analyzing the current operation</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <span className="h-2 w-2 animate-bounce rounded-full bg-[#00AEEF]/70 [animation-delay:0ms]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-[#00AEEF]/70 [animation-delay:150ms]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-[#00AEEF]/70 [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}

function MessageTimestamp({ date, align }: { date: Date; align: 'left' | 'right' }) {
  return (
    <p className={`mb-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80 ${align === 'right' ? 'text-right' : 'text-left'}`}>
      {formatTimestamp(date)}
    </p>
  );
}

export function OperationsAssistantChat({ dashboard }: OperationsAssistantChatProps) {
  const { preferences } = usePreferences();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inFlightRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  useEffect(() => {
    setMessages([getWelcomeMessage(dashboard)]);
  }, [dashboard]);

  const clearConversation = () => {
    setMessages([getWelcomeMessage(dashboard)]);
    setInputValue('');
    setError('');
  };

  const sendMessage = async (promptText: string) => {
    const trimmedPrompt = promptText.trim();

    if (!trimmedPrompt || inFlightRef.current) {
      return;
    }

    const userMessage: ChatMessage = {
      id: createId(),
      role: 'user',
      content: trimmedPrompt,
      timestamp: new Date(),
    };

    inFlightRef.current = true;
    setLoading(true);
    setError('');
    setMessages((current) => {
      const history = [...current, userMessage];
      return history;
    });
    setInputValue('');

    const requestMessages = [...messages, userMessage].slice(-8).map((message) => ({
      role: message.role,
      content: message.content,
    }));

    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'assistant',
          dashboard,
          question: trimmedPrompt,
          messages: requestMessages,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.ok || !payload?.data) {
        throw new Error(payload?.error ?? 'Unable to generate an operations response.');
      }

      const insight = payload.data as AssistantInsight;
      const assistantMessage: ChatMessage = {
        id: createId(),
        role: 'assistant',
        content: formatAssistantContent(insight),
        insight,
        timestamp: new Date(),
      };

      setMessages((current) => [...current, assistantMessage]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to generate an operations response.');
      setMessages((current) => [
        ...current,
        {
          id: createId(),
          role: 'assistant',
          content: 'I could not complete that request. Please try a stadium operations question again.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(inputValue);
  };

  return (
    <Card className="flex min-h-[78vh] flex-col overflow-hidden border-border/70 bg-card/80 shadow-none">
      <CardContent className="flex min-h-0 flex-1 flex-col p-0">
        <div className="flex items-center justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">AI Operations Assistant</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Chat with StadiumPilot AI about crowd movement, staffing, transport, safety, and response planning.</p>
          </div>
          <Button variant="outline" onClick={clearConversation} disabled={loading} className="shrink-0" aria-label="Clear conversation history">
            <Trash2 className="mr-2 h-4 w-4" />
            Clear conversation
          </Button>
        </div>

        <div ref={scrollContainerRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {!preferences.aiAssistantEnabled ? (
            <div className="rounded-[1.4rem] border border-primary/20 bg-primary/10 px-4 py-4 text-sm leading-6 text-foreground" role="status" aria-live="polite">
              The AI Operations Assistant is currently disabled in Settings. Re-enable it to resume live guidance.
            </div>
          ) : null}
          {messages.map((message) => (
            <div key={message.id} className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
              <MessageTimestamp date={message.timestamp} align={message.role === 'user' ? 'right' : 'left'} />
              <div className={`max-w-[92%] rounded-3xl border px-4 py-4 shadow-[0_18px_50px_rgba(2,8,23,0.16)] sm:max-w-[80%] ${message.role === 'user' ? 'border-primary/20 bg-primary/10 text-foreground' : 'border-border/70 bg-card/90 text-foreground'}`}>
                {message.role === 'assistant' && message.insight ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={getSourceBadge(message.insight.source).variant} className="px-2 py-0.5 text-[10px] tracking-[0.12em]">
                        {getSourceBadge(message.insight.source).label}
                      </Badge>
                      <Badge variant={priorityTone[message.insight.priority]}>
                        Priority {message.insight.priority}
                      </Badge>
                      <Badge variant="outline" className="border-border/70 bg-muted/50 text-muted-foreground">
                        Confidence {message.insight.confidenceScore}%
                      </Badge>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
                        <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Operational Summary</p>
                        <p className="mt-2 text-sm leading-6 text-foreground/80">{message.insight.stadiumSummary}</p>
                      </div>
                      <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
                        <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Prediction</p>
                        <p className="mt-2 text-sm leading-6 text-foreground/80">{message.insight.prediction}</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
                      <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Reasoning</p>
                      <p className="mt-2 text-sm leading-6 text-foreground/80">{message.insight.reasoning}</p>
                    </div>

                    <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
                      <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Recommended Actions</p>
                      <ul className="mt-2 space-y-2 text-sm leading-6 text-foreground/80">
                        {message.insight.recommendedActions.map((action) => (
                          <li key={action} className="flex gap-2">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#28C76F]" />
                            <span>{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-foreground/80">{message.content}</p>
                )}
              </div>
            </div>
          ))}

          {loading ? <TypingIndicator /> : null}

          <div ref={bottomRef} />
        </div>

        <div className="border-t border-border/70 px-5 py-4 sm:px-6">
          {error ? (
            <div className="mb-4 rounded-2xl border border-[#FF9F43]/20 bg-[#FF9F43]/10 px-4 py-3 text-sm leading-6 text-[#ffd3a2]" role="alert" aria-live="assertive">
              {error}
            </div>
          ) : null}

          <div className="mb-4 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">Suggested prompts</p>
            <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  disabled={loading}
                  className="shrink-0 rounded-2xl border border-border/70 bg-card/80 px-4 py-2.5 text-left text-xs leading-5 text-foreground/80 transition hover:border-primary/20 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder="Ask about gates, crowd pressure, volunteer allocation, safety risks, or response planning..."
              aria-label="Ask StadiumPilot AI about current stadium operations"
              className="min-h-27.5 border-border/70 bg-card/80 text-foreground placeholder:text-muted-foreground"
              disabled={loading}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-muted-foreground">
                <MessageSquareText className="h-4 w-4 text-[#00AEEF]" />
                Session history stays active until you clear it.
              </div>
              <Button type="submit" disabled={loading || !inputValue.trim() || !preferences.aiAssistantEnabled} className="min-w-45">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                {loading ? 'Generating Response...' : 'Send to StadiumPilot AI'}
              </Button>
            </div>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
