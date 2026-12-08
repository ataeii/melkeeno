'use client';
import { useSearchParams } from 'next/navigation';
import AgentApp from '@/components/AgentApp';

export default function AssistantClient({ heading }) {
  const q = (useSearchParams().get('q') || '').trim().slice(0, 500);
  return <AgentApp initialQuery={q} heading={heading} />;
}
