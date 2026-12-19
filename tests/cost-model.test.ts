import { expect,it } from 'vitest';
import { calculateCosts } from '../scripts/lib/costs.js';
const base={requests:10000,paidShare:0,directShare:1,delivery:'r2' as const,successRate:.95,retryRate:0,cacheHitRate:0};
it('does not invent a provider minimum, processing or storage bill for fully direct official access',()=>{
  const r=calculateCosts(base);expect(r.totalUSD).toBe(17);expect(r.providerMinimumGapUSD).toBe(0);expect(r.workerUSD).toBe(0);expect(r.r2Writes).toBe(0);expect(r.awsInboundGB).toBe(0);
});
it('accounts for retry units and both data-transfer directions without charging AWS ingress',()=>{
  const r=calculateCosts({...base,paidShare:1,directShare:0,retryRate:.1});
  expect(r.paidAttempts).toBe(10000);expect(r.retryAttempts).toBe(1000);expect(r.providerBaseUSD).toBeCloseTo(23);expect(r.providerRetryUSD).toBeCloseTo(2.3);
  expect(r.awsInboundGB).toBe(190);expect(r.awsInboundUSD).toBe(0);expect(r.awsToR2GB).toBe(190);expect(r.awsTransferUSD).toBeCloseTo(8.109);
});
it('keeps delivery routing and transformation separate, and exposes incompatible processing shares',()=>{
  const r=calculateCosts({...base,directShare:.9});expect(r.processingShare).toBeCloseTo(.1);
  const proxy=calculateCosts({...base,directShare:0,delivery:'aws-proxy'});expect(proxy.r2StorageUSD).toBe(0);expect(proxy.awsMediaToBrowserGB).toBe(190);
});
it('includes cache and monitoring allowances and a success denominator',()=>{
  const r=calculateCosts({...base,requests:1000000});expect(r.cacheUSD).toBe(50);expect(r.monitoringUSD).toBe(30);expect(r.successes).toBe(950000);expect(r.costPerAssumedSuccessUSD).toBeCloseTo(r.totalUSD/950000);expect(r.liveCapabilityVerified).toBe(false);
});
it('rejects zero success and impossible input values',()=>{
  for(const input of [{...base,successRate:0},{...base,paidShare:2},{...base,directShare:NaN},{...base,requests:-1}])expect(()=>calculateCosts(input)).toThrow();
});
