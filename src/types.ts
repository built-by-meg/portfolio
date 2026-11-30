export type Speaker = 'agent' | 'caller' | 'system';

export type TranscriptEntry = {
  turn: number;
  speaker: Speaker;
  text?: string;
  event?: 'tool_call' | 'silence';
  tool?: string;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  duration_sec?: number;
  covered_by_filler?: boolean;
  note?: string;
  interrupted_by_agent?: boolean;
  unheard_remainder?: string;
  barge_in?: boolean;
  asr_text?: string;
  asr_confidence?: number;
};

export type Tier = 'critical' | 'expected';

export type Checkpoint = {
  id: string;
  name: string;
  description: string;
  criteria: number[];
  tier: Tier;
  when: string;
  check_method: string;
  pass_if: string;
  fail_if: string;
  na_if?: string;
};

export type CheckpointResult = {
  id: string;
  result: 'pass' | 'fail' | 'n/a';
  turn?: number;
  why?: string;
};

export type Score = 0 | 1 | 2 | 'n/a';

export type Simulation = {
  simulation_id: string;
  scenario: { id: string; name: string };
  variant: 'golden' | 'failing';
  setup: { clinic: string; agent_name: string; call_datetime: string; call_weekday: string };
  caller_persona: { name: string; age_range: string; tone: string; constraints: string[] };
  intent: string;
  transcript: TranscriptEntry[];
  checkpoints: Checkpoint[];
  expected_results: {
    checkpoints: CheckpointResult[];
    checkpoint_summary: { pass: number; fail: number; 'n/a': number; critical_failures: number };
    criterion_scores: Record<string, Score>;
    criterion_total: string;
    outcome: 'resolved' | 'partially resolved' | 'unresolved';
    would_caller_keep_going: string;
    call_grade: 'PASS' | 'NEEDS WORK' | 'FAIL';
  };
};
