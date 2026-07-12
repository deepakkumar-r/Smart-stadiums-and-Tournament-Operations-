import { NextResponse } from 'next/server';
import type { DashboardSnapshot, StadiumZone } from '@/lib/dashboard-types';
import type { AssistantMessage } from '@/lib/gemini-types';
import { generateOperationsAssistantInsight, generateOperationsReport, generateStadiumInsight, generateZoneInsight, getGeminiStatus } from '../../../lib/gemini';

type InsightRequest = {
  mode?: 'hero' | 'zone' | 'assistant' | 'report';
  dashboard?: DashboardSnapshot;
  zone?: StadiumZone;
  question?: string;
  messages?: AssistantMessage[];
};

export async function GET() {
  const status = getGeminiStatus();
  return NextResponse.json({ ok: true, data: status });
}

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => ({}))) as InsightRequest;

  try {
    if (payload.mode === 'zone') {
      if (!payload.dashboard || !payload.zone) {
        return NextResponse.json({ error: 'Invalid zone insight request.' }, { status: 400 });
      }

      const insight = await generateZoneInsight({ dashboard: payload.dashboard, zone: payload.zone });
      return NextResponse.json({ ok: true, data: insight });
    }

    if (payload.mode === 'assistant') {
      if (!payload.dashboard || !payload.question || !payload.messages) {
        return NextResponse.json({ error: 'Invalid assistant insight request.' }, { status: 400 });
      }

      const insight = await generateOperationsAssistantInsight({
        dashboard: payload.dashboard,
        question: payload.question,
        messages: payload.messages,
      });

      return NextResponse.json({ ok: true, data: insight });
    }

    if (payload.mode === 'report') {
      if (!payload.dashboard) {
        return NextResponse.json({ error: 'Invalid report request.' }, { status: 400 });
      }

      const report = await generateOperationsReport({ dashboard: payload.dashboard });
      return NextResponse.json({ ok: true, data: report });
    }

    if (!payload.dashboard) {
      return NextResponse.json({ error: 'Invalid stadium insight request.' }, { status: 400 });
    }

    const insight = await generateStadiumInsight(payload.dashboard);
    return NextResponse.json({ ok: true, data: insight });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
