// Copies the simulation JSON files from the case study folder into the site.
// Run with `npm run sync-data` after editing the source files in
// ../case studies/voice-ai-evals/simulations.
// Private working notes (swap_notes) are stripped, since the site and repo are public.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const source = join(import.meta.dirname, '..', '..', 'case studies', 'voice-ai-evals', 'simulations');
const target = join(import.meta.dirname, '..', 'src', 'data');

if (!existsSync(source)) {
  console.error(`Source folder not found: ${source}`);
  process.exit(1);
}

for (const file of readdirSync(source).filter(f => f.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(join(source, file), 'utf8'));
  delete data.swap_notes;
  writeFileSync(join(target, file), JSON.stringify(data, null, 2) + '\n');
  console.log(`Copied ${file}`);
}
