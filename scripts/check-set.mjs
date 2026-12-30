/**
 * Checks question sets that were written by hand or by another tool:
 *
 *   npm run check:set                      # everything in fragensets/
 *   npm run check:set -- path/to/set.json
 */
import { readFileSync, readdirSync } from 'node:fs';

import { TYPE_LABELS } from '../src/core/labels.ts';
import { TEAMS } from '../src/core/model.ts';
import { importJson } from '../src/core/storage.ts';
import { problemsOf, trioProblems } from '../src/core/validate.ts';

const files = process.argv.length > 2
  ? process.argv.slice(2)
  : readdirSync('fragensets').filter((f) => f.endsWith('.json')).map((f) => `fragensets/${f}`);

for (const file of files) {
  try {
    const { questions, trios, teams } = importJson(readFileSync(file, 'utf8'));
    const faulty = questions.flatMap((q) => problemsOf(q).map((p) => `  ✗ ${q.id}: ${p}`));
    faulty.push(...trios.flatMap((t) => trioProblems(t).map((p) => `  ✗ ${t.id}: ${p}`)));
    console.log(`${faulty.length ? '✗' : '✓'} ${file}: ${questions.length} Fragen, ${trios.length} Wahrheitsrunden`);
    for (const team of TEAMS) {
      const mine = questions.filter((q) => q.team === team);
      const mix = Object.entries(TYPE_LABELS).map(([type, label]) => [label, mine.filter((q) => q.type === type).length]).filter(([, n]) => n);
      const grades = [...new Set(mine.map((q) => q.grade))].sort((a, b) => a - b).join(', ');
      console.log(`  ${teams[team]}: ${mine.length} (Klasse ${grades || '–'}) ${mix.map(([l, n]) => `${l} ${n}`).join(', ')}`);
    }
    if (faulty.length) {
      console.log(faulty.join('\n'));
      process.exitCode = 1;
    }
  } catch (err) {
    console.log(`✗ ${file}: ${err.message}`);
    process.exitCode = 1;
  }
}
