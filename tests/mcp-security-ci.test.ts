import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Native Node permits this policy check without installing project dependencies.
// Register with Vitest when included in the project's normal test discovery.
const { it } = process.env.VITEST ? await import('vitest') : await import('node:test');
const source = readFileSync(new URL('../.github/workflows/mcp-security-validation.yml', import.meta.url), 'utf8');
// JSON is the deliberately restricted YAML subset used by this workflow.
const workflow = JSON.parse(source);

it('limits automatic execution to the V2.1 mission and integration', () => {
  assert.deepEqual(workflow.on, {
    push: { branches: ['integration/v2.1', 'feat/v2.1d-mcp-observability'] },
    pull_request: { branches: ['integration/v2.1'] },
  });
  assert.deepEqual(Object.keys(workflow.jobs), ['synthetic']);
  assert.equal(workflow.jobs.synthetic.if, "github.repository == 'damienSavoldelli/pea-tracker'");
});

it('grants only source read access with no job or step permission override', () => {
  assert.deepEqual(workflow.permissions, { contents: 'read' });
  assert.deepEqual(Object.keys(workflow).sort(), ['concurrency', 'jobs', 'name', 'on', 'permissions']);
  assert.deepEqual(Object.keys(workflow.jobs.synthetic).sort(), ['env', 'if', 'runs-on', 'steps', 'timeout-minutes']);
  for (const step of workflow.jobs.synthetic.steps) {
    assert.ok(Object.keys(step).every(key => ['name', 'run', 'uses', 'with'].includes(key)));
    assert.notEqual(Boolean(step.run), Boolean(step.uses));
  }
});

it('pins the two existing Actions to immutable revisions and discards checkout credentials', () => {
  const actions = workflow.jobs.synthetic.steps.filter((step: { uses?: string }) => step.uses);
  assert.deepEqual(actions, [
    { uses: 'actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803', with: { 'persist-credentials': false } },
    { uses: 'actions/setup-node@249970729cb0ef3589644e2896645e5dc5ba9c38', with: { 'node-version': '22.14.0' } },
  ]);
});

it('uses only reviewed installation, compilation and in-memory validation commands', () => {
  const commands = workflow.jobs.synthetic.steps.filter((step: { run?: string }) => step.run)
    .map((step: { run: string }) => step.run);
  assert.deepEqual(commands, [
    'node --experimental-strip-types --test tests/mcp-security-ci.test.ts',
    'npm ci --ignore-scripts --no-audit --no-fund',
    'npm run typecheck',
    'node node_modules/vitest/vitest.mjs run tests/mcp-security-ci.test.ts tests/v2-integration.test.ts',
  ]);
  assert.deepEqual(workflow.jobs.synthetic.env, { CI: 'true', WRANGLER_SEND_METRICS: 'false' });
  assert.doesNotMatch(source, /secrets\s*\.|vars\s*\.|https?:\/\/|pull_request_target|workflow_run/);
});

it('bounds runner consumption and isolates cancellation by ref', () => {
  assert.equal(workflow.jobs.synthetic['runs-on'], 'ubuntu-24.04');
  assert.equal(workflow.jobs.synthetic['timeout-minutes'], 10);
  assert.deepEqual(workflow.concurrency, {
    group: 'mcp-security-${{ github.workflow }}-${{ github.ref }}', 'cancel-in-progress': true,
  });
});
