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
  'Snapchat requires a verified official integration and Snap Public Profile API allowlist approval. For your own Memories, use Snapchat My Data at accounts.snapchat.com.';

const BLOCKED_REASON =
  'Blocked pending Snapchat Business Manager OAuth app, Public Profile API allowlist approval, and live authorized read test. Login Kit does not grant media file access.';

export function createSnapchatProvider(): MediaProvider {
  const blockedError = () => new MediaError('INTEGRATION_BLOCKED', BLOCKED_MESSAGE, 422);

  return {
    platform: 'snapchat',
    detect(input: unknown): boolean {
      try {
        return parseSource(input).platform === 'snapchat';
      } catch {
        return false;
      }
    },
    normalize(input: unknown): NormalizedSource {
      const source = parseSource(input);
      if (source.platform !== 'snapchat') {
        throw new MediaError('UNSUPPORTED_URL', 'Use a supported Snapchat Spotlight or Public Story URL.');
      }
      return source;
    },
    evaluatePermission(): PermissionEvaluation {
      return {
        allowed: false,
        code: 'INTEGRATION_BLOCKED',
        status: 422,
        reason: BLOCKED_MESSAGE,
        requiredScopes: ['snapchat-profile-api'],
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
        platform: 'snapchat',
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
