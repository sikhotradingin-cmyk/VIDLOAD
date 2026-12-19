/** Owner-only evidence collector; deliberately absent from the public API/UI. */
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { basename, join, resolve } from 'node:path';
import { mkdir, mkdtemp, readFile, writeFile, unlink, rmdir } from 'node:fs/promises';
import { safeRead, detectFormat } from '@vidload/media-core';
import { MediaError } from '@vidload/shared';
import { createInstagramLabReader, IntegrationGateError, loadInstagramLabConfig, readOwnedInstagramAsset } from '@vidload/providers/instagram-feasibility';
const execFileAsync=promisify(execFile);
const evidence: Record<string, unknown>={ observedAt:new Date().toISOString(), platform:'instagram', mode:'LIVE_OWNER_LAB', status:'BLOCKED', productionReady:false, requestsAttempted:0, providerChargesUSD:0, quotaUnits:null, sensitiveDataStored:false };
const start=performance.now(); let temporaryDirectory: string|undefined;
try {
  const config=loadInstagramLabConfig(process.env);
  const executable=process.env.VIDLOAD_FFPROBE_PATH, expectedHash=process.env.VIDLOAD_FFPROBE_SHA256;
  if (!executable || !expectedHash || !/^[a-f0-9]{64}$/i.test(expectedHash) || !/^ffprobe(?:\.exe)?$/i.test(basename(executable))) throw new IntegrationGateError('MAINTAINED_FFPROBE_REQUIRED');
  const binaryHash=createHash('sha256').update(await readFile(executable)).digest('hex');
  if (binaryHash!==expectedHash.toLowerCase()) throw new IntegrationGateError('FFPROBE_CHECKSUM_MISMATCH');
  const version=await execFileAsync(executable,['-version'],{ timeout:3000, maxBuffer:32768, windowsHide:true });
  const match=/^ffprobe version (\d+)\.(\d+)(?:\D|$)/.exec(version.stdout);
  if (!match || Number(match[1])<9 || (Number(match[1])===9 && Number(match[2])<1)) throw new IntegrationGateError('FFPROBE_VERSION_NOT_APPROVED');
  evidence.probe={ version:`${match[1]}.${match[2]}`, sha256:binaryHash, checksumAuthority:'operator-provided publisher checksum; provenance review still required' };
  const actualRead=createInstagramLabReader(config);
  const asset=await readOwnedInstagramAsset(config,async (path,fields)=>{ evidence.requestsAttempted=Number(evidence.requestsAttempted)+1; return actualRead(path,fields); });
  evidence.accountAndAssetOwnerMatched=true; evidence.scopeVerification=asset.scopeVerification; evidence.apiVersion=config.apiVersion;
  const deliveryStart=performance.now();
  const media=await safeRead(asset.deliveryUrl,{ allowedHosts:config.cdnHosts, maxBytes:20_000_000, timeoutMs:15000, maxRedirects:0 });
  const jpeg=media.bytes.length>4 && media.bytes[0]===255 && media.bytes[1]===216 && media.bytes[2]===255 && media.bytes.at(-2)===255 && media.bytes.at(-1)===217;
  const format=jpeg && media.mime==='image/jpeg' ? { mime:'image/jpeg',extension:'jpg' } : detectFormat(media.bytes,media.mime);
  if ((asset.mediaType==='VIDEO' && format.mime!=='video/mp4') || (asset.mediaType==='IMAGE' && !['image/jpeg','image/png'].includes(format.mime))) throw new IntegrationGateError('MEDIA_TYPE_MISMATCH');
  const temporaryRoot=resolve('tmp'); await mkdir(temporaryRoot,{recursive:true}); temporaryDirectory=await mkdtemp(join(temporaryRoot,'instagram-live-'));
  const mediaPath=join(temporaryDirectory,`original.${format.extension}`); await writeFile(mediaPath,media.bytes,{flag:'wx',mode:0o600});
  const probe=await execFileAsync(executable,['-v','error','-threads','1','-max_alloc','33554432','-protocol_whitelist','file','-show_entries','format=format_name,duration:stream=codec_type,width,height','-of','json','-i',mediaPath],{timeout:8000,maxBuffer:32768,windowsHide:true});
  const parsed=JSON.parse(probe.stdout) as { streams?: { codec_type?: string; width?: number; height?: number }[]; format?: { duration?: string } };
  const stream=parsed.streams?.find(s=>s.codec_type==='video'); const duration=Number(parsed.format?.duration);
  if (!stream?.width || !stream.height || stream.width>4096 || stream.height>4096 || (asset.mediaType==='VIDEO' && (!Number.isFinite(duration) || duration<=0 || duration>300))) throw new IntegrationGateError('FILE_VALIDITY_OR_LAB_LIMIT_FAILED');
  evidence.file={ mime:format.mime, bytes:media.bytes.length, sha256:createHash('sha256').update(media.bytes).digest('hex'), width:stream.width,height:stream.height, ...(asset.mediaType==='VIDEO'?{durationSeconds:duration}:{}) };
  evidence.deliveryMs=+(performance.now()-deliveryStart).toFixed(2);
  evidence.status='LIVE_EVIDENCE_CAPTURED_REVIEW_REQUIRED';
  evidence.remainingGateChecks=['Independent permission/terms evidence review','Direct browser attachment/CORS/expiry behavior','Live expired/revoked/private/rate-limit behavior','Measured quota headers and billing validation'];
} catch(error) {
  evidence.reason=error instanceof IntegrationGateError ? error.code : error instanceof MediaError ? error.code : 'LAB_OPERATION_FAILED';
} finally {
  if (temporaryDirectory) {
    // Delete only the known file we wrote, then the empty directory; no recursive deletion.
    for (const extension of ['mp4','png','jpg']) { try { await unlink(join(temporaryDirectory,`original.${extension}`)); } catch { /* May not have been written. */ } }
    try { await rmdir(temporaryDirectory); evidence.temporaryCleanup=true; } catch { evidence.temporaryCleanup=false; evidence.status='BLOCKED'; evidence.reason='TEMPORARY_CLEANUP_FAILED'; }
  }
}
evidence.elapsedMs=+(performance.now()-start).toFixed(2);
await mkdir('docs/evidence/part-02',{recursive:true});
await writeFile('docs/evidence/part-02/instagram-live-gate.json',JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify(evidence,null,2));
// Neither missing credentials nor incomplete live evidence is a successful readiness gate.
process.exitCode=2;
