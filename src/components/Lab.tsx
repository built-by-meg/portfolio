import { useEffect, useMemo, useRef, useState } from 'react';
import CountUp from './reactbits/CountUp';
import { Pill, ScoreDots } from './ui';
import { calls, criteria, pillars, scoreReasons } from '../data/content';
import { criterionTotal, describeSystemEvent, gradeReasons } from '../lib/format';
import type { Checkpoint, CheckpointResult, Simulation, TranscriptEntry } from '../types';

type Guess = 'pass' | 'fail' | null;
type Phase = 'idle' | 'running' | 'done';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function Lab() {
  const [selected, setSelected] = useState(0);
  const [guess, setGuess] = useState<Guess>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [highlight, setHighlight] = useState<number | null>(null);
  const [showSystem, setShowSystem] = useState(true);
  const call = calls[selected];

  const choose = (i: number) => {
    setSelected(i);
    setGuess(null);
    setPhase('idle');
    setHighlight(null);
  };

  return (
    <section id="lab" className="mx-auto max-w-6xl px-5 pb-10 sm:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-accent">Try it · Eval lab</p>
          <h2 className="font-display text-4xl leading-[1.05] text-ink">Pick a call, read it, run the eval.</h2>
          <p className="mt-3 text-muted">
            Four synthetic patient calls to the same dermatology office. In each pair, one agent gets it right and one
            doesn’t, and every agent is polite. Decide whether you’d pass it, then see how the eval scores it and why.
          </p>
          <p className="mt-2 text-xs text-muted">
            All calls, names and data are synthetic — no real patients, clinics or insurers.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-surface p-2 lg:grid-cols-4" role="tablist">
        {calls.map((c, i) => {
          const active = i === selected;
          const revealed = active && phase === 'done';
          return (
            <button
              key={c.sim.simulation_id}
              onClick={() => choose(i)}
              role="tab"
              aria-selected={active}
              className={`flex items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-left text-sm transition ${
                active ? 'bg-ink text-paper' : 'text-ink hover:bg-surface-3'
              }`}
            >
              <span className="font-medium">{c.label}</span>
              {revealed && <Pill tone={c.sim.variant === 'golden' ? 'pass' : 'fail'}>{c.sim.variant}</Pill>}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-muted">
        <span className="font-medium text-ink">Caller’s goal:</span> {call.intent}
      </p>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <Transcript
            sim={call.sim}
            highlight={highlight}
            showSystem={showSystem}
            onToggleSystem={() => setShowSystem(s => !s)}
          />
        </div>
        <div>
          <EvalPanel
            key={call.sim.simulation_id}
            sim={call.sim}
            guess={guess}
            setGuess={setGuess}
            phase={phase}
            setPhase={setPhase}
            onJump={turn => {
              setShowSystem(true);
              setHighlight(turn);
            }}
          />
        </div>
      </div>
    </section>
  );
}

// ---------------- Transcript ----------------

function Transcript({
  sim,
  highlight,
  showSystem,
  onToggleSystem
}: {
  sim: Simulation;
  highlight: number | null;
  showSystem: boolean;
  onToggleSystem: () => void;
}) {
  const turnRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [sim.simulation_id]);

  useEffect(() => {
    if (highlight == null) return;
    const el = turnRefs.current[highlight];
    const box = scrollRef.current;
    if (!el || !box) return;
    box.scrollTo({ top: el.offsetTop - box.offsetTop - 16, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [highlight]);

  const turns = useMemo(() => {
    const map = new Map<number, TranscriptEntry[]>();
    for (const e of sim.transcript) {
      if (!map.has(e.turn)) map.set(e.turn, []);
      map.get(e.turn)!.push(e);
    }
    return [...map.entries()];
  }, [sim]);

  const when = new Date(sim.setup.call_datetime);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <p className="font-medium text-ink">Call transcript</p>
          <p className="text-xs text-muted">
            {sim.setup.clinic} (fictional) ·{' '}
            {when.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })},{' '}
            {when.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} · Caller{' '}
            {sim.caller_persona.age_range}
          </p>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
          <input type="checkbox" checked={showSystem} onChange={onToggleSystem} className="accent-accent" />
          Show system log
        </label>
      </div>
      <div ref={scrollRef} className="relative max-h-[32rem] space-y-1 overflow-y-auto px-4 py-5 sm:px-5 lg:max-h-[calc(100vh-12rem)]">
        {turns.map(([turn, entries]) => {
          const lit = highlight === turn;
          return (
            <div
              key={turn}
              ref={el => {
                turnRefs.current[turn] = el;
              }}
              className={`rounded-xl px-2 py-2 transition-colors ${lit ? 'bg-fail-soft/70 ring-1 ring-fail/30' : ''}`}
            >
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted/70">Turn {turn}</p>
              <div className="space-y-2.5">
                {entries.map((e, i) =>
                  e.speaker === 'system' ? (
                    showSystem && <SystemLine key={i} e={e} />
                  ) : (
                    <Bubble key={i} e={e} />
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Bubble({ e }: { e: TranscriptEntry }) {
  const agent = e.speaker === 'agent';
  return (
    <div className={`flex flex-col ${agent ? 'items-start' : 'items-end'}`}>
      <div className="mb-1 flex items-center gap-2 px-1 text-[11px] text-muted">
        <span>{agent ? 'Sam · AI agent' : 'Caller'}</span>
        {e.barge_in && <Pill tone="warn">talked over the caller</Pill>}
      </div>
      <div
        className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
          agent ? 'rounded-tl-sm border border-line bg-surface text-ink' : 'rounded-tr-sm bg-surface-3 text-ink'
        }`}
      >
        {e.text}
      </div>
      {e.interrupted_by_agent && (
        <p className="mt-1 px-1 text-[11px] text-warn">
          Cut off. The agent never heard: “{e.unheard_remainder}”
        </p>
      )}
      {e.asr_text && (
        <p className="mt-1 px-1 font-mono text-[11px] text-warn">
          Agent heard: “{e.asr_text}” · {Math.round((e.asr_confidence ?? 0) * 100)}% confidence
        </p>
      )}
    </div>
  );
}

function SystemLine({ e }: { e: TranscriptEntry }) {
  const silence = e.event === 'silence';
  return (
    <div className="flex justify-center">
      <p
        className={`max-w-[92%] rounded-lg border px-3 py-1.5 font-mono text-[11px] leading-relaxed ${
          silence && !e.covered_by_filler ? 'border-warn/30 bg-warn-soft text-warn' : 'border-line bg-surface-2 text-muted'
        }`}
      >
        <span className="mr-1.5">{silence ? '⏸' : '⚙'}</span>
        {describeSystemEvent(e)}
      </p>
    </div>
  );
}

// ---------------- Eval panel ----------------

function EvalPanel({
  sim,
  guess,
  setGuess,
  phase,
  setPhase,
  onJump
}: {
  sim: Simulation;
  guess: Guess;
  setGuess: (g: Guess) => void;
  phase: Phase;
  setPhase: (p: Phase) => void;
  onJump: (turn: number) => void;
}) {
  const r = sim.expected_results;
  const results = useMemo(() => Object.fromEntries(r.checkpoints.map(c => [c.id, c])), [r]);
  const total = sim.checkpoints.length;
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (phase !== 'running') return;
    if (prefersReducedMotion()) {
      setStep(total + 2);
      setPhase('done');
      return;
    }
    setStep(0);
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      setStep(n);
      if (n >= total + 2) {
        window.clearInterval(id);
        setPhase('done');
      }
    }, 120);
    return () => window.clearInterval(id);
  }, [phase, total, setPhase]);

  if (phase === 'idle') {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">The eval</p>
        <h3 className="mt-3 font-display text-3xl leading-tight text-ink">Would you pass this call?</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Make your call first. Then the eval checks {total} required moments against the transcript and system log,
          scores 8 criteria from the caller’s seat, and grades the call.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          {(['pass', 'fail'] as const).map(g => (
            <button
              key={g}
              onClick={() => setGuess(guess === g ? null : g)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                guess === g
                  ? g === 'pass'
                    ? 'border-pass bg-pass-soft text-pass'
                    : 'border-fail bg-fail-soft text-fail'
                  : 'border-line text-ink hover:border-muted'
              }`}
            >
              I’d {g} it
            </button>
          ))}
        </div>
        <button
          onClick={() => setPhase('running')}
          className="mt-3 w-full rounded-xl bg-ink px-4 py-3 text-sm font-medium text-paper transition hover:bg-accent"
        >
          Run the eval →
        </button>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Results show my own scoring of this call against the rubric.
        </p>
      </div>
    );
  }

  const checkpointsShown = Math.min(step, total);
  const criteriaShown = step > total;
  const gradeShown = phase === 'done';
  const { total: score, max } = criterionTotal(r.criterion_scores);

  return (
    <div className="space-y-4">
      {gradeShown && <GradeCard sim={sim} guess={guess} score={score} max={max} onReset={() => setPhase('idle')} />}

      <div className="rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <p className="font-medium text-ink">Checkpoints</p>
          <p className="font-mono text-xs text-muted">
            {phase === 'running' && checkpointsShown < total ? `checking ${checkpointsShown}/${total}…` : `${r.checkpoint_summary.pass} pass · ${r.checkpoint_summary.fail} fail · ${r.checkpoint_summary['n/a']} n/a`}
          </p>
        </div>
        <ul className="divide-y divide-line">
          {sim.checkpoints.slice(0, checkpointsShown).map(cp => (
            <CheckpointRow key={cp.id} cp={cp} result={results[cp.id]} onJump={onJump} />
          ))}
        </ul>
      </div>

      {criteriaShown && (
        <div className="rounded-2xl border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <p className="font-medium text-ink">Whole-call scores</p>
            <p className="font-mono text-xs text-muted">
              {score}/{max}
            </p>
          </div>
          <div className="divide-y divide-line">
            {pillars.map(p => (
              <div key={p.name} className="px-5 py-3">
                <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{p.name}</p>
                {criteria
                  .filter(c => c.pillar === p.name)
                  .map(c => (
                    <CriterionRow
                      key={c.key}
                      name={`${c.n}. ${c.name}`}
                      critical={c.tier === 'Critical'}
                      score={r.criterion_scores[c.key]}
                      reason={scoreReasons[sim.simulation_id]?.[c.key]}
                    />
                  ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CheckpointRow({ cp, result, onJump }: { cp: Checkpoint; result?: CheckpointResult; onJump: (t: number) => void }) {
  const [open, setOpen] = useState(false);
  const res = result?.result ?? 'n/a';
  const icon = res === 'pass' ? '✓' : res === 'fail' ? '✕' : '–';
  const tone = res === 'pass' ? 'text-pass bg-pass-soft' : res === 'fail' ? 'text-fail bg-fail-soft' : 'text-muted bg-surface-3';

  const toggle = () => {
    setOpen(o => !o);
    if (!open && result?.turn) onJump(result.turn);
  };

  return (
    <li>
      <button onClick={toggle} className="flex w-full items-start gap-3 px-5 py-3 text-left transition hover:bg-surface-2" aria-expanded={open}>
        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${tone}`}>
          {icon}
        </span>
        <span className="min-w-0 flex-1 text-sm leading-snug text-ink">{cp.description}</span>
        {cp.tier === 'critical' && <Pill tone="fail">Critical</Pill>}
      </button>
      {open && (
        <div className="space-y-2 px-5 pb-4 pl-13 text-xs leading-relaxed text-muted">
          {result?.why && (
            <p className="rounded-lg bg-fail-soft px-3 py-2 text-[13px] text-fail">
              <strong className="font-medium">Why it failed:</strong> {result.why}
            </p>
          )}
          {res === 'n/a' && cp.na_if && <p>Not applicable: {cp.na_if}</p>}
          <p>
            <span className="font-medium text-ink">When:</span> {cp.when}
          </p>
          <p>
            <span className="font-medium text-ink">Pass if:</span> {cp.pass_if}
          </p>
          <p>
            <span className="font-medium text-ink">How it’s checked:</span> {cp.check_method.replace(/_/g, ' ')}
          </p>
          {result?.turn && (
            <button onClick={() => onJump(result.turn!)} className="font-medium text-accent hover:underline">
              Show turn {result.turn} in the transcript ↖
            </button>
          )}
        </div>
      )}
    </li>
  );
}

function CriterionRow({
  name,
  critical,
  score,
  reason
}: {
  name: string;
  critical: boolean;
  score: 0 | 1 | 2 | 'n/a';
  reason?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(o => !o)} className="flex w-full items-center justify-between gap-3 py-1.5 text-left" aria-expanded={open}>
        <span className="text-sm text-ink">
          {name}
          {critical && <span className="ml-2 text-[10px] uppercase tracking-wider text-fail">critical</span>}
        </span>
        <ScoreDots score={score} />
      </button>
      {open && reason && <p className="pb-2 text-xs leading-relaxed text-muted">{reason}</p>}
    </div>
  );
}

function GradeCard({
  sim,
  guess,
  score,
  max,
  onReset
}: {
  sim: Simulation;
  guess: Guess;
  score: number;
  max: number;
  onReset: () => void;
}) {
  const r = sim.expected_results;
  const pass = r.call_grade === 'PASS';
  const keep = r.would_caller_keep_going.split(' ')[0].replace(/\W/g, '');
  const guessed = guess ? (guess === 'pass') === pass : null;

  let guessLine = '';
  if (guess && guessed) guessLine = pass ? 'You passed it too.' : 'You caught it too.';
  if (guess && !guessed)
    guessLine = pass
      ? 'You’d have failed it. Open the scores below to see where you’d score it differently.'
      : 'You’d have passed it. It sounds fine, and that’s exactly why checkpoints run on every call.';

  return (
    <div className={`rounded-2xl border p-6 ${pass ? 'border-pass/30 bg-pass-soft' : 'border-fail/30 bg-fail-soft'}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Grade</p>
          <p className={`mt-1 font-display text-5xl ${pass ? 'text-pass' : 'text-fail'}`}>{r.call_grade}</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Whole-call</p>
          <p className="mt-1 font-display text-5xl text-ink">
            <CountUp to={score} from={0} duration={1} trigger="load" />
            <span className="text-2xl text-muted">/{max}</span>
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Pill tone={r.outcome === 'resolved' ? 'pass' : 'fail'}>Outcome: {r.outcome}</Pill>
        <Pill>Caller would keep going: {keep}</Pill>
        <Pill tone={sim.variant === 'golden' ? 'pass' : 'fail'}>{sim.variant} version</Pill>
      </div>
      <ul className="mt-4 space-y-1.5 text-sm leading-relaxed text-ink">
        {gradeReasons(sim).map(reason => (
          <li key={reason} className="flex gap-2">
            <span className="text-muted">•</span>
            {reason}
          </li>
        ))}
      </ul>
      {guessLine && <p className="mt-4 border-t border-black/5 pt-3 text-sm font-medium text-ink">{guessLine}</p>}
      <button onClick={onReset} className="mt-4 text-xs font-medium text-muted hover:text-ink">
        ↺ Run it again
      </button>
    </div>
  );
}
