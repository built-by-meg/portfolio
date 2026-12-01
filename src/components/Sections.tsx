import { HeroBackground, HeroHeadline, ThemedCard } from '../theme';
import { Pill } from './ui';
import { author, calls, pov } from '../data/content';
import { criterionTotal } from '../lib/format';

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <a href={author.profile} className="whitespace-nowrap font-display text-lg text-ink sm:text-xl transition-colors hover:text-accent">
          My Portfolio
        </a>
        <nav className="flex items-center gap-5 text-sm text-muted">
          <a href="#pov" className="hidden transition-colors hover:text-ink sm:inline">
            My POV
          </a>
          <a href="#lab" className="whitespace-nowrap rounded-full bg-ink px-4 py-1.5 text-paper transition hover:bg-accent">
            Run the eval
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Hero() {
  return (
    <div id="top" className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
      <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface">
        <HeroBackground />
        <div className="relative px-6 py-12 sm:px-12 sm:py-16">
          <p className="mb-5 font-mono text-xs uppercase tracking-[0.18em] text-accent">
            Case study · Evaluating voice AI agents for healthcare
          </p>
          <HeroHeadline />
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/80">
            I build evals for AI recommendations that drive product-led growth. Here, I test my eval philosophy on
            something new — voice agents answering patient calls at a medical practice. Some principles carry over,
            some change for voice, and some are new. Run a call through the eval below — and if you have thoughts or
            want to discuss, I’d love to connect!
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#lab" className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:bg-accent">
              Run a call through the eval →
            </a>
            {author.linkedin && (
              <a
                href={author.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-line bg-surface/70 px-5 py-2.5 text-sm font-medium text-ink backdrop-blur transition hover:border-accent hover:text-accent"
              >
                Connect on LinkedIn ↗
              </a>
            )}
          </div>
          <div className="mt-6 space-y-1 text-sm text-muted">
            <p>
              {author.name} · {author.role}
            </p>
            <p className="text-xs text-muted">A personal project — views are my own, not my employer’s.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Pov() {
  return (
    <section id="pov" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-14">
      <p className="mb-5 font-mono text-xs uppercase tracking-[0.18em] text-accent">My point of view on evals</p>
      <div className="grid gap-4 md:grid-cols-3">
        {pov.map((p, i) => (
          <ThemedCard key={p.title}>
            <span className="font-mono text-xs text-muted">0{i + 1}</span>
            <h3 className="mt-2 font-display text-2xl leading-tight text-ink">{p.title}</h3>
            {p.paragraphs.map(text => (
              <p key={text} className="mt-3 text-sm leading-relaxed text-muted">
                {text}
              </p>
            ))}
            {p.points && (
              <ul className="mt-4 space-y-2">
                {p.points.map(pt => (
                  <li key={pt.label} className="text-sm leading-relaxed text-muted">
                    <span className="font-medium text-ink">{pt.label}</span> — {pt.text}
                  </li>
                ))}
              </ul>
            )}
          </ThemedCard>
        ))}
      </div>
    </section>
  );
}

export function ResultsStrip() {
  return (
    <section id="results" className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-medium text-ink">Same rubric, all four calls</p>
          <p className="text-sm text-muted">The eval separates the calls that got it right from the ones that didn’t.</p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {calls.map(c => {
            const r = c.sim.expected_results;
            const { total, max } = criterionTotal(r.criterion_scores);
            return (
              <div key={c.sim.simulation_id} className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">{c.label}</p>
                  <p className="text-xs text-muted">
                    {c.sim.variant === 'golden' ? 'Golden' : 'Failing'} ·{Math.round((total / max) * 100)}% · {r.checkpoint_summary.critical_failures} critical
                    fails
                  </p>
                </div>
                <Pill tone={r.call_grade === 'PASS' ? 'pass' : 'fail'}>{r.call_grade}</Pill>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>All calls, names and data are synthetic — no real patients, clinics or insurers.</p>
        <p className="flex gap-4">
          <a href={author.github} className="hover:text-ink">
            GitHub
          </a>
          {author.linkedin && (
            <a href={author.linkedin} className="hover:text-ink">
              LinkedIn
            </a>
          )}
          <span>
            Animations from{' '}
            <a href="https://reactbits.dev" className="underline decoration-line underline-offset-2 hover:text-ink">
              React Bits
            </a>
          </span>
        </p>
      </div>
    </footer>
  );
}
