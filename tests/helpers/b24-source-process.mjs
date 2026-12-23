// Native process harness only; the fixed local D1 binding stays in the parent.
import { fork } from 'node:child_process';
import { readFile, appendFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function sourceProcess(db, directory, action, point) {
  return new Promise((resolve, reject) => {
    const child = fork(fileURLToPath(new URL('./b24-source-process-child.mjs', import.meta.url)), [],
      { stdio: ['ignore', 'pipe', 'pipe', 'ipc'] });
    let stdout = '', stderr = '', timedOut = false;
    const timeout = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, 25000);
    child.stdout.on('data', data => { stdout += data; });
    child.stderr.on('data', data => { stderr += data; });
    // RPC adapter for this synthetic child only. No listener, URL or cloud API.
    child.on('message', async request => {
      if (request.kind !== 'read' && request.kind !== 'batch') return;
      try {
        const statements = request.statements.map(({ sql, args }) => db.prepare(sql).bind(...args));
        const results = request.kind === 'read' ? [await statements[0].all()] : await db.batch(statements);
        if (child.connected) child.send({ id: request.id, results: results.map(result => result.results) }, () => {});
      } catch (error) {
        if (child.connected) child.send({ id: request.id, error: error.message }, () => {});
      }
    });
    child.once('error', error => { clearTimeout(timeout); reject(error); });
    child.once('close', async (code, signal) => {
      clearTimeout(timeout);
      try {
        if (timedOut) throw new Error('Synthetic source child watchdog expired');
        if (point) {
          const boundary = JSON.parse(await readFile(join(directory, 'interrupted.json'), 'utf8'));
          if (signal !== 'SIGKILL' || boundary.pid !== child.pid || boundary.point !== point) throw new Error('Expected process interruption not observed');
          resolve({ pid: child.pid, signal, point });
        } else {
          if (code !== 0 || signal) throw new Error(`Synthetic source child failed: ${stderr}`);
          resolve(JSON.parse(stdout.trim()));
        }
      } catch (error) { reject(error); }
    });
    child.send({ directory, action, point });
  });
}

export async function damageCapture(directory, name) {
  if (!/^capture-[0-9]+\.sql$/.test(name)) throw new Error('Unexpected synthetic artifact');
  await appendFile(join(directory, name), '\nINVALID SYNTHETIC SQL;\n');
}
