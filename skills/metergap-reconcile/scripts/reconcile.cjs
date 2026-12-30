/* MeterGap 1.0 - free manual balance worksheet. No external dependencies. */
(function (root, factory) {
  'use strict';
  const kit=factory();
  if(typeof module==='object' && module.exports){
    module.exports=kit;
    if(require.main===module) {
      const read=async()=>{
        if(process.argv.length>2) throw new Error('Supply only time and balance pairs on standard input.');
        let source='';
        process.stdin.setEncoding('utf8');
        for await(const chunk of process.stdin) {
          if(source.length+chunk.length>16384)throw new Error('Use at most 250 short rows.');
          source+=chunk;
        }
        console.log(JSON.stringify(kit.reconcile(source),null,2));
      };
      read().catch(err=>{console.error(err.message);process.exitCode=1});
    }
  }else root.MeterGapWorksheet=kit;
})(globalThis,function(){
  'use strict';
  const SCALE=1000000000000n;
  function units(s){
    const [a,b='']=s.replace(/^[+-]/,'').split('.');
    return (s.startsWith('-')?-1n:1n)*(BigInt(a)*SCALE+BigInt(b.padEnd(12,'0')));
  }
  function amount(n,sign=false) {
    const a=n<0n?-n:n;
    return (n<0n?'-':sign&&n>0n?'+':'')+String(a/SCALE)+'.'+String(a%SCALE).padStart(12,'0').replace(/0+$/,'').padEnd(2,'0');
  }
  function reconcile(text) {
    if(typeof text!=='string'||text.length>16384)throw new Error('Use at most 250 short rows.');
    const times=new Map();
    let count=0,precision=0,duplicates=0;
    for(const [i,line] of text.split(/\r\n?|\n/).entries()){
      const s=line.trim();
      if(!s) continue;
      if(++count>250)throw new Error('Use at most 250 readings in a single check.');
      const row=/^((?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?)[ \t]+([+-]?\d{1,12}(?:\.\d{1,12})?)$/.exec(s);
      if(!row)throw new Error('Line '+(i+1)+' needs a time and a numeric balance. Example: 09:41 554.00. Use up to 12 decimals. Omit percentages, notes and logs.');
      const [,time,raw]=row;
      if(precision && precision!==time.length)throw new Error('Line '+(i+1)+' uses a different time precision. Use HH:MM throughout, or include seconds on every line.');
      precision=time.length;
      const n=units(raw);
      if(!times.has(time))times.set(time,new Set());
      const set=times.get(time);
      if(set.has(n))duplicates++;
      set.add(n);
    }
    if(!count)throw new Error('Enter at least two time and balance pairs for the same day.');
    const rows=[],runs=[],conflicts=[];
    let prev=null,run=null,down=0n,up=0n,singles=0;
    function finish(){
      if(!run)return;
      if(run.n>1){
        if(up-down!==prev.n-run.first)throw new Error('Could not reconcile this interval.');
        runs.push({from:run.time,to:prev.time,points:run.n,start:amount(run.first),end:amount(prev.n),net:amount(up-down,true),decreases:amount(down),increases:amount(up)});
      }else singles++;
      run=null;prev=null;up=down=0n;
    }
    for(const time of Array.from(times.keys()).sort()){
      const set=times.get(time);
      if(set.size>1){
        finish();
        conflicts.push(time);
        rows.push({time,balance:null,step:null});
        continue;
      }
      const n=set.values().next().value;
      let step=null;
      if(!prev)run={time,first:n,n:1};
      else {
        const delta=n-prev.n;
        if(delta>0n)up+=delta;else down-=delta;
        step=amount(delta,true);run.n++;
      }
      rows.push({time,balance:amount(n),step});
      prev={time,n};
    }
    finish();
    return {entered:count,duplicates,conflicts,singles,usable:times.size-conflicts.length,runs,rows};
  }
  return Object.freeze({reconcile});
});

