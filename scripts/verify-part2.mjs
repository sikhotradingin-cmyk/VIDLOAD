import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, createWriteStream, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const root='docs/evidence/part-02';mkdirSync(root,{recursive:true});
if(!process.env.npm_execpath)throw new Error('Run through npm run verify:part2');
const commands=[['ci',['ci']],['check',['run','check']],['poc',['run','poc']],['browser',['run','test:e2e']],['audit',['audit','--json']],['costs',['run','costs']]];
const results=[];
for(const [name,args] of commands){
  console.log(`Verifying ${name}`);const start=Date.now();const file=createWriteStream(`${root}/final-${name}.txt`);
  const child=spawn(process.execPath,[process.env.npm_execpath,...args],{stdio:['ignore','pipe','pipe'],windowsHide:true});
  child.stdout.on('data',data=>{file.write(data);process.stdout.write(data);});child.stderr.on('data',data=>{file.write(data);process.stderr.write(data);});
  const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve);});await new Promise(resolve=>file.end(resolve));
  results.push({name,command:`npm ${args.join(' ')}`,exitCode:code,durationMs:Date.now()-start});
  if(code!==0){writeFileSync(`${root}/final-commands.json`,JSON.stringify({recordedAt:new Date().toISOString(),results,passed:false},null,2)+'\n');process.exitCode=1;break;}
}
if(results.length===commands.length&&results.every(r=>r.exitCode===0)){
  const json=path=>JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''));
  const unit=json('docs/evidence/unit-results.json'),browser=json('docs/evidence/e2e-results.json'),poc=json('docs/evidence/poc-results.json');
  const audit=json(`${root}/final-audit.txt`);
  const report={recordedAt:new Date().toISOString(),branch:execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim(),checkpoint:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),results,
    passed:unit.success&&unit.numFailedTests===0&&browser.stats.unexpected===0&&poc.failures===0&&audit.metadata.vulnerabilities.total===0,
    unit:{total:unit.numTotalTests,passed:unit.numPassedTests,failed:unit.numFailedTests},browser:browser.stats,poc:{scenarios:poc.scenarios.length,failures:poc.failures},knownPackageAdvisories:audit.metadata.vulnerabilities.total,
    liveGate:json(`${root}/instagram-live-gate.json`),part2A:'BLOCKED',part2B:'NOT_STARTED',productionReady:false};
  writeFileSync(`${root}/final-commands.json`,JSON.stringify(report,null,2)+'\n');
  const omit=new Set(['.git','node_modules','.next','.cache','tmp','test-results','playwright-report']);
  const files=(dir='.')=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>omit.has(e.name)||e.name.endsWith('.tsbuildinfo')||(e.name.startsWith('.env')&&!e.name.endsWith('.example'))?[]:e.isDirectory()?files(join(dir,e.name)):[join(dir,e.name).replaceAll('\\','/')]);
  writeFileSync(`${root}/file-manifest.txt`,files().sort().join('\n')+'\n');
  if(!report.passed)process.exitCode=1;
  console.log(JSON.stringify({passed:report.passed,unit:report.unit,browserExpected:browser.stats.expected,part2A:report.part2A},null,2));
}
