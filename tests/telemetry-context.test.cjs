const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { declare, binding, report, main } = require('../scripts/telemetry-context.cjs');
const { identityFromStat } = require('../.codex/hooks/aidd-telemetry/lib/consent.cjs');

const at = n => `2026-12-23T12:${String(n).padStart(2, '0')}:00.000Z`;
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'telemetry-context-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const root = path.join(dir, 'repo'), other = path.join(dir, 'worktree');
  fs.mkdirSync(root);
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  git('init', '--initial-branch=main');
  git('-c', 'user.name=Synthetic', '-c', 'user.email=synthetic@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '-m', 'synthetic fixture');
  git('worktree', 'add', '-b', 'task-b', other);
  git('config', '--local', 'aidd.telemetry', '2:synthetic');
  const telemetry = path.join(dir, 'telemetry'), codex = path.join(dir, 'codex');
  fs.mkdirSync(path.join(telemetry, 'ledger'), { recursive: true });
  fs.mkdirSync(path.join(codex, 'sessions'), { recursive: true });
  const common = fs.realpathSync(path.join(root, '.git'));
  const consent = path.join(telemetry, 'ledger', 'consents.jsonl');
  const identity = identityFromStat(fs.statSync(common, { bigint: true }));
  fs.writeFileSync(consent, JSON.stringify({ token: 'synthetic', clone: { path: common, ...identity }, open: at(0) }) + '\n');
  const env = { ...process.env, CODEX_THREAD_ID: 'root', CODEX_HOME: codex, AIDD_TELEMETRY_DIR: telemetry, AIDD_TELEMETRY: '1' };
  const store = path.join(telemetry, 'bindings', 'codex-contexts-v1.jsonl');
  const ledger = path.join(dir, 'ledger.jsonl');
  function rollout(id, parent = null, calls = []) {
    const meta = { id, timestamp: at(0), cwd: '/synthetic/observed', git: { branch: 'main' },
      source: parent ? { subagent: { thread_spawn: { parent_thread_id: parent, agent_path: `/root/${id}` } } } : 'vscode' };
    const file = path.join(codex, 'sessions', `rollout-${id}.jsonl`);
    fs.writeFileSync(file, [ { type: 'session_meta', payload: meta },
      { type: 'turn_context', payload: { cwd: '/synthetic/turn' } },
      ...calls.map(([key, minute, session = 'root']) => ({ timestamp: at(minute), type: 'token_usage_record',
        payload: { response_id: key, thread_id: id, session_id: session, usage: { input_tokens: 10 } } })),
    ].map(JSON.stringify).join('\n') + '\n');
    return file;
  }
  function writeLedger(rows) { fs.writeFileSync(ledger, rows.map(JSON.stringify).join('\n') + '\n'); }
  const usage = (key, minute, tool = 'codex') => ({ tool, key, session_id: 'root', at: at(minute), input: 10, output: 2,
    cwd: '/synthetic/observed', git_branch: 'main', agent: 'main' });
  const opts = { ledger, declarations: store, from: at(0), until: at(59) };
  return { root, other, env, store, consent, rollout, writeLedger, usage, opts };
}

test('verified Codex declaration records worktree separately and leaves native files intact', async t => {
  const f = fixture(t), rollout = f.rollout('root');
  const before = fs.readFileSync(f.consent, 'utf8');
  const result = await declare({ rollout, task: 'synthetic-task', worktree: f.other, store: f.store, env: f.env, now: new Date(at(5)) });
  assert.equal(result.thread_id, 'root');
  assert.equal(result.observed.git_branch, 'main');
  assert.equal(result.declared.branch, 'task-b');
  assert.equal(result.declared.worktree, fs.realpathSync(f.other));
  assert.notEqual(result.declared.git_dir, result.declared.common_dir);
  assert.equal(fs.readFileSync(f.consent, 'utf8'), before);
  for (const id of [undefined, 'other-thread']) {
    await assert.rejects(declare({ rollout, task: 'x', worktree: f.root, store: f.store, env: { ...f.env, CODEX_THREAD_ID: id } }), /CODEX_THREAD_ID/);
  }
  await assert.rejects(declare({ rollout, task: 'x', worktree: f.root, store: f.store, env: { ...f.env, AIDD_TELEMETRY: '0' } }), /consent/);
  await assert.rejects(declare({ rollout, task: 'x', worktree: f.root, store: f.store, env: f.env, now: new Date('2026-12-22T00:00:00Z') }), /predates/);
});

