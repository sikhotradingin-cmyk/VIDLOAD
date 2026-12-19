import { describe, expect, it, vi } from 'vitest';
import { createInstagramLabReader, loadInstagramLabConfig, readOwnedInstagramAsset, unwrapObject, type InstagramLabConfig } from '@vidload/providers/instagram-feasibility';
const env={INSTAGRAM_ACCESS_TOKEN:'unit-test-only-token', INSTAGRAM_EXPECTED_USER_ID:'123',INSTAGRAM_TEST_MEDIA_ID:'456',INSTAGRAM_API_VERSION:'v27.0',INSTAGRAM_GRANTED_SCOPES:'instagram_business_basic',INSTAGRAM_ALLOWED_MEDIA_HOSTS:'scontent-test.cdninstagram.com',VIDLOAD_TEST_ASSET_RIGHTS_CONFIRMED:'true',VIDLOAD_PLATFORM_TERMS_REVIEWED:'true'};
const config:InstagramLabConfig=loadInstagramLabConfig(env);
const goodMedia={id:'456',owner:{id:'123'},media_type:'VIDEO',media_url:'https://scontent-test.cdninstagram.com/original.mp4?sig=private-unit-test'};
describe('Instagram lab preparation — SIMULATED contract/security tests, NOT a live integration',()=>{
  it.each(Object.keys(env))('fails closed when %s is absent',key=>{const copy:NodeJS.ProcessEnv={...env};delete copy[key];expect(()=>loadInstagramLabConfig(copy)).toThrow();});
  it.each(['instagram_basic','instagram_business_basic,instagram_business_manage_messages','instagram_business_basic,instagram_business_basic'])('rejects wrong/unnecessary scopes %s',scopes=>expect(()=>loadInstagramLabConfig({...env,INSTAGRAM_GRANTED_SCOPES:scopes})).toThrow('MINIMUM_SCOPE_REVIEW_REQUIRED'));
  it.each(['*.cdninstagram.com','scontent-test.cdninstagram.com.evil.example','127.0.0.1','scontent-..cdninstagram.com','scontent-test.cdninstagram.com:443'])('requires exact reviewed Meta host %s',host=>expect(()=>loadInstagramLabConfig({...env,INSTAGRAM_ALLOWED_MEDIA_HOSTS:host})).toThrow());
  it('checks current Instagram Login fields and account before requesting an owned asset',async()=>{
    const read=vi.fn().mockResolvedValueOnce({user_id:'123'}).mockResolvedValueOnce(goodMedia);
    const asset=await readOwnedInstagramAsset(config,read);
    expect(asset.metadataCalls).toBe(2);expect(asset.scopeVerification).toBe('operator-dashboard-attestation');
    expect(read.mock.calls[1][1]).not.toContain('media_product_type');expect(read.mock.calls[1][1]).not.toContain('caption');
  });
  it('does not retrieve another account asset after identity mismatch',async()=>{
    const read=vi.fn().mockResolvedValue({user_id:'999'});
    await expect(readOwnedInstagramAsset(config,read)).rejects.toThrow('ACCOUNT_GRANT_MISMATCH');expect(read).toHaveBeenCalledTimes(1);
  });
  it.each([
    [{...goodMedia,owner:{id:'999'}},'ASSET_OWNER_MISMATCH'],
    [{...goodMedia,id:'999'},'ASSET_OWNER_MISMATCH'],
    [{...goodMedia,media_type:'CAROUSEL_ALBUM'},'MEDIA_TYPE_NOT_VALIDATED'],
    [{...goodMedia,media_url:undefined},'MEDIA_DELIVERY_RESTRICTED'],
    [{...goodMedia,media_url:'http://127.0.0.1/private'},'UNSAFE_MEDIA_DESTINATION'],
    [{...goodMedia,media_url:'https://scontent-test.cdninstagram.com.evil.example/a'},'UNSAFE_MEDIA_DESTINATION'],
    [{...goodMedia,media_url:'https://user:pass@scontent-test.cdninstagram.com/a'},'UNSAFE_MEDIA_DESTINATION']
  ])('rejects restricted/mismatched response without a fallback',async(media,code)=>{
    const read=vi.fn().mockResolvedValueOnce({user_id:'123'}).mockResolvedValueOnce(media);
    await expect(readOwnedInstagramAsset(config,read)).rejects.toThrow(String(code));expect(read).toHaveBeenCalledTimes(2);
  });
  it('accepts the single-item response wrapper but rejects ambiguous envelopes',()=>{
    expect(unwrapObject({data:[{user_id:'123'}]})).toEqual({user_id:'123'});
    for(const value of [null,[],{data:[]},{data:[{},{}]},{data:'wrong'}])expect(()=>unwrapObject(value)).toThrow();
  });
  it.each([[190,400,'TOKEN_EXPIRED_OR_INVALID'],[10,403,'PLATFORM_PERMISSION_DENIED'],[613,429,'PLATFORM_RATE_LIMITED'],[0,503,'PLATFORM_UNAVAILABLE']])('redacts simulated API errors, including echoed tokens',async(code,status,message)=>{
    const transport=vi.fn().mockResolvedValue({bytes:Buffer.from(JSON.stringify({error:{code,message:`secret=${config.token}`}})),mime:'application/json',status,finalUrl:'https://graph.instagram.com/'});
    const reader=createInstagramLabReader(config,transport);
    await expect(reader('me','user_id')).rejects.toMatchObject({message:String(message)});
    const [url,policy]=transport.mock.calls[0];expect(url).not.toContain(config.token);expect(policy.authorization).toBe(`Bearer ${config.token}`);expect(policy.maxRedirects).toBe(0);
  });
  it('does not call a transport for an unregistered API resource',async()=>{
    const transport=vi.fn();await expect(createInstagramLabReader(config,transport)('999','user_id')).rejects.toThrow('UNREGISTERED_API_RESOURCE');expect(transport).not.toHaveBeenCalled();
  });
});
