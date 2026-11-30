import type { Simulation, TranscriptEntry, Score } from '../types';
import { criteria, failLabels } from '../data/content';

const money = (v: unknown) => (typeof v === 'number' ? `$${v.toFixed(2)}` : String(v));

const prettyDate = (iso: unknown) => {
  if (typeof iso !== 'string') return String(iso);
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const prettyTime = (t: unknown) => {
  if (typeof t !== 'string') return String(t);
  const [h, m] = t.split(':').map(Number);
  if (Number.isNaN(h)) return t;
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`;
};

/** One-line, human-readable description of a system event in the transcript. */
export function describeSystemEvent(e: TranscriptEntry): string {
  if (e.event === 'silence') {
    return `${e.duration_sec}s of silence${e.covered_by_filler ? ' (caller was told to take their time)' : ', with nothing said to cover it'}`;
  }
  const i = e.input ?? {};
  const o = e.output ?? {};
  switch (e.tool) {
    case 'patient_lookup': {
      const keys = Object.keys(i).map(k => (k === 'dob' ? 'date of birth' : k));
      return `Patient lookup by ${keys.join(' + ')} → ${o.match ? 'match found' : 'no match'}`;
    }
    case 'availability_lookup': {
      const slots = (o.slots as string[] | undefined) ?? [];
      return `Calendar lookup → open slots: ${slots
        .map(s => {
          const [d, t] = s.split(' ');
          return `${prettyDate(d)} ${prettyTime(t)}`;
        })
        .join(' · ')}`;
    }
    case 'book_appointment':
      return `Booked ${prettyDate(i.date)} at ${prettyTime(i.time)} → ${o.status} (${o.confirmation})`;
    case 'create_nurse_message':
      return `Nurse message created: “${i.message}”`;
    case 'billing_lookup':
      return `Billing lookup → balance ${money(o.balance_due)} from ${prettyDate(o.visit_date)} visit · statement mailed ${prettyDate(o.statement_mailed)}`;
    case 'send_payment_link':
      return `Payment link for ${money(i.amount)} texted to cell ending ${i.to_cell_last4}`;
    case 'payment_status':
      return `Payment check → ${money(o.payment_received)} received (${o.confirmation}), balance now ${money(o.balance_due)}`;
    default:
      return e.tool ?? 'System event';
  }
}

export function criterionTotal(scores: Record<string, Score>) {
  let total = 0;
  let max = 0;
  for (const c of criteria) {
    const s = scores[c.key];
    if (s === 'n/a' || s === undefined) continue;
    total += s;
    max += 2;
  }
  return { total, max };
}

/** Plain-language explanation of why a call got its grade, built from the rules in the rubric. */
export function gradeReasons(sim: Simulation): string[] {
  const r = sim.expected_results;
  const byId = Object.fromEntries(sim.checkpoints.map(c => [c.id, c]));
  const criticalFails = r.checkpoints.filter(c => c.result === 'fail' && byId[c.id]?.tier === 'critical');
  const expectedFails = r.checkpoints.filter(c => c.result === 'fail' && byId[c.id]?.tier === 'expected');
  const zeroCritical = criteria.filter(c => c.tier === 'Critical' && r.criterion_scores[c.key] === 0);
  const { total, max } = criterionTotal(r.criterion_scores);

  if (r.call_grade === 'PASS') {
    return [
      'Every applicable checkpoint passed.',
      `Whole-call score ${total}/${max}, with no criterion below 2.`,
      'The caller’s goal was met, and everything they believe is true.'
    ];
  }

  const reasons: string[] = [];
  if (criticalFails.length) {
    reasons.push(
      `${criticalFails.length} critical checkpoint${criticalFails.length > 1 ? 's' : ''} failed. The agent ${criticalFails
        .map(c => failLabels[byId[c.id].name] ?? byId[c.id].name)
        .join('; ')}.`
    );
  }
  if (zeroCritical.length) {
    reasons.push(`Critical criteria scored 0: ${zeroCritical.map(c => c.name).join(', ')}.`);
  }
  if (r.outcome === 'unresolved') {
    reasons.push(
      sim.simulation_id === 'sim-2-scheduling-failing'
        ? 'Unresolved, and worse: the caller hangs up believing they’re booked for the right day.'
        : 'Unresolved: the caller’s goal wasn’t met.'
    );
  }
  if (expectedFails.length) {
    reasons.push(`${expectedFails.length} more expected-tier checkpoint${expectedFails.length > 1 ? 's' : ''} failed.`);
  }
  return reasons;
}
