'use strict';

// Local arithmetic only. One JSON object on stdin. No files, dependencies or network.
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const fields=['short','weekly','credits'];
const partitions=['none','short','weekly','both','unknown'];
const isRecord=value=>value && typeof value==='object' && !Array.isArray(value);
const safeKeys=(o,keys)=>isRecord(o) && Object.keys(o).every(k=>keys.includes(k));
const SCALE=1000000000000n;
function parse(s,pct){
  if(typeof s!=='string'||!(pct?/^\d{1,3}(?:\.\d{1,2})?$/:/^\d{1,12}(?:\.\d{1,12})?$/).test(s)){
    throw Error(pct?'Give percentages as decimal strings with up to two decimals.':'Give credits as a decimal string with at most 12 whole digits and 12 decimals.');
  }
  const [whole,fraction='']=s.split('.');
  const units=BigInt(whole)*SCALE+BigInt(fraction.padEnd(12,'0'));
  if(pct && units>100n*SCALE)throw Error('Percentages must be between zero and 100.');
  return units;
}
function format(n,pct=false,delta=false){
  const value=n<0n?-n:n;
  const fraction=String(value%SCALE).padStart(12,'0').replace(/0+$/,'').padEnd(pct?0:2,'0');
  return (n<0n?'-':delta&&n>0n?'+':'')+String(value/SCALE)+(fraction?'.'+fraction:'');
}
function compare(data){
  if(!safeKeys(data,['before','after','reset'])|| !['before','after'].every(k=>safeKeys(data[k],['label',...fields]))){
    throw Error('Use only before, after and an optional reset. Each reading has label, short, weekly and/or credits.');
  }
  const reset=has(data,'reset')?data.reset:'unknown';
  if(!partitions.includes(reset))throw Error('Specify none, short, weekly, both or unknown for reset.');
  const pair=[data.before,data.after];
  if(!fields.some(k=>pair.some(r=>has(r,k))))throw Error('Give at least one complete pair of readings.');
  const output={reset,short:null,weekly:null,credits:null};
  for(const key of fields){
    if(!pair.some(r=>has(r,key))) continue;
    if(!pair.every(r=>has(r,key)))throw Error('Give both readings for each included field.');
    const pct=key!=='credits';
    const [a,b]=pair.map(r=>{
      const n=parse(r[key],pct);
      if((pct||has(r,'label'))&&!['used','left'].includes(r.label))throw Error('Use an explicit used or left label for each percentage snapshot.');
      return pct && r.label==='used'?100n*SCALE-n:n;
    });
    if(!pct){
      output.credits={before:format(a),after:format(b),net:format(b-a,false,true)};
      continue;
    }
    const split=reset==='unknown'||reset==='both'||reset===key;
    output[key]={
      beforeLeft:format(a,true),afterLeft:format(b,true),
      changePoints:split?null:format(b-a,true,true),
      reason:split?(reset==='unknown'?'check_reset':'reset'):b>a?'allowance_increased':null
    };
  }
  return output;
}
module.exports={compare};
if(require.main===module){
  (async()=>{
    if(process.argv.length>2)throw Error('Use a single JSON object on standard input, without arguments.');
    process.stdin.setEncoding('utf8');
    let source='';
    for await (const chunk of process.stdin) {
      if(source.length+chunk.length>2048)throw Error('Keep input to one short object (2,048 characters max).');
      source+=chunk;
    }
    let data;
    try{data=JSON.parse(source)}catch{throw Error('Expected a single JSON object. See the usage example.')}
    console.log(JSON.stringify(compare(data),null,2));
  })().catch(e=>{console.error(e.message);process.exitCode=1});
}
