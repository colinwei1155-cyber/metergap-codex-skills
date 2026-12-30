'use strict';
const test=require('node:test'),a=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const script=require.resolve('../skills/metergap-usage/scripts/usage.cjs');
const {compare}=require(script);
const mixed=require('../examples/allowances.json');
test('different labels yield a consistent comparison of remaining allowance',()=>{
  a.deepEqual(compare(mixed),{
    reset:'none',
    short:{beforeLeft:'82',afterLeft:'59',changePoints:'-23',reason:null},
    weekly:{beforeLeft:'72',afterLeft:'65',changePoints:'-7',reason:null},
    credits:{before:'601.40',after:'503.00',net:'-98.40'}
  });
});
test('the two windows do not affect the balance or each other',()=>{
  for (const reset of ['short','weekly','both','unknown',undefined]){
    const data={...mixed};if(reset)data.reset=reset;else delete data.reset;
    const result=compare(data);
    a.equal(result.short.changePoints,reset==='weekly'?'-23':null);
    a.equal(result.weekly.changePoints,reset==='short'?'-7':null);
    a.equal(result.credits.net,'-98.40');
  }
});
test('a rise is flagged and percentages are never priced',()=>{
  const r=compare({before:{label:'left',short:'0'},after:{label:'used',short:'1.20'},reset:'none'});
  a.equal(r.short.changePoints,'+98.8');a.equal(r.short.reason,'allowance_increased');
  a.equal(r.weekly,null);a.equal(r.credits,null);
});
test('precise balance changes do not need percentage readings',()=>{
  for(const [x,y,delta] of [['0','0','0.00'],['0.1','0.3','+0.20'],['999999999999.999999','0','-999999999999.999999'],['0','0.000001','+0.000001'],['412.7654321','412.7654320','-0.0000001'],['999999999999.123456789011','999999999999.123456789012','+0.000000000001']]){
    a.equal(compare({before:{credits:x},after:{credits:y}}).credits.net,delta);
  }
});
test('all label pairs across the endpoints are equivalent',()=>{
  for(const a0 of ['used','left'])for(const a1 of ['used','left'])for(const x of [0,1,17,68,100])for(const y of [0,4,50,99,100]){
    const result=compare({before:{label:a0,weekly:String(a0==='left'?x:100-x)},after:{label:a1,weekly:String(a1==='left'?y:100-y)},reset:'none'});
    a.equal(Number(result.weekly.changePoints),y-x);
  }
});
test('invalid values, unsupported labels, extra properties and incomplete pairs are rejected',()=>{
  a.throws(()=>compare({before:{credits:'0.1234567890123'},after:{credits:'0'}}));
  for(const value of [true,null,1,{},'NaN','-1','100.01','1.234','1e5','10%','0x68','1; echo','1,2',''])a.throws(()=>compare({...mixed,before:{...mixed.before,short:value}}));
  for(const data of [{},[],null,{before:{},after:{}},{...mixed,reset:'maybe'},{...mixed,before:{label:'used'}},{...mixed,after:{...mixed.after,label:'other'}},{...mixed,notes:'unnecessary'}])a.throws(()=>compare(data));
});
test('stdin only, no echoes, no unsolicited paths',()=>{
  const run=(input,...args)=>spawnSync(process.execPath,[script,...args],{encoding:'utf8',input,timeout:4000});
  const good=run(JSON.stringify(mixed));a.equal(good.status,0);a.deepEqual(JSON.parse(good.stdout),compare(mixed));
  for(const bad of [run('do-not-repeat'),run('{"log":"do-not-repeat"}'),run('do-not-repeat'.repeat(190)),run('{}','do-not-repeat')]){
    a.equal(bad.status,1);a.equal(bad.stdout,'');a.doesNotMatch(bad.stderr,/do-not-repeat/);
  }
});
