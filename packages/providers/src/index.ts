import { parseSource } from '@vidload/media-core';
import {
  MediaError,
  type MediaProvider,
  type MediaResult,
  type Platform,
  type ProviderHealth,
  type ResolveOptions,
} from '@vidload/shared';
import { type CobaltClient, createCobaltClient } from './cobalt-client.js';
import {
  type CobaltCacheMetrics,
  createCobaltBackedProvider,
  type GrantRegistrar,
  type GrantRegistration,
  type RegisteredGrant,
} from './cobalt-provider.js';
import { createFacebookProvider } from './facebook-provider.js';
import { createInstagramProvider } from './instagram-provider.js';
import {
  createOriginalMediaProvider,
  type FixtureSource,
  type ResolverOptions,
} from './original-provider.js';
import { createSnapchatProvider } from './snapchat-provider.js';

export {
  createCobaltBackedProvider,
  createCobaltClient,
  createFacebookProvider,
  createInstagramProvider,
  createOriginalMediaProvider,
  createSnapchatProvider,
};
export type {
  CobaltCacheMetrics,
  CobaltClient,
  FixtureSource,
  GrantRegistrar,
  GrantRegistration,
  RegisteredGrant,
  ResolverOptions,
};

const YOUTUBE_BLOCKED_MESSAGE =
  'YouTube downloading is unavailable. Use YouTube Studio or Google Takeout for your uploads.';

export type CobaltRegistryConfig = {
  client: CobaltClient;
  registerGrant: GrantRegistrar;
  enabledPlatforms: Platform[];
  cacheMetrics?: CobaltCacheMetrics;
  allowDirectRedirect?: boolean;
};

export function createProviderRegistry(
  fixture?: FixtureSource,
  options: ResolverOptions = { timeoutMs: 600, maxBytes: 2_000_000, cacheMs: 15000 },
  cobalt?: CobaltRegistryConfig,
) {
  const cobaltSet = new Set<Platform>(cobalt?.enabledPlatforms ?? []);
  const makePlatformProvider = (platform: Platform, fallback: () => MediaProvider): MediaProvider => {
    if (cobalt && cobaltSet.has(platform)) {
      return createCobaltBackedProvider(platform, cobalt.client, cobalt.registerGrant, {
        metrics: cobalt.cacheMetrics,
        allowDirectRedirect: cobalt.allowDirectRedirect,
      });
    }
    return fallback();
  };

  const providers: MediaProvider[] = [
    ...(fixture ? [createOriginalMediaProvider(fixture, options)] : []),
    makePlatformProvider('instagram', createInstagramProvider),
    makePlatformProvider('facebook', createFacebookProvider),
    makePlatformProvider('snapchat', createSnapchatProvider),
  ];

  if (cobalt && cobaltSet.has('youtube')) {
    providers.push(
      createCobaltBackedProvider('youtube', cobalt.client, cobalt.registerGrant, {
        metrics: cobalt.cacheMetrics,
        allowDirectRedirect: cobalt.allowDirectRedirect,
      }),
    );
  }

  const byPlatform = new Map<Platform, MediaProvider>(providers.map(provider => [provider.platform, provider]));

  const getProvider = (platform: Platform): MediaProvider | undefined => byPlatform.get(platform);

  const health = (): ProviderHealth[] => {
    const list = providers.map(provider => provider.health());
    if (!byPlatform.has('youtube')) {
      list.push({
        platform: 'youtube',
        status: 'unsupported',
        verified: false,
        reason: 'Arbitrary downloading is unsupported by YouTube Data API. Official creator exports use YouTube Studio or Google Takeout.',
        checkedAt: new Date().toISOString(),
      });
    }
    return list;
  };

  const resolve = async (
    input: unknown,
    permissionConfirmed: unknown,
    resolveOptions?: ResolveOptions,
  ): Promise<MediaResult> => {
    const source = parseSource(input);
    const provider = byPlatform.get(source.platform);
    if (!provider) {
      throw new MediaError('INTEGRATION_BLOCKED', YOUTUBE_BLOCKED_MESSAGE, 422);
    }
    return provider.resolve(source, permissionConfirmed, resolveOptions);
  };

  return { providers, getProvider, health, resolve };
}

export function createResolver(
  fixture: FixtureSource,
  options: ResolverOptions = { timeoutMs: 600, maxBytes: 2_000_000, cacheMs: 15000 },
) {
  return createProviderRegistry(fixture, options).resolve;
}
