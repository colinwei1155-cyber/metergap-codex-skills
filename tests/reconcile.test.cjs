'use strict';
const test=require('node:test'),a=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const script=require.resolve('../skills/metergap-reconcile/scripts/reconcile.cjs');
const {reconcile:R}=require(script);
test('one same-day balance can appear in several files and a gain offsets part of a decline',()=>{
 const x=R('09:41 554\n09:50 523\n09:33 601.40\n09:43 503\n09:41 554.00');
 a.equal(x.duplicates,1);a.equal(x.usable,4);a.equal(x.runs.length,1);
 a.deepEqual(x.runs[0],{from:'09:33',to:'09:50',points:4,start:'601.40',end:'523.00',net:'-78.40',decreases:'98.40',increases:'20.00'});
 a.deepEqual(x.rows.map(r=>r.step),[null,'-47.40','-51.00','+20.00']);
});
test('all conflicting values are excluded and neither interval crosses the conflict',()=>{
 const x=R('10:01 114\n10:02 110\n10:03 108\n10:03 106\n10:05 105\n10:07 99\n10:03 108.00');
 a.deepEqual(x.conflicts,['10:03']);a.equal(x.duplicates,1);
 a.deepEqual(x.runs.map(r=>r.net),['-4.00','-6.00']); a.equal(x.rows[2].balance,null);a.equal(x.rows[3].step,null);
 const y=R('00:00 2\n00:01 3\n00:01 1\n00:02 0');
 a.equal(y.singles,2);a.equal(y.runs.length,0);
 a.equal(R('00:00 1\n00:00 2').usable,0);
});
test('zeros, signed balances, seconds and up to twelve decimal places are preserved exactly',()=>{
 const z=R('00:00:00 0\r\n00:00:01 -0.000001\r\n00:01:07 +4.000001\n00:02:01 4.000001');
 a.equal(z.runs[0].net,'+4.000001');a.equal(z.runs[0].decreases,'0.000001');
 a.equal(z.runs[0].increases,'4.000002');a.equal(z.rows[3].step,'0.00');
 a.equal(R('10:01 999999999999.999999\n10:02 -999999999999.999999').runs[0].net,'-1999999999999.999998');
 a.equal(R('00:00 412.7654321\n00:01 412.7654320').runs[0].net,'-0.0000001');
 a.equal(R('00:00 999999999999.123456789011\n00:01 999999999999.123456789012').runs[0].net,'+0.000000000001');
 a.equal(R('00:00 1.000000000001\n00:00 1.000000000002\n00:01 2').conflicts.length,1);
 a.equal(R('00:00 -0\n00:00 +0\n00:01 2').duplicates,1);
});
test('input limits and malformed data fail closed and never echo an invalid entry',()=>{
 for(const bad of ['',' \n','09:60 0','24:00 0','09:33 2.1234567890123','09:33 2%','10:00 NaN','10:00 1e9','10:00 12,30','10:00 2\n10:01:01 2','10:00 1 \n10:02 2 private-name','{}','09:33 2\n'.repeat(251),'a'.repeat(16385)]){
  a.throws(()=>R(bad),e=>!e.message.includes('private-name'));
 }
 a.equal(R('00:00 0\n'.repeat(250)).duplicates,249);
 a.equal(R('00:01 91').runs.length,0);
});
test('1,000 generated examples with shuffled duplicates preserve net, gains and decreases',()=>{
 let seed=74023;
 const next=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed};
 for(let iter=0;iter<1000;iter++){
  const count=2+next()%55,values=[],lines=[];
  let up=0,down=0;
  for(let i=0;i<count;i++){
    const n=next()%10000000-5000000;
    if(i){const delta=n-values[i-1];up+=Math.max(0,delta);down+=Math.max(0,-delta)}
    values.push(n);
    const pair='10:'+String(i).padStart(2,'0')+' '+(n/100).toFixed(2);
    lines.push(pair);if(next()%3===0)lines.push(pair);
  }
  for(let i=lines.length-1;i>0;i--){const j=next()%(i+1);[lines[i],lines[j]]=[lines[j],lines[i]]}
  const x=R(lines.join('\n')),run=x.runs[0];
  a.equal(x.duplicates,lines.length-count);a.equal(run.points,count);
  a.equal(Math.round(Number(run.net)*100),values[count-1]-values[0]);
  a.equal(Math.round(Number(run.decreases)*100),down);a.equal(Math.round(Number(run.increases)*100),up);
 }
});
test('CLI accepts sanitized stdin only, sends no source text to stderr',()=>{
 const call=(input,...extras)=>spawnSync(process.execPath,[script,...extras],{input,encoding:'utf8',timeout:3000});
 const ok=call('00:01 102\n00:02 101');
 a.equal(ok.status,0);a.equal(JSON.parse(ok.stdout).runs[0].net,'-1.00');
 const fail=call('private-value');a.equal(fail.status,1);a.equal(fail.stdout,'');a.doesNotMatch(fail.stderr,/private-value/);
 a.equal(call('','not-a-path').status,1);
});
