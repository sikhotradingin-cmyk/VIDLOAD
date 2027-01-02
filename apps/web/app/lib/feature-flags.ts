import type { FeatureFlags } from '@vidload/shared';

export function getServerFeatureFlags(env: Record<string, string | undefined> = process.env): FeatureFlags {
  return {
    directDownloadEnabled: env.DIRECT_DOWNLOAD_ENABLED !== 'false',
    clientProcessingEnabled: env.CLIENT_PROCESSING_ENABLED !== 'false',
    serverProcessingEnabled: env.SERVER_PROCESSING_ENABLED === 'true',
    paidApiEnabled: env.PAID_API_ENABLED === 'true',
    mediaProxyEnabled: env.MEDIA_PROXY_ENABLED === 'true',
  };
}

export function getClientFeatureFlags(): FeatureFlags {
  return {
    directDownloadEnabled: process.env.NEXT_PUBLIC_DIRECT_DOWNLOAD_ENABLED !== 'false',
    clientProcessingEnabled: process.env.NEXT_PUBLIC_CLIENT_PROCESSING_ENABLED !== 'false',
    serverProcessingEnabled: process.env.NEXT_PUBLIC_SERVER_PROCESSING_ENABLED === 'true',
    paidApiEnabled: process.env.NEXT_PUBLIC_PAID_API_ENABLED === 'true',
    mediaProxyEnabled: process.env.NEXT_PUBLIC_MEDIA_PROXY_ENABLED === 'true',
  };
}