test('temporal boundaries, redeclaration, and cross-session isolation', async t => {
  const f = fixture(t), rollout = f.rollout('root', null, [['before', 4], ['boundary', 5], ['after', 10]]);
  await declare({ rollout, task: 'first', worktree: f.root, store: f.store, env: f.env, now: new Date(at(5)) });
  await declare({ rollout, task: 'second', worktree: f.other, store: f.store, env: f.env, now: new Date(at(10)) });
  const unrelated = f.rollout('unrelated', null, [['foreign', 11, 'unrelated']]);
  f.writeLedger(['before', 'boundary', 'after'].map((key, i) => f.usage(key, [4, 5, 10][i])).concat({ ...f.usage('foreign', 11), session_id: 'unrelated' }));
  const rows = await report({ ...f.opts, rollouts: [rollout, unrelated] });
  assert.equal(rows[0].attribution.state, 'unknown');
  assert.equal(rows[1].attribution.context.task, 'first');
  assert.equal(rows[2].attribution.context.task, 'second');
  assert.equal(rows[2].attribution.context.branch, 'task-b');
  assert.equal(rows[3].attribution.state, 'unknown');
});

test('children require their own declaration, verified parent chain, and keep their identities', async t => {
  const f = fixture(t), root = f.rollout('root', null, [['r', 6]]);
  const child = f.rollout('child', 'root', [['c', 7]]), grandchild = f.rollout('grandchild', 'child', [['g', 8]]);
  await declare({ rollout: root, task: 'parent-task', worktree: f.root, store: f.store, env: f.env, now: new Date(at(5)) });
  f.writeLedger([f.usage('r', 6), { ...f.usage('c', 7), agent: 'subagent' }, { ...f.usage('g', 8), agent: 'subagent' }]);
  const args = { ...f.opts, rollouts: [root, child, grandchild] };
  let rows = await report(args);
  assert.equal(rows[0].attribution.context.task, 'parent-task');
  assert.equal(rows[1].attribution.state, 'unknown');
  assert.equal(rows[2].attribution.state, 'unknown');
  await declare({ rollout: child, task: 'child-task', worktree: f.other, store: f.store,
    env: { ...f.env, CODEX_THREAD_ID: 'child' }, now: new Date(at(6)) });
  rows = await report(args);
  assert.equal(rows[1].attribution.context.task, 'child-task');
  assert.equal(rows[1].observed.rollout.thread_id, 'child');
  assert.equal(rows[1].session_id, 'root');
  assert.equal(rows[2].attribution.state, 'unknown');
  rows = await report({ ...args, rollouts: [child] });
  assert.equal(rows[1].attribution.reason, 'missing-parent-rollout-evidence');
});

test('Claude rows and counters preserved; response ids deduplicated and report idempotent', async t => {
  const f = fixture(t), root = f.rollout('root', null, [['same', 6], ['same', 6]]);
  const native = { ...f.usage('same', 6, 'claude-code'), task: 'native-task' };
  f.writeLedger([f.usage('same', 6), f.usage('same', 6), native]);
  const before = fs.readFileSync(f.opts.ledger, 'utf8');
  const args = { ...f.opts, rollouts: [root, root] };
  const rows = await report(args);
  assert.equal(rows.length, 2);
  assert.equal(rows.reduce((sum, row) => sum + row.input, 0), 20);
  assert.deepEqual(rows[1], { ...native, attribution: { state: 'native', reason: 'non-codex-unchanged' } });
  assert.deepEqual(await report(args), rows);
  assert.equal(fs.readFileSync(f.opts.ledger, 'utf8'), before);
  assert.equal(fs.existsSync(f.store), false);
});

test('ambiguity refuses attribution and conflicting counts fail closed', async t => {
  const f = fixture(t), root = f.rollout('root', null, [['r', 7]]);
  const one = await declare({ rollout: root, task: 'one', worktree: f.root, store: f.store, env: f.env, now: new Date(at(5)) });
  const two = { ...one, id: 'another', declared: { ...one.declared, task: 'two' } };
  fs.appendFileSync(f.store, JSON.stringify(two) + '\n');
  f.writeLedger([f.usage('r', 7)]);
  let rows = await report({ ...f.opts, rollouts: [root] });
  assert.equal(rows[0].attribution.reason, 'conflicting-declarations');
  f.writeLedger([f.usage('r', 7), { ...f.usage('r', 7), input: 99 }]);
  await assert.rejects(report({ ...f.opts, rollouts: [root] }), /Conflicting ledger duplicates/);
  f.writeLedger([{ ...f.usage('r', 7), session_id: 'wrong' }]);
  rows = await report({ ...f.opts, rollouts: [root] });
  assert.equal(rows[0].attribution.state, 'ambiguous');
  assert.equal(binding([one], 'another-thread', at(7)).state, 'unknown');
});

test('CLI forbids backdating and malformed or missing rollout identity', async t => {
  const f = fixture(t), root = f.rollout('root');
  await assert.rejects(main(['declare', '--at', at(0)]), /Unknown option/);
  fs.writeFileSync(root, JSON.stringify({ type: 'session_meta', payload: { id: 'different' } }) + '\n');
  await assert.rejects(declare({ rollout: root, task: 'x', worktree: f.root, store: f.store, env: f.env }), /identity/);
  f.writeLedger([f.usage('missing', 7)]);
  const rows = await report({ ...f.opts, rollouts: [] });
  assert.equal(rows[0].attribution.reason, 'missing-rollout-evidence');
});
