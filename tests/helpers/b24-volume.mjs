import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { projectRoot } from './d1-local.mjs';

export async function measureVolume(days) {
  if (![1, 5, 22].includes(days)) throw new Error('Unsupported bounded volume');
  const { stdout } = await promisify(execFile)(process.execPath,
    ['--max-old-space-size=1024', fileURLToPath(new URL('./b24-volume-child.mjs', import.meta.url)), String(days)],
    { cwd: projectRoot, timeout: 175000, maxBuffer: 1024 * 1024,
      env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
  const rows = stdout.trim().split('\n').filter(line => line.startsWith('{'));
  if (rows.length !== 1) throw new Error('Incomplete volume measurement');
  return JSON.parse(rows[0]);
}
