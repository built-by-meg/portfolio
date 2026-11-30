import type { ReactNode } from 'react';

export function Pill({ tone = 'neutral', children }: { tone?: 'neutral' | 'pass' | 'fail' | 'warn' | 'accent'; children: ReactNode }) {
  const tones = {
    neutral: 'bg-surface-3 text-ink/80',
    pass: 'bg-pass-soft text-pass',
    fail: 'bg-fail-soft text-fail',
    warn: 'bg-warn-soft text-warn',
    accent: 'bg-accent-soft text-accent'
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function ScoreDots({ score }: { score: 0 | 1 | 2 | 'n/a' }) {
  if (score === 'n/a') return <span className="font-mono text-xs text-muted">n/a</span>;
  const color = score === 2 ? 'bg-pass' : score === 1 ? 'bg-warn' : 'bg-fail';
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Score ${score} of 2`}>
      {[0, 1].map(i => (
        <span key={i} className={`h-2 w-5 rounded-full ${i < score ? color : 'bg-line'}`} />
      ))}
      <span className="ml-1.5 font-mono text-xs text-muted">{score}/2</span>
    </span>
  );
}
