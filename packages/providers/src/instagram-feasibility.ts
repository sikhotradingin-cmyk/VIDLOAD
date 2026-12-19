/** Credential-gated, read-only owner lab. NOT a verified public provider adapter. */
import { safeRead } from '@vidload/media-core';
export class IntegrationGateError extends Error {
  constructor(public code: string) { super(code); }
}
export type InstagramLabConfig = {
  token: string; accountId: string; mediaId: string; apiVersion: string; scopes: string[]; cdnHosts: string[];
};
export function loadInstagramLabConfig(env: NodeJS.ProcessEnv): InstagramLabConfig {
  const required = ['INSTAGRAM_ACCESS_TOKEN','INSTAGRAM_EXPECTED_USER_ID','INSTAGRAM_TEST_MEDIA_ID','INSTAGRAM_API_VERSION','INSTAGRAM_GRANTED_SCOPES','INSTAGRAM_ALLOWED_MEDIA_HOSTS'];
  if (required.some(k=>!env[k]?.trim())) throw new IntegrationGateError('OWNER_CONFIGURATION_MISSING');
  if (env.VIDLOAD_TEST_ASSET_RIGHTS_CONFIRMED !== 'true' || env.VIDLOAD_PLATFORM_TERMS_REVIEWED !== 'true') throw new IntegrationGateError('OWNER_RIGHTS_REVIEW_REQUIRED');
  if (!/^\d{1,32}$/.test(env.INSTAGRAM_EXPECTED_USER_ID!) || !/^\d{1,32}$/.test(env.INSTAGRAM_TEST_MEDIA_ID!)) throw new IntegrationGateError('INVALID_ASSET_IDENTIFIER');
  if (!/^v\d{1,3}\.0$/.test(env.INSTAGRAM_API_VERSION!)) throw new IntegrationGateError('EXPLICIT_API_VERSION_REQUIRED');
  const scopes=env.INSTAGRAM_GRANTED_SCOPES!.split(',').map(x=>x.trim());
  if (scopes.length !== 1 || scopes[0] !== 'instagram_business_basic') throw new IntegrationGateError('MINIMUM_SCOPE_REVIEW_REQUIRED');
  const cdnHosts=env.INSTAGRAM_ALLOWED_MEDIA_HOSTS!.split(',').map(x=>x.trim());
  if (!cdnHosts.length || cdnHosts.length>8 || cdnHosts.some(x=>!/^scontent-[a-z0-9.-]+\.(cdninstagram\.com|fbcdn\.net)$/.test(x) || x.includes('..'))) throw new IntegrationGateError('EXACT_META_CDN_HOSTS_REQUIRED');
  if (/\s/.test(env.INSTAGRAM_ACCESS_TOKEN!) || env.INSTAGRAM_ACCESS_TOKEN!.length>4096) throw new IntegrationGateError('INVALID_TOKEN_CONFIGURATION');
  return { token:env.INSTAGRAM_ACCESS_TOKEN!, accountId:env.INSTAGRAM_EXPECTED_USER_ID!, mediaId:env.INSTAGRAM_TEST_MEDIA_ID!, apiVersion:env.INSTAGRAM_API_VERSION!, scopes, cdnHosts };
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value!=='object' || Array.isArray(value)) throw new IntegrationGateError('INVALID_PLATFORM_RESPONSE');
  return value as Record<string, unknown>;
}
export function unwrapObject(value: unknown): Record<string, unknown> {
  const root=record(value);
  if (!('data' in root)) return root;
  if (!Array.isArray(root.data) || root.data.length!==1) throw new IntegrationGateError('INVALID_PLATFORM_RESPONSE');
  return record(root.data[0]);
}
export type LabJsonReader = (path: string, fields: string) => Promise<unknown>;
export function createInstagramLabReader(config: InstagramLabConfig, transport: typeof safeRead = safeRead): LabJsonReader {
  return async (path, fields) => {
    if (path!=='me' && path!==config.mediaId) throw new IntegrationGateError('UNREGISTERED_API_RESOURCE');
    const url=new URL(`https://graph.instagram.com/${config.apiVersion}/${path}`); url.searchParams.set('fields',fields);
    const response=await transport(url.toString(), { allowedHosts:['graph.instagram.com'], maxBytes:65536, timeoutMs:10000, maxRedirects:0, authorization:`Bearer ${config.token}`, accept:'application/json', readHttpErrors:true });
    if (response.mime!=='application/json') throw new IntegrationGateError('INVALID_PLATFORM_RESPONSE');
    let value: unknown; try { value=JSON.parse(response.bytes.toString('utf8')); } catch { throw new IntegrationGateError('INVALID_PLATFORM_RESPONSE'); }
    const root=record(value);
    if (root.error || response.status!==200) {
      const error=root.error && typeof root.error==='object' ? root.error as Record<string,unknown> : {};
      const code=error.code;
      throw new IntegrationGateError(code===190 ? 'TOKEN_EXPIRED_OR_INVALID' : [4,17,32,613].includes(Number(code)) || response.status===429 ? 'PLATFORM_RATE_LIMITED' : [10,200].includes(Number(code)) || response.status===403 ? 'PLATFORM_PERMISSION_DENIED' : response.status>=500 ? 'PLATFORM_UNAVAILABLE' : 'PLATFORM_RESOURCE_UNAVAILABLE');
    }
    return value;
  };
}
export async function readOwnedInstagramAsset(config: InstagramLabConfig, read: LabJsonReader) {
  const me=unwrapObject(await read('me','user_id'));
  if (String(me.user_id)!==config.accountId) throw new IntegrationGateError('ACCOUNT_GRANT_MISMATCH');
  // media_product_type is Facebook-Login-only; do not request it on Instagram Login.
  const media=unwrapObject(await read(config.mediaId,'id,media_type,media_url,owner'));
  if (String(media.id)!==config.mediaId || String(record(media.owner).id)!==config.accountId) throw new IntegrationGateError('ASSET_OWNER_MISMATCH');
  if (media.media_type!=='VIDEO' && media.media_type!=='IMAGE') throw new IntegrationGateError('MEDIA_TYPE_NOT_VALIDATED');
  // Omission is a restriction, never a reason to extract/reconstruct another URL.
  if (typeof media.media_url!=='string' || !media.media_url) throw new IntegrationGateError('MEDIA_DELIVERY_RESTRICTED');
  let delivery: URL; try { delivery=new URL(media.media_url); } catch { throw new IntegrationGateError('UNSAFE_MEDIA_DESTINATION'); }
  if (delivery.protocol!=='https:' || delivery.username || delivery.password || delivery.port || delivery.hash || !config.cdnHosts.includes(delivery.hostname)) throw new IntegrationGateError('UNSAFE_MEDIA_DESTINATION');
  return { deliveryUrl:delivery.toString(), mediaType:media.media_type as 'VIDEO'|'IMAGE', metadataCalls:2, scopeVerification:'operator-dashboard-attestation' as const };
}
