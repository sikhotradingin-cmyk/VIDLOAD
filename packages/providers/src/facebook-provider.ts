import { parseSource } from '@vidload/media-core';
import {
  MediaError,
  type MediaFormat,
  type MediaProvider,
  type MediaResult,
  type NormalizedSource,
  type PermissionEvaluation,
  type ProviderHealth,
  type ProviderMetadata,
} from '@vidload/shared';

const BLOCKED_MESSAGE =
  'Facebook requires a verified official integration and account permissions. This local build does not access social media.';

const BLOCKED_REASON =
  'Blocked pending owner Facebook Page, Meta Business app, verified Page video read endpoint (video_reels is POST-only publishing; page/videos read & source access unverified), and live test.';

export function createFacebookProvider(): MediaProvider {
  const blockedError = () => new MediaError('INTEGRATION_BLOCKED', BLOCKED_MESSAGE, 422);

  return {
    platform: 'facebook',
    detect(input: unknown): boolean {
      try {
        return parseSource(input).platform === 'facebook';
      } catch {
        return false;
      }
    },
    normalize(input: unknown): NormalizedSource {
      const source = parseSource(input);
      if (source.platform !== 'facebook') {
        throw new MediaError('UNSUPPORTED_URL', 'Use a supported Facebook video or reel URL.');
      }
      return source;
    },
    evaluatePermission(): PermissionEvaluation {
      return {
        allowed: false,
        code: 'INTEGRATION_BLOCKED',
        status: 422,
        reason: BLOCKED_MESSAGE,
        requiredScopes: ['pages_show_list', 'pages_read_engagement'],
      };
    },
    async getMetadata(): Promise<ProviderMetadata> {
      throw blockedError();
    },
    listFormats(): MediaFormat[] {
      return [];
    },
    getPreview(): string {
      throw blockedError();
    },
    getDelivery(): MediaFormat {
      throw blockedError();
    },
    health(): ProviderHealth {
      return {
        platform: 'facebook',
        status: 'blocked',
        verified: false,
        reason: BLOCKED_REASON,
        checkedAt: new Date().toISOString(),
      };
    },
    async resolve(): Promise<MediaResult> {
      throw blockedError();
    },
  };
}
