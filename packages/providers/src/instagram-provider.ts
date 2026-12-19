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
  'Instagram requires a verified official integration and account permissions. This local build does not access social media.';

const BLOCKED_REASON =
  'Blocked pending owner Meta Business app, Instagram professional test account, instagram_business_basic grant, and live owner-lab verification.';

export function createInstagramProvider(): MediaProvider {
  const blockedError = () => new MediaError('INTEGRATION_BLOCKED', BLOCKED_MESSAGE, 422);

  return {
    platform: 'instagram',
    detect(input: unknown): boolean {
      try {
        return parseSource(input).platform === 'instagram';
      } catch {
        return false;
      }
    },
    normalize(input: unknown): NormalizedSource {
      const source = parseSource(input);
      if (source.platform !== 'instagram') {
        throw new MediaError('UNSUPPORTED_URL', 'Use a valid Instagram media URL.');
      }
      return source;
    },
    evaluatePermission(): PermissionEvaluation {
      return {
        allowed: false,
        code: 'INTEGRATION_BLOCKED',
        status: 422,
        reason: BLOCKED_MESSAGE,
        requiredScopes: ['instagram_business_basic'],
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
        platform: 'instagram',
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
