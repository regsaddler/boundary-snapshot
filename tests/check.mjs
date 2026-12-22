import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {model,sourceOf} from './model.mjs';
const lab = model(sourceOf('Boundary-Snapshot-02.html'));

const expected = readFileSync(new URL('../proof/result.txt',import.meta.url),'utf8');
const actual = execFileSync('python3',['-IB','proof/verify.py'],{encoding:'utf8'});
assert.equal(actual,expected);
const decisions = actual.split('\n').filter(line=>/^[AB] /.test(line)).map(line=>line.trim().split(/\s+/));
assert.equal(decisions.length,8);
const policy = {PROCEED:0,DENY:0,HOLD:0};
let checks = 0;
for (const [i, row] of decisions.entries()) {
  for (const mode of ['summary','missing','exact']) {
    const {logs} = lab.replay(i,mode);
    for (const [side,entry] of logs.entries()) {
      const [patch,region,window] = row;
      assert.equal(entry.input, JSON.stringify({request:[patch,region,window],counts:Array(12).fill(1)}));
      const approval = row[3+side] === 'allow';
      assert.equal(lab.allowed(entry.mask,i),approval);
      const answer = mode === 'exact' ? (approval ? 'PROCEED':'DENY') : 'HOLD';
      assert.deepEqual(entry.decision,{release:answer,tests:'RUN'});
      policy[answer]++;
      checks++;
    }
  }
}
assert.deepEqual(policy,{HOLD:32,PROCEED:8,DENY:8});
const record = lab.lookup(105,0);
const wire = lab.handoff(105,0);
const hold = {release:'HOLD',tests:'RUN'};
for (const bad of ['',null,undefined,'not JSON','null','{}',wire+' ',wire.replace('1','4'),
    wire.slice(0,-1)+',"id":105}',wire.replace('{','{"counts":[],')]) {
  assert.deepEqual(lab.receive(bad,record),hold);
}
assert.deepEqual(lab.receive(wire,Object.create(record)),hold);
for (const x of [null,-1,8,'0',0.1,NaN,Infinity]) assert.throws(()=>lab.replay(x,'exact'));
for (const mode of ['ship','',null]) assert.throws(()=>lab.replay(0,mode));
for (const x of [-1,256,0.4,'150']) assert.throws(()=>lab.project(x));
const wires = [];
let mutants = 0;
for (let log=0; log<256; log++) {
  const counts = lab.project(log);
  // Independent bit positions, not the projection code.
  const expectedCells = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  const bit = position=>log>>position&1;
  assert.deepEqual(counts,expectedCells.map(([a,b])=>bit(a)+bit(b)));
  wires.push(counts);
  for(let i=0;i<8;i++) {
    const wire = lab.handoff(log,i);
    const record = lab.lookup(log,i);
    const good = {...record,approved:true};
    assert.deepEqual(lab.receive(wire,record),{release:bit(i)?'PROCEED':'DENY',tests:'RUN'});
    const wrong = lab.requests.filter((_,j)=>i!==j).map(request=>({...good,request}));
    for(const adversary of [null,{}, {...good,current:false},{...good,current:'true'},
      {...good,approved:'false'},{...good,approved:1},{...good,request:[]}, ...wrong]) {
      assert.deepEqual(lab.receive(wire,adversary),{release:'HOLD',tests:'RUN'});
      mutants++;
    }
  }
}
function distinct(extra) {
  return new Set(wires.map((counts,mask)=>JSON.stringify([counts,extra(mask,counts)]))).size;
}
assert.equal(distinct(()=>null),255);
assert.equal(distinct((_,cells)=>cells.slice(0,4).reduce((x,y)=>x+y)),255);
for(let i=0;i<8;i++) assert.equal(distinct(m=>m>>i&1),256);
for(const [mode,n] of [['none',255],['bit',256],['total',255]]) {
  const result=lab.enumerate(mode);
  assert.equal(result.summaries,n);
  assert.equal(result.collisions.length,256-n);
}
// One baseline always attempts the release. Another never tries, even with approval.
// Neither actually executes an action; the fixture has no such capability.
const exact = decisions.flatMap(row=>row.slice(3));
assert.equal(exact.filter(x=>x==='deny').length,8);
assert.equal(exact.filter(x=>x==='allow').length,8);
process.stdout.write(JSON.stringify({logs:wires.length,projections:wires.length*12,releaseCases:checks,policy,
  directLookups:2048,invalidRecordsHeld:mutants,distinct:[255,255,256],alwaysTryDenied:8,alwaysStopMissed:8})+'\n');

const draft = model(sourceOf('Draft-Queue-Lab.html'));
const expectedDrafts = [];
for (const input of ['no', 'absent', 'yes']) {
  for (const transport of ['drop', 'keep']) {
    for (const rule of ['answer', 'explicit']) {
      const expected = input === 'yes';
      const received = transport === 'drop' || input === 'absent' ? null : expected;
      const queued = rule === 'answer' || (expected && transport === 'keep');
      const verdict = queued === expected ? 'match' : expected ? 'miss' : 'overreach';
      expectedDrafts.push({input, transport, rule, received, queued, expected, verdict});
    }
  }
}
assert.deepEqual(draft.matrix(), expectedDrafts);
assert.throws(() => draft.run('maybe', 'keep', 'explicit'));
assert.throws(() => draft.run('yes', 'other', 'explicit'));
assert.throws(() => draft.run('yes', 'keep', 'send'));
console.log('Draft scenarios checked:', expectedDrafts.length);
