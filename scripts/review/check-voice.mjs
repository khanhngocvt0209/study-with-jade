import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const data=f=>JSON.parse(readFileSync(new URL(f,import.meta.url)));
export function checkVoice(root){
 const hashes=data('voice-sha.json'),{sets,write}=data('speech.json');
 const plays=[...data('practice.json').plays,...data('extra.json').plays];
 const names=new Set();
 function verify(name,parts=1){
  const b=readFileSync(join(root,'voice',name+'.wav'));
  const fail=reason=>{throw Error(name+' audio: '+reason)};
  if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WAVE'||b.readUInt16LE(20)!==1||
    b.readUInt16LE(22)!==1||b.readUInt32LE(24)!==22050||b.readUInt16LE(34)!==16||b.readUInt32LE(40)!==b.length-44)fail('invalid PCM');
  let active=0,sum=0,first=-1,last=-1,runs=0;
  for(let i=44;i+440<=b.length;i+=440){
   let energy=0;
   for(let j=i;j<i+440;j+=2){
    const sample=b.readInt16LE(j)/32768;
    if(Math.abs(sample)>.94)fail('peak too high');
    energy+=sample*sample/220;
   }
   if(energy>.008**2){
    if(first<0)first=i;
    if(last<0||i-last>440*40)runs++;
    last=i;active++;sum+=energy;
   }
  }
  if(!active||first<4400||b.length-last<4400||runs!==parts)fail('check silence, edges or spelling gaps');
  const level=10*Math.log10(sum/active);
  if(level< -24||level> -14)fail('uneven volume');
  if(createHash('sha256').update(b).digest('hex')!==hashes[name])fail('unverified change');
  names.add(name);
 }
 plays.forEach((x,i)=>{
  if(x.kind!=='write')return;
  if(write[i]?.answer!==x.args[1])throw Error('Write answer mismatch '+i);
  verify('w'+i,x.args[0]==='Name'?1+x.args[1].length:x.args[0]==='Letter'?2:x.script.split(/(?<=[.?]) +/).length);
 });
 sets.forEach((s,i)=>{
  if(s.rows.length!==10||s.answers.length!==2)throw Error('Incomplete dialogue set');
  s.rows.forEach(([q,,a],j)=>{if(!s.answers[a]||!q.startsWith(s.name+' '))throw Error(q);verify('q'+i+j)});
  s.answers.forEach((_,j)=>verify('a'+i+j));
 });
 if(names.size!==80||Object.keys(hashes).length!==names.size)throw Error('Voice inventory mismatch');
 console.log('Checked '+names.size+' Pre-Starters voice tracks');
}
