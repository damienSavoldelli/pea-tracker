import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { FinancialAccessAuthenticator } from '../src/adapters/auth/financial-access';
import { MemoryInstrumentRepository } from '../src/adapters/memory/instruments';
import { ApplicationError } from '../src/application/errors';
import { InstrumentService } from '../src/application/instruments';
import { accessConfig, accessFixture } from './helpers/access-fixtures';

describe('MCP security boundaries — synthetic, in-process only', () => {
  const fakeSecret = 'SYNTHETIC_SECRET_BOUNDARY_NOT_A_CREDENTIAL';

  it.each([
    ['unexpected exception', () => new Error(fakeSecret)],
    ['application error details', () => new ApplicationError(500, 'internal_error', [fakeSecret])],
  ] as const)('does not disclose a fake secret from %s in MCP responses or console output', async (_name, failure) => {
    const repository = new MemoryInstrumentRepository();
    const list = vi.spyOn(repository, 'list').mockRejectedValue(failure());
    const logs = (['log', 'info', 'warn', 'error', 'debug'] as const)
      .map(method => vi.spyOn(console, method).mockImplementation(() => {}));
    const app = createApp({ mcp: {
      service: new InstrumentService(repository),
      authenticate: async () => ({ subject: 'synthetic-owner', permissions: ['instruments:read'] }),
      challenge: () => 'Bearer',
    } });
    const responses: string[] = [];
    const client = new Client({ name: 'synthetic-boundary-test', version: '1' });
    try {
      await client.connect(new StreamableHTTPClientTransport(new URL('https://synthetic.example.invalid/mcp'), {
        fetch: async (url, init) => {
          const response = await app.fetch(new Request(url, init));
          responses.push(await response.clone().text());
          return response;
        },
      }));
      const result = await client.callTool({ name: 'list_instruments', arguments: {} });
      expect(list).toHaveBeenCalledOnce();
      expect(result).toEqual({ isError: true, content: [{ type: 'text', text: 'internal_error' }] });
    } finally {
      try {
        await client.close();
        expect(responses.length).toBeGreaterThan(0);
        expect(responses.join('\n')).not.toContain(fakeSecret);
        for (const log of logs) {
          // Inspect each argument: JSON.stringify(Error) alone would hide its message/stack.
          for (const args of log.mock.calls) for (const value of args) {
            expect(String(value)).not.toContain(fakeSecret);
            expect(JSON.stringify(value)).not.toContain(fakeSecret);
          }
        }
      } finally {
        list.mockRestore();
        for (const log of logs) log.mockRestore();
      }
    }
  });

  it('does not grant financial privileges from signed client claims on either channel', async () => {
    const auth = await accessFixture();
    const config = { ...accessConfig, browserAudience: 'b'.repeat(64), internalSubject: 'synthetic-owner',
      financialWritesEnabled: false };
    const access = new FinancialAccessAuthenticator(config, { fetch: auth.keys });
    // The signature and owner are valid; the attempted privilege increase is in claims only.
    const claimedPrivileges = { scope: 'portfolio:write portfolio:approve portfolio:admin quotes:ingest',
      permissions: ['portfolio:write', 'portfolio:approve', 'portfolio:admin', 'quotes:ingest'],
      approved: true, financialWritesEnabled: true };
    const request = auth.request(await auth.token(claimedPrivileges));
    expect((await access.authenticateMcp(request)).permissions)
      .toEqual(['instruments:read', 'quotes:read', 'portfolio:read']);
    await expect(access.authenticateBrowser(request)).rejects.toMatchObject({ code: 'financial_writes_disabled' });

    const enabled = new FinancialAccessAuthenticator({ ...config, financialWritesEnabled: true }, { fetch: auth.keys });
    expect((await enabled.authenticateMcp(request)).permissions)
      .toEqual(['instruments:read', 'quotes:read', 'portfolio:read', 'portfolio:write']);
    const browser = auth.request(await auth.token({ ...claimedPrivileges, aud: [config.browserAudience] }));
    expect((await enabled.authenticateBrowser(browser)).permissions).toEqual(['portfolio:read', 'portfolio:approve']);
  });
});
