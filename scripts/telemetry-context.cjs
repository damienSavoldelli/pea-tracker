// Local, opt-in enrichment of the native AIDD ledger. Never imports the global CLI.
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const { randomUUID } = require('node:crypto');
const { telemetryDir } = require('../.codex/hooks/aidd-telemetry/lib/telemetry-dir.cjs');
const { git, headOf } = require('../.codex/hooks/aidd-telemetry/lib/git.cjs');
const { decideConsent, parseConsentLog, identityFromStat } = require('../.codex/hooks/aidd-telemetry/lib/consent.cjs');

// Reuse native consent rules without the hook's consent-closing side effect.
function hasConsent(context, env) {
  if (env.AIDD_TELEMETRY === '0') return false;
  const file = path.join(telemetryDir({ env }), 'ledger', 'consents.jsonl');
  if (!fs.existsSync(file)) return false;
  const key = git(context.worktree, ['config', '--local', '--get', 'aidd.telemetry'], env);
  return decideConsent({ key: key.status === 0 ? key.stdout.trim() : null,
    log: parseConsentLog(fs.readFileSync(file, 'utf8')), realpath: context.common_dir,
    identity: identityFromStat(fs.statSync(context.common_dir, { bigint: true })) }).granted;
}

function requireText(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing ${label}`);
  return value;
}

function instant(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT.*Z$/.test(value) || !Number.isFinite(Date.parse(value))) {
    throw new Error('Invalid UTC timestamp');
  }
  return Date.parse(value);
}

async function* lines(file) {
  const stream = fs.createReadStream(file, { encoding: 'utf8' });
  const reader = readline.createInterface({ input: stream, crlfDelay: Infinity });
  try { for await (const line of reader) if (line.trim()) yield line; }
  finally { reader.close(); stream.destroy(); }
}

async function metadata(file) {
  for await (const line of lines(file)) {
    const row = JSON.parse(line);
    const meta = row.payload;
    if (row.type !== 'session_meta' || !meta || !meta.id || !path.basename(file).endsWith(`${meta.id}.jsonl`)) {
      throw new Error('Rollout identity does not match session_meta');
    }
    return meta;
  }
  throw new Error('Empty rollout');
}

function worktreeContext(cwd, env = process.env) {
  const worktree = fs.realpathSync(cwd);
  const read = (args) => {
    const result = git(worktree, args, env);
    if (result.status !== 0) throw new Error('Cannot verify declared Git worktree');
    return result.stdout.trim();
  };
  const root = fs.realpathSync(read(['rev-parse', '--show-toplevel']));
  if (root !== worktree) throw new Error('Declare the worktree root');
  return {
    worktree, branch: headOf(worktree, env).branch,
    git_dir: fs.realpathSync(read(['rev-parse', '--absolute-git-dir'])),
    common_dir: fs.realpathSync(path.resolve(worktree, read(['rev-parse', '--git-common-dir']))),
    head: read(['rev-parse', 'HEAD']),
  };
}

async function declare({ rollout, task, worktree, store, env = process.env, now = new Date() }) {
  const meta = await metadata(rollout);
  // Do not infer identity from cwd, the parent thread, or a caller-supplied label.
  if (!env.CODEX_THREAD_ID || env.CODEX_THREAD_ID !== meta.id) {
    throw new Error('CODEX_THREAD_ID must match the rollout session_meta.id');
  }
  const sessions = fs.realpathSync(path.join(env.CODEX_HOME || path.join(require('node:os').homedir(), '.codex'), 'sessions'));
  const realRollout = fs.realpathSync(rollout);
  if (!realRollout.startsWith(sessions + path.sep)) throw new Error('Rollout outside Codex sessions');
  const context = worktreeContext(worktree, env);
  if (!hasConsent(context, env)) throw new Error('Native AIDD consent required');
  const at = now.toISOString();
  if (instant(at) < instant(meta.timestamp)) throw new Error('Declaration predates session');
  const record = {
    version: 1, tool: 'codex', id: randomUUID(), at, thread_id: meta.id,
    observed: { cwd: meta.cwd ?? null, git_branch: meta.git?.branch ?? null, source: meta.source ?? null },
    declared: { task: requireText(task, 'task'), ...context },
  };
  fs.mkdirSync(path.dirname(store), { recursive: true, mode: 0o700 });
  // Exclusive lock fails explicitly instead of racing another declaration writer.
  const lock = fs.openSync(`${store}.lock`, 'wx', 0o600);
  try { fs.appendFileSync(store, JSON.stringify(record) + '\n', { mode: 0o600 }); }
  finally { fs.closeSync(lock); fs.unlinkSync(`${store}.lock`); }
  return record;
}

async function readDeclarations(file) {
  if (!fs.existsSync(file)) return [];
  const records = [];
  for await (const line of lines(file)) {
    const row = JSON.parse(line);
    if (row.version !== 1 || row.tool !== 'codex' || !row.id || !row.thread_id || !row.declared?.task ||
        !row.declared.worktree || !row.declared.git_dir || !row.declared.common_dir || !row.observed) {
      throw new Error('Invalid context declaration; attribution refused');
    }
    instant(row.at);
    records.push(row);
  }
  return records;
}

function binding(declarations, thread, at) {
  const applicable = declarations.filter(row => row.thread_id === thread && instant(row.at) <= instant(at));
  if (!applicable.length) return { state: 'unknown', reason: 'no-explicit-thread-declaration' };
  const latest = Math.max(...applicable.map(row => instant(row.at)));
  const candidates = applicable.filter(row => instant(row.at) === latest);
  const distinct = new Set(candidates.map(row => JSON.stringify(row.declared)));
  if (distinct.size !== 1) return { state: 'ambiguous', reason: 'conflicting-declarations' };
  const row = candidates[0];
  return { state: 'declared', at: row.at, context: row.declared };
}

async function evidence(rollouts, from, until) {
  const found = new Map();
  const sources = await Promise.all(rollouts.map(async file => ({ file, meta: await metadata(file) })));
  const metas = new Map();
  for (const { meta } of sources) {
    if (metas.has(meta.id) && JSON.stringify(metas.get(meta.id)) !== JSON.stringify(meta)) {
      throw new Error('Conflicting rollout metadata');
    }
    metas.set(meta.id, meta);
  }
  function rootOf(meta, visited = new Set()) {
    if (visited.has(meta.id)) return null;
    visited.add(meta.id);
    const parent = meta.source?.subagent?.thread_spawn?.parent_thread_id;
    if (!parent) return meta.source?.subagent ? null : meta.id;
    return metas.has(parent) ? rootOf(metas.get(parent), visited) : null;
  }
  for (const { file, meta } of sources) {
    let cwd = meta.cwd ?? null;
    for await (const line of lines(file)) {
      // Ignore message bodies, tools, prompts and other events without decoding them.
      if (!/^\{"(?:timestamp|type)"/.test(line) ||
          !/"type"\s*:\s*"(?:turn_context|token_usage_record)"/.test(line)) continue;
      const row = JSON.parse(line);
      if (row.type === 'turn_context') { cwd = row.payload?.cwd ?? meta.cwd ?? null; continue; }
      if (row.type !== 'token_usage_record' || instant(row.timestamp) < from || instant(row.timestamp) >= until) continue;
      const p = row.payload;
      if (!p?.response_id) throw new Error('Usage record without response identity');
      const spawn = meta.source?.subagent?.thread_spawn;
      const root = rootOf(meta);
      const identityValid = p.thread_id === meta.id && typeof p.session_id === 'string' &&
        (root ? p.session_id === root : Boolean(meta.source?.subagent && !spawn));
      const value = {
        thread_id: meta.id, session_id: p.session_id, at: row.timestamp,
        agent: spawn ? { kind: 'child', parent_thread_id: spawn.parent_thread_id, path: spawn.agent_path ?? null }
          : meta.source?.subagent ? { kind: 'subagent', source: meta.source.subagent }
            : { kind: 'main' },
        cwd, git_branch: meta.git?.branch ?? null,
        identity_valid: Boolean(identityValid), parent_chain_known: !spawn || root !== null,
      };
      const previous = found.get(p.response_id);
      if (previous && JSON.stringify(previous) !== JSON.stringify(value)) found.set(p.response_id, { conflict: true });
      else if (!previous) found.set(p.response_id, value);
    }
  }
  return found;
}

async function report({ ledger, rollouts, declarations, from, until }) {
  const start = instant(from), end = instant(until);
  if (start >= end) throw new Error('Empty or reversed interval');
  const facts = await evidence(rollouts, start, end);
  const bindings = await readDeclarations(declarations);
  const seen = new Map();
  for await (const line of lines(ledger)) {
    const row = JSON.parse(line);
    if (instant(row.at) < start || instant(row.at) >= end) continue;
    const key = `${row.tool}\0${requireText(row.key, 'ledger key')}`;
    if (seen.has(key) && JSON.stringify(seen.get(key)) !== JSON.stringify(row)) {
      throw new Error('Conflicting ledger duplicates; counting refused');
    }
    seen.set(key, row);
  }
  return [...seen.values()].map(row => {
    if (row.tool !== 'codex') return { ...row, attribution: { state: 'native', reason: 'non-codex-unchanged' } };
    const fact = facts.get(row.key);
    let attribution;
    if (!fact) attribution = { state: 'unknown', reason: 'missing-rollout-evidence' };
    else if (!fact.conflict && fact.parent_chain_known === false) {
      attribution = { state: 'unknown', reason: 'missing-parent-rollout-evidence' };
    } else if (fact.conflict || !fact.identity_valid || row.session_id !== fact.session_id || row.at !== fact.at) {
      attribution = { state: 'ambiguous', reason: 'conflicting-identity-or-usage-evidence' };
    } else attribution = binding(bindings, fact.thread_id, row.at);
    return { ...row, observed: { ledger: { cwd: row.cwd, git_branch: row.git_branch, agent: row.agent },
      rollout: fact ?? null }, attribution };
  });
}

async function main(args) {
  const command = args.shift(), options = {}, rollouts = [];
  const allowed = new Set(['rollout', 'task', 'worktree', 'store', 'ledger', 'from', 'until']);
  while (args.length) {
    const flag = args.shift();
    if (!flag.startsWith('--') || !allowed.has(flag.slice(2))) throw new Error(`Unknown option ${flag}`);
    const value = requireText(args.shift(), flag);
    if (value.startsWith('--')) throw new Error(`Missing ${flag}`);
    if (flag === '--rollout') rollouts.push(value);
    else if (options[flag.slice(2)] !== undefined) throw new Error(`Duplicate ${flag}`);
    else options[flag.slice(2)] = value;
  }
  const store = options.store || path.join(telemetryDir(), 'bindings', 'codex-contexts-v1.jsonl');
  if (command === 'declare') {
    if (rollouts.length !== 1) throw new Error('Declare requires exactly one --rollout');
    const result = await declare({ ...options, rollout: rollouts[0], store });
    console.log(JSON.stringify({ state: 'declared', thread_id: result.thread_id, at: result.at }));
  } else if (command === 'report') {
    requireText(options.ledger, '--ledger');
    const rows = await report({ ...options, rollouts, declarations: store });
    for (const row of rows) console.log(JSON.stringify(row));
  } else throw new Error('Expected declare or report');
}

module.exports = { metadata, worktreeContext, declare, binding, report, main };
if (require.main === module) main(process.argv.slice(2)).catch(error => {
  console.error(error.message); process.exitCode = 1;
});
