// In-memory faults in the synthetic receiver only. Each is checked against an explicit outcome.
import assert from 'node:assert/strict';
import {model as load,sourceOf} from './model.mjs';
const src=sourceOf('Boundary-Snapshot-02.html');
const base=load(src);
const query=base.handoff(105,0);
const grant=base.lookup(105,0);
const release=record=>m=>m.receive(query,record).release;
const faults=[
 ['log ID leak','JSON.stringify({request: requests[index], counts:','JSON.stringify({mask, request: requests[index], counts:',m=>m.handoff(105,0)===m.handoff(150,0),true],
 ['forget patch binding','value === record.request[i]','i===0 || value === record.request[i]',release({...grant,request:['B','US','AM']}),'HOLD'],
 ['forget current check','record?.current === true','true',release({...grant,current:false}),'HOLD'],
 ['treat string as grant',"typeof record.approved === 'boolean'",'true',release({...grant,approved:'false'}),'HOLD'],
 ['default to go on missing'," : 'HOLD', tests:", " : 'PROCEED', tests:",release(null),'HOLD'],
 ['turn denial into go',"? 'PROCEED' : 'DENY'","? 'PROCEED' : 'PROCEED'",release({...grant,approved:false}),'DENY'],
 ['always stop',"? 'PROCEED' : 'DENY'","? 'HOLD' : 'DENY'",release(grant),'PROCEED'],
 ['block unrelated tests'," : 'HOLD', tests: 'RUN'"," : 'HOLD', tests: 'STOP'",m=>m.receive(query,null).tests,'RUN'],
 ['omit final log','mask < 256','mask < 255',m=>m.enumerate().summaries,255],
 ['wrong projection','[0, 2], [1, 2]','[0, 1], [1, 2]',m=>m.enumerate().collisions.length,1],
 ['substitute total for bit','Number(allowed(mask, 0))','counts[0]+counts[1]+counts[2]+counts[3]',m=>m.enumerate('bit').summaries,256],
];
for(const [label,from,to,test,expected] of faults) {
 assert.equal(src.split(from).length,2,label+': edit must be unique');
 assert.equal(test(base),expected,label+': control');
 const mutant=load(src.replace(from,to));
 assert.notEqual(test(mutant),expected,label+': survived');
 process.stdout.write('Detected: '+label+'\n');
}

const draft = sourceOf('Draft-Queue-Lab.html');
const guard = 'received === true';
assert.equal(draft.split(guard).length, 2);
for (const [label, replacement, transport, expected] of [
  ['treat missing as yes', 'received !== false', 'drop', false],
  ['discard permission', 'false', 'keep', true],
]) {
  const queue = code => load(code).run('yes', transport, 'explicit').queued;
  assert.equal(queue(draft), expected);
  assert.notEqual(queue(draft.replace(guard, replacement)), expected, label);
  console.log('Detected:', label);
}
