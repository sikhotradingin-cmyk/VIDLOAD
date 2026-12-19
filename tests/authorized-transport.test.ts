import { afterAll,beforeAll,expect,it } from 'vitest';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { safeRead } from '@vidload/media-core';
let received:string|undefined;let forbiddenRequests=0;let origin:string;let forbiddenOrigin:string;
const forbidden=createServer((_req,res)=>{forbiddenRequests++;res.end('must never be reached');});
const source=createServer((req,res)=>{
  if(req.url==='/redirect'){res.writeHead(302,{Location:forbiddenOrigin+'/metadata'}).end();return;}
  received=req.headers.authorization;
  res.writeHead(400,{'Content-Type':'application/json'}).end(JSON.stringify({error:{code:190,message:'unit-only sensitive upstream response'}}));
});
beforeAll(async()=>{
  await new Promise<void>(done=>forbidden.listen(0,'127.0.0.1',done));forbiddenOrigin=`http://127.0.0.1:${(forbidden.address() as AddressInfo).port}`;
  await new Promise<void>(done=>source.listen(0,'127.0.0.1',done));origin=`http://127.0.0.1:${(source.address() as AddressInfo).port}`;
});
afterAll(async()=>{for(const server of [source,forbidden]){server.closeAllConnections();await new Promise<void>(done=>server.close(()=>done()));}});
it('SIMULATED HTTP: sends authorization in a header and bounds opted-in JSON error responses',async()=>{
  const r=await safeRead(origin+'/metadata',{fixtureOrigin:origin,allowedHosts:[],maxBytes:4096,timeoutMs:1000,authorization:'Bearer unit-only-token',accept:'application/json',readHttpErrors:true,maxRedirects:0});
  expect(received).toBe('Bearer unit-only-token');expect(r.status).toBe(400);expect(r.mime).toBe('application/json');expect(r.finalUrl).not.toContain('unit-only-token');
});
it('SIMULATED HTTP: revalidates redirected origins before sending credentials or connecting',async()=>{
  await expect(safeRead(origin+'/redirect',{fixtureOrigin:origin,allowedHosts:[],maxBytes:4096,timeoutMs:1000,authorization:'Bearer unit-only-token'})).rejects.toMatchObject({code:'UNSAFE_DESTINATION'});
  expect(forbiddenRequests).toBe(0);
});
