export type CostInputs={ requests:number; paidShare:number; directShare:number; delivery:'r2'|'aws-proxy'; successRate:number; retryRate:number; cacheHitRate:number };
export const priceReferences={ providerPerUnit:0.0023, providerMinimum:19, vcpuHour:0.04048, ramGBHour:0.004445, awsEgressGB:0.09, awsFreeEgressGB:100,
  r2GBMonth:0.0185, r2ClassAMillion:4.5, r2ClassBMillion:0.36 };
export function calculateCosts(input:CostInputs){
  if (!Number.isSafeInteger(input.requests)||input.requests<=0||![input.paidShare,input.directShare,input.successRate,input.retryRate,input.cacheHitRate].every(x=>Number.isFinite(x)&&x>=0&&x<=1)||input.successRate===0)throw new Error('Invalid scenario inputs');
  const p=priceReferences, n=input.requests;
  const tier=n<=10000?0:n<=100000?1:n<=1000000?2:3;
  const successes=n*input.successRate, cacheMisses=n*(1-input.cacheHitRate);
  const paidAttempts=cacheMisses*input.paidShare, retryAttempts=paidAttempts*input.retryRate;
  const providerBaseUSD=paidAttempts*p.providerPerUnit, providerRetryUSD=retryAttempts*p.providerPerUnit;
  const providerMinimumGapUSD=paidAttempts?Math.max(0,p.providerMinimum-providerBaseUSD-providerRetryUSD):0;
  // A processed output is not delivered directly from the source. Expose the adjusted mix.
  const processingShare=Math.min(.20,1-input.directShare), nonDirect=successes*(1-input.directShare);
  const mediaGB=.02, metadataGB=n*.00001;
  const awsInboundGB=nonDirect*mediaGB;
  const awsToR2GB=input.delivery==='r2'?awsInboundGB:0;
  const awsMediaToBrowserGB=input.delivery==='aws-proxy'?awsInboundGB:0;
  const awsOutboundGB=awsToR2GB+awsMediaToBrowserGB+metadataGB;
  const awsTransferUSD=Math.max(0,awsOutboundGB-p.awsFreeEgressGB)*p.awsEgressGB;
  const jobs=successes*processingShare, failedJobAllowance=.02;
  const workerBilledHours=jobs*(1+failedJobAllowance)/60;
  const workerUSD=workerBilledHours*(p.vcpuHour+2*p.ramGBHour);
  const r2AverageGB=input.delivery==='r2'?nonDirect*mediaGB/30:0;
  const r2StorageUSD=Math.ceil(Math.max(0,r2AverageGB-10))*p.r2GBMonth;
  const r2Writes=input.delivery==='r2'?nonDirect:0, r2Reads=r2Writes;
  const r2OpsUSD=Math.ceil(Math.max(0,r2Writes-1_000_000)/1_000_000)*p.r2ClassAMillion+Math.ceil(Math.max(0,r2Reads-10_000_000)/1_000_000)*p.r2ClassBMillion;
  const controlUSD=[12,24,84,384][tier], cacheUSD=[0,15,50,200][tier], monitoringUSD=[5,10,30,100][tier];
  const totalUSD=providerBaseUSD+providerRetryUSD+providerMinimumGapUSD+awsTransferUSD+workerUSD+r2StorageUSD+r2OpsUSD+controlUSD+cacheUSD+monitoringUSD;
  return {...input,successes,processingShare,paidAttempts,retryAttempts,providerBaseUSD,providerRetryUSD,providerMinimumGapUSD,awsInboundGB,awsInboundUSD:0,awsToR2GB,awsMediaToBrowserGB,awsOutboundGB,awsTransferUSD,
    workerBilledHours,workerUSD,r2AverageGB,r2StorageUSD,r2Writes,r2Reads,r2OpsUSD,r2EgressUSD:0,controlUSD,cacheUSD,monitoringUSD,totalUSD,costPerAssumedSuccessUSD:totalUSD/successes,
    breakEvenInfrastructureRevenuePer1000RequestsUSD:totalUSD/n*1000,officialApiCallsEstimate:cacheMisses*(1-input.paidShare)*2,liveCapabilityVerified:false};
}
