import { createClient } from '@libsql/client';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Synthetic, test-owned local file only; migrations reuse the B2.1 qualified SQL. */
export async function openLibsql() {
  const directory = await mkdtemp(join(tmpdir(), 'pea-b22-'));
  const client = createClient({ url: pathToFileURL(join(directory, 'synthetic.db')).href, intMode: 'number' });
  const close = async () => { client.close(); await rm(directory, { recursive: true, force: true }); };
  try {
    await client.execute('PRAGMA foreign_keys=ON');
    if ((await client.execute('PRAGMA foreign_keys')).rows[0]?.foreign_keys !== 1) throw new Error('Foreign keys required');
    const root = new URL('../../migrations/', import.meta.url);
    const files = (await readdir(root)).filter(name => /^000[1-9]_.*\.sql$/.test(name)).sort();
    for (const name of files) {
      const tx = await client.transaction('write');
      try { await tx.executeMultiple(await readFile(new URL(name, root), 'utf8')); await tx.commit(); }
      catch (error) { await tx.rollback(); throw error; }
      finally { tx.close(); }
    }
    return { client, close };
  } catch (error) { await close(); throw error; }
}
