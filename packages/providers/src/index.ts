import { parseSource } from '@vidload/media-core';
import {
  MediaError,
  type MediaProvider,
  type MediaResult,
  type Platform,
  type ProviderHealth,
} from '@vidload/shared';
import { createFacebookProvider } from './facebook-provider.js';
import { createInstagramProvider } from './instagram-provider.js';
import {
  createOriginalMediaProvider,
  type FixtureSource,
  type ResolverOptions,
} from './original-provider.js';
import { createSnapchatProvider } from './snapchat-provider.js';

export {
  createFacebookProvider,
  createInstagramProvider,
  createOriginalMediaProvider,
  createSnapchatProvider,
};
export type { FixtureSource, ResolverOptions };

const YOUTUBE_BLOCKED_MESSAGE =
  'YouTube downloading is unavailable. Use YouTube Studio or Google Takeout for your uploads.';

export function createProviderRegistry(
  fixture: FixtureSource,
  options: ResolverOptions = { timeoutMs: 600, maxBytes: 2_000_000, cacheMs: 15000 },
) {
  const providers: MediaProvider[] = [
    createOriginalMediaProvider(fixture, options),
    createInstagramProvider(),
    createFacebookProvider(),
    createSnapchatProvider(),
  ];
  const byPlatform = new Map<Platform, MediaProvider>(providers.map(provider => [provider.platform, provider]));

  const getProvider = (platform: Platform): MediaProvider | undefined => byPlatform.get(platform);

  const health = (): ProviderHealth[] => [
    ...providers.map(provider => provider.health()),
    {
      platform: 'youtube',
      status: 'unsupported',
      verified: false,
      reason: 'Arbitrary downloading is unsupported by YouTube Data API. Official creator exports use YouTube Studio or Google Takeout.',
      checkedAt: new Date().toISOString(),
    },
  ];

  const resolve = async (input: unknown, permissionConfirmed: unknown): Promise<MediaResult> => {
    const source = parseSource(input);
    const provider = byPlatform.get(source.platform);
    if (!provider) {
      throw new MediaError('INTEGRATION_BLOCKED', YOUTUBE_BLOCKED_MESSAGE, 422);
    }
    return provider.resolve(source, permissionConfirmed);
  };

  return { providers, getProvider, health, resolve };
}

export function createResolver(
  fixture: FixtureSource,
  options: ResolverOptions = { timeoutMs: 600, maxBytes: 2_000_000, cacheMs: 15000 },
) {
  return createProviderRegistry(fixture, options).resolve;
}
