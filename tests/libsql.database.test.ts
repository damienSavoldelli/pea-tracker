import { expect, it } from 'vitest';
import { batch, execute, first, statement } from '../src/adapters/libsql/database';
import { openLibsql } from './helpers/libsql.mjs';

it('uses native atomic batches, named row objects and affected-row metadata', async () => {
  const { client, close } = await openLibsql();
  try {
    await client.execute('CREATE TABLE synthetic_batch (id TEXT PRIMARY KEY, amount TEXT NOT NULL)');
    const results = await batch<{ id: string; amount: string }>(client, [
      statement('INSERT INTO synthetic_batch VALUES (?,?)', 'synthetic', '123.450000000001'),
      statement('SELECT id,amount FROM synthetic_batch'),
    ]);
    expect(results[0]?.rowsAffected).toBe(1);
    expect(results[1]?.rows).toEqual([{ id: 'synthetic', amount: '123.450000000001' }]);
    expect(await first(client, statement('SELECT * FROM synthetic_batch WHERE id=?', 'missing'))).toBeNull();
    expect((await execute(client, statement('UPDATE synthetic_batch SET amount=? WHERE id=?', '0', 'missing'))).rowsAffected).toBe(0);
    await expect(batch(client, [
      statement('INSERT INTO synthetic_batch VALUES (?,?)', 'rollback', '1'),
      statement('INSERT INTO synthetic_batch VALUES (?,?)', 'synthetic', '2'),
    ])).rejects.toThrow();
    expect(await first(client, statement('SELECT * FROM synthetic_batch WHERE id=?', 'rollback'))).toBeNull();
    expect((await batch(client, [statement('SELECT amount FROM synthetic_batch')], 'read'))[0]?.rows)
      .toEqual([{ amount: '123.450000000001' }]);
  } finally { await close(); }
});
