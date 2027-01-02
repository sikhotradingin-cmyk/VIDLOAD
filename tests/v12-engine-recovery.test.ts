import { readFile } from 'node:fs/promises';
import { describe, expect, it, vi } from 'vitest';
import { createCobaltBackedProvider, createCobaltClient } from '@vidload/providers';
import { parseSource } from '@vidload/media-core';

describe('V12 Phase 1 engine recovery regressions', () => {
  it('loads UMD @ffmpeg/core compatible with 814.ffmpeg.js importScripts() worker and revokes core/wasm Blob URLs', async () => {
    const workerSrc = await readFile('apps/web/public/vendor/ffmpeg/814.ffmpeg.js', 'utf8');
    expect(workerSrc).toContain('importScripts(');
    expect(workerSrc).toContain('/dist/umd/ffmpeg-core.js');

    const processorSrc = await readFile('apps/web/app/lib/client-processor.ts', 'utf8');
    expect(processorSrc).toContain('@ffmpeg/core@0.12.10/dist/umd');
    expect(processorSrc).not.toContain('@ffmpeg/core@0.12.10/dist/esm');
    expect(processorSrc).toContain('activeCoreBlobUrl');
    expect(processorSrc).toContain('activeWasmBlobUrl');
    expect(processorSrc).toContain('URL.revokeObjectURL(activeCoreBlobUrl)');
    expect(processorSrc).toContain('URL.revokeObjectURL(activeWasmBlobUrl)');
  });

  it('defaults local Fastify API stream links to same-origin /api and enables Cobalt direct-redirect optimization', async () => {
    const serverSrc = await readFile('apps/api/src/server.ts', 'utf8');
    expect(serverSrc).toContain("process.env.VIDLOAD_API_PUBLIC_BASE ?? '/api'");
    expect(serverSrc).toContain("const allowDirectRedirect = process.env.COBALT_DIRECT_REDIRECT !== 'false'");
    expect(serverSrc).toContain('allowDirectRedirect,');

    const devFullSrc = await readFile('scripts/dev-full.mjs', 'utf8');
    expect(devFullSrc).toContain("VIDLOAD_API_PUBLIC_BASE: envLocal.VIDLOAD_API_PUBLIC_BASE ?? '/api'");
    expect(devFullSrc).toContain("COBALT_DIRECT_REDIRECT: envLocal.COBALT_DIRECT_REDIRECT ?? 'true'");
  });

  it('reports accurate isTunnel flags for Cobalt local-processing responses when allowLocalProcessing is enabled', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 'local-processing',
          type: 'merge',
          service: 'instagram',
          tunnel: [
            'http://127.0.0.1:9000/tunnel?id=v1',
            'https://cdn.example.net/audio-direct.m4a',
          ],
          output: { type: 'video/mp4', filename: 'merged.mp4' },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );
    const client = createCobaltClient({ baseUrl: 'http://127.0.0.1:9000', fetchImpl: mockFetch as unknown as typeof fetch });
    const registerGrant = vi.fn().mockImplementation(input => ({
      id: 'g1',
      expiresAt: new Date(Date.now() + 90_000).toISOString(),
      previewUrl: `/api/v1/stream/g1?mode=preview&kind=${input.isCobaltTunnel ? 'tunnel' : 'direct'}`,
      downloadUrl: `/api/v1/stream/g1?mode=download&kind=${input.isCobaltTunnel ? 'tunnel' : 'direct'}`,
    }));

    const provider = createCobaltBackedProvider('instagram', client, registerGrant, { allowLocalProcessing: true });
    const result = await provider.resolve(parseSource('https://www.instagram.com/reel/abc123/'), true);

    expect(result.deliveryMode).toBe('client-processing');
    expect(result.localProcessing?.requiresTunnel).toBe(true);
    expect(result.localProcessing?.streams[0]?.isTunnel).toBe(true);
    expect(result.localProcessing?.streams[1]?.isTunnel).toBe(false);
    expect(registerGrant).toHaveBeenCalledTimes(1);
    expect(result.localProcessing?.streams[0]?.url).toContain('/api/v1/stream/g1');
    expect(result.localProcessing?.streams[1]?.url).toBe('https://cdn.example.net/audio-direct.m4a');
  });
});
