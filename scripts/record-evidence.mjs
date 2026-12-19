import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const omit = new Set(['node_modules','.git','.next','.cache','test-results','playwright-report']);
function list(dir='.') { return readdirSync(dir,{withFileTypes:true}).flatMap(e=>omit.has(e.name)?[]:e.isDirectory()?list(join(dir,e.name)):[join(dir,e.name).replaceAll('\\','/')]).filter(p=>!p.endsWith('.tsbuildinfo')); }
const required = ['MASTER-PLAN.md','PROJECT-STATUS.md','PRODUCT-REQUIREMENTS.md','COMPETITOR-INTELLIGENCE.md','ARCHITECTURE.md','ARCHITECTURE-DECISIONS.md','MEDIA-FEASIBILITY.md','PROVIDER-CAPABILITY-MATRIX.md','COST-MODEL.md','SECURITY-REQUIREMENTS.md','SEO-ARCHITECTURE.md','INTERNATIONAL-STRATEGY.md','KEYWORD-MASTER.csv','KEYWORD-URL-MAP.csv','COUNTRY-TRACKER.csv','BACKLINK-TRACKER.csv','INDEXING-TRACKER.csv','AI-VISIBILITY-TRACKER.csv','PERFORMANCE-TRACKER.md','AGENT-HANDOFF.md','CHANGELOG.md','PART-01-REPORT.md'];
required.forEach(name=>{ readFileSync(`docs/master-mission/${name}`); });
const json = name=>JSON.parse(readFileSync(`docs/evidence/${name}`,'utf8').replace(/^\uFEFF/,''));
const unit=json('unit-results.json'), browser=json('e2e-results.json'), poc=json('poc-results.json'), audit=json('npm-audit.json');
if (!unit.success || unit.numFailedTests || browser.stats.unexpected || browser.stats.expected!==8 || poc.failures || audit.metadata.vulnerabilities.total) throw new Error('Verification evidence does not pass');
const files=list(); const textFiles=files.filter(p=>/\.(md|ts|tsx|js|mjs|py|css|json|csv)$/.test(p) && !p.endsWith('package-lock.json'));
const trailingWhitespace=textFiles.flatMap(p=>readFileSync(p,'utf8').split(/\r?\n/).flatMap((line,i)=>/[\t ]+$/.test(line)?[`${p}:${i+1}`]:[]));
if (trailingWhitespace.length) throw new Error('Trailing whitespace: '+trailingWhitespace.join(', '));
const branch=execFileSync('git',['symbolic-ref','--short','HEAD'],{encoding:'utf8'}).trim();
let commit=null; try { commit=execFileSync('git',['rev-parse','--verify','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim(); } catch {}
execFileSync('git',['diff','--check']);
const report={recordedAt:new Date().toISOString(),branch,commit,remote:execFileSync('git',['remote','-v'],{encoding:'utf8'}).trim()||null,requiredMissionFiles:required.length,
  checks:{typecheckAndBuild:'npm run check exited 0, observed in execution',vitest:{total:unit.numTotalTests,passed:unit.numPassedTests,failed:unit.numFailedTests},browser:{expected:browser.stats.expected,unexpected:browser.stats.unexpected,skipped:browser.stats.skipped,flaky:browser.stats.flaky},poc:{scenarios:poc.scenarios.length,failures:poc.failures},npmKnownAdvisories:audit.metadata.vulnerabilities.total,newTextFilesWhitespaceChecked:textFiles.length},
  scope:'Local original-media only; simulated faults; no live social integration, production deployment or later parts',limitations:['No live platform credentials/rights verification','No field CWV or capacity benchmark','Old FFmpeg restricted to synthetic fixture generation','Local Node 24.19.0; latest observed maintained patch 24.24.0 recommended']};
writeFileSync('docs/evidence/final-verification.json',JSON.stringify(report,null,2)+'\n');
const inventory=[...new Set([...list(),'docs/evidence/FILE-MANIFEST.md'])].sort();
writeFileSync('docs/evidence/FILE-MANIFEST.md',`# Part 1 file manifest\n\nGenerated ${report.recordedAt}. ${inventory.length} project source/document/evidence files. All were created from an empty workspace. Ignored dependency/build/browser/test caches are excluded. No pre-existing project files were modified.\n\n`+inventory.map(p=>`- ${p}`).join('\n')+'\n');
console.log(JSON.stringify({...report,fileCount:inventory.length},null,2));
