import { startFixtureSource } from '@vidload/providers/fixture-source';
import { createProviderRegistry } from '@vidload/providers';
import { createApp } from './app.js';
if (process.env.NODE_ENV === 'production') throw new Error('Part 1 API is local-only; production startup is prohibited.');
const fixture = await startFixtureSource(4001);
const registry = createProviderRegistry(fixture);
const app = createApp(registry.resolve, 30, registry.health);
try { await app.listen({ host: '127.0.0.1', port: Number(process.env.API_PORT ?? 4000) }); }
catch (error) { await fixture.close(); throw error; }
console.log('VIDLOAD local API: http://127.0.0.1:4000 | original media source: http://127.0.0.1:4001');
const close = async () => { await app.close(); await fixture.close(); process.exit(0); };
process.once('SIGINT', close); process.once('SIGTERM', close);
