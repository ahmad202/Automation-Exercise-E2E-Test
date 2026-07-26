/**
 * Writes a short results table to the GitHub Actions run summary, so the
 * outcome is readable without downloading the HTML report.
 *
 * Reads the JSON reporter output. Never fails the job: the tests themselves
 * decide whether the run passed, and a reporting hiccup must not mask that.
 */
import fs from 'node:fs';

const RESULTS = 'test-results/results.json';
const summaryFile = process.env.GITHUB_STEP_SUMMARY;

if (!summaryFile) {
  console.log('No GITHUB_STEP_SUMMARY set — skipping summary.');
  process.exit(0);
}

if (!fs.existsSync(RESULTS)) {
  fs.appendFileSync(summaryFile, '## E2E results\n\nNo results file was produced.\n');
  process.exit(0);
}

const counts = { expected: 0, unexpected: 0, flaky: 0, skipped: 0 };
const failures = [];

function visit(suite, trail = []) {
  const path = suite.title ? [...trail, suite.title] : trail;

  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      if (test.status in counts) counts[test.status] += 1;
      if (test.status === 'unexpected') {
        failures.push([...path, spec.title].filter(Boolean).join(' › '));
      }
    }
  }

  for (const child of suite.suites ?? []) visit(child, path);
}

try {
  const report = JSON.parse(fs.readFileSync(RESULTS, 'utf8'));
  for (const suite of report.suites ?? []) visit(suite);

  const lines = [
    '## E2E results',
    '',
    `Target: \`${process.env.BASE_URL ?? 'default'}\``,
    '',
    '| Passed | Failed | Flaky | Skipped |',
    '| ---: | ---: | ---: | ---: |',
    `| ${counts.expected} | ${counts.unexpected} | ${counts.flaky} | ${counts.skipped} |`,
    '',
  ];

  if (failures.length) {
    lines.push('### Failed tests', '');
    for (const name of failures.slice(0, 30)) lines.push(`- ${name}`);
    if (failures.length > 30) lines.push(`- …and ${failures.length - 30} more`);
    lines.push('');
  }

  fs.appendFileSync(summaryFile, `${lines.join('\n')}\n`);
} catch (error) {
  fs.appendFileSync(summaryFile, `## E2E results\n\nCould not parse results: ${error.message}\n`);
}
