// Synthetic test child only. No configuration, network, production or CLI API.
import { runSnapshot } from './b24-runner.mjs';
let serialized = '';
for await (const chunk of process.stdin) serialized += chunk;
const { point, ...input } = JSON.parse(serialized);
await runSnapshot({ ...input, key: Uint8Array.from(input.key), interrupt: async boundary => {
  if (boundary === point) {
    process.kill(process.pid, 'SIGKILL');
    await new Promise(() => {});
  }
} });
throw new Error('Synthetic termination point was not reached');
