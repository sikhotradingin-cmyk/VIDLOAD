const targets = [
  { name: 'Next.js Web', url: `http://127.0.0.1:${process.env.WEB_PORT ?? 3000}/` },
  { name: 'Fastify API Health', url: `http://127.0.0.1:${process.env.API_PORT ?? 4000}/health` },
  { name: 'Fastify Diagnostics', url: `http://127.0.0.1:${process.env.API_PORT ?? 4000}/health/diagnostics` },
  { name: 'Cobalt Engine', url: process.env.COBALT_URL ?? 'http://127.0.0.1:9000/' },
];

let failures = 0;
for (const target of targets) {
  const start = performance.now();
  try {
    const res = await fetch(target.url, { signal: AbortSignal.timeout(4000) });
    const ms = Math.round((performance.now() - start) * 100) / 100;
    const ok = res.ok;
    if (!ok) failures++;
    let detail = '';
    if (target.name !== 'Next.js Web' && ok) {
      const json = await res.json();
      if (target.name === 'Cobalt Engine') {
        detail = `version=${json.cobalt?.version ?? '?'} services=${json.cobalt?.services?.length ?? 0} commit=${json.git?.commit?.slice(0, 7) ?? '?'}`;
      } else if (target.name === 'Fastify API Health') {
        detail = `mode=${json.mode ?? '?'} cobaltReachable=${json.cobalt?.reachable ?? false}`;
      } else {
        detail = `requests=${json.api?.requestsTotal ?? 0} cacheHits=${json.cache?.cacheHits ?? 0} streamBytes=${json.delivery?.streamBytesTotal ?? 0}`;
      }
    }
    console.log(`[${ok ? 'OK' : 'FAIL'}] ${target.name} (${target.url}) HTTP ${res.status} (${ms} ms) ${detail}`.trim());
  } catch (error) {
    failures++;
    console.log(`[DOWN] ${target.name} (${target.url}) ${error instanceof Error ? error.message : 'unreachable'}`);
  }
}

process.exitCode = failures ? 1 : 0;
