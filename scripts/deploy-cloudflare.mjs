import {checkVoice} from "./review/check-voice.mjs";
import { enhanceReview } from './review/install.mjs';
import { createDecipheriv, createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { addNplAudioControls } from './npl-audio-controls.mjs';

const config = JSON.parse(process.env.JADE_RELEASE_CONFIG || '{}');
const secret = config.JADE_RELEASE_KEY;
if (!secret || !/^[a-f0-9]{64}$/.test(secret)) throw new Error('JADE_RELEASE_KEY is missing or invalid.');
const required = ['JADE_VQA_CODE', 'JADE_COMMUNICATION_CODE', 'JADE_NPL_CODE'];
const runtime = Object.fromEntries(required.map(name=>{
  if (!config[name]) throw new Error(name + ' is missing.');
  return [name, config[name]];
}));
runtime.JADE_SESSION_SECRET = createHash('sha256').update('jade-session:'+secret).digest('hex');
if (config.JADE_STUDIO_CODE) runtime.JADE_STUDIO_CODE=config.JADE_STUDIO_CODE;
const adminCode = process.env.JADE_ADMIN_CODE || config.JADE_ADMIN_CODE;
if (adminCode) runtime.JADE_ADMIN_CODE = adminCode;

function decrypt(encrypted) {
  const decipher=createDecipheriv('aes-256-gcm',Buffer.from(secret,'hex'),encrypted.subarray(0,12));
  decipher.setAuthTag(encrypted.subarray(12,28));
  return Buffer.concat([decipher.update(encrypted.subarray(28)),decipher.final()]);
}
const temp=mkdtempSync(join(tmpdir(),'jade-release-'));
try {
  const encrypted=Buffer.from(readdirSync('npl-release').filter(name=>/^\d{3}\.txt$/.test(name))
    .sort().map(name=>readFileSync(join('npl-release',name),'utf8').trim()).join(''),'base64');
  const tgz=join(temp,'npl.tar.gz');
  writeFileSync(tgz,decrypt(encrypted));
  const unpack=join(temp,'npl');
  mkdirSync(unpack);
  const extract=spawnSync('tar',['-xzf',tgz,'-C',unpack],{stdio:'inherit'});
  if (extract.status!==0) throw new Error('NPL archive could not be extracted.');
  const audioPatch=Buffer.from(readFileSync('npl-release/name-audio.txt','utf8').trim(),'base64');
  writeFileSync(join(unpack,'review','name-may.mp3'),decrypt(audioPatch));
  const reviewPatch=Buffer.from(readFileSync('npl-release/review-ui.txt','utf8').trim(),'base64');
  const reviewFiles=JSON.parse(gunzipSync(decrypt(reviewPatch)).toString('utf8'));
  // Bind the student picture pages to the existing private NPL bundle.
  const pack=readFileSync('npl-release/scene-pack.bin');
  const sceneKey=createHash('sha256').update('npl-student-scenes-v1').update(reviewFiles['data.js']).digest();
  const decoder=createDecipheriv('aes-256-gcm',sceneKey,pack.subarray(0,12));
  decoder.setAuthTag(pack.subarray(12,28));
  const pages=Buffer.concat([decoder.update(pack.subarray(28)),decoder.final()]);
  if(spawnSync('tar',['-xzf','-','-C',join(unpack,'review')],{input:pages}).status!==0) throw Error('Speaking pictures missing');
  addNplAudioControls(reviewFiles);
  enhanceReview(reviewFiles);
  for(const name of ["listening-media","practice-media","prompt-media","model-media","extra-media","more-media","voice0","voice1","voice2","voice3","pix0","pix1","pix2","pix3"]){
  const media=spawnSync("tar",["-xzf","npl-release/"+name+".tgz","-C",join(unpack,"review")],{stdio:"inherit"});
  if(media.status!==0) throw Error("Could not install listening media");
  }
  checkVoice(join(unpack,"review"));
  const art=JSON.parse(readFileSync('scripts/review/pictures.json','utf8'));
  const imageDir=join(unpack,'review','pix');
  for(const id of Object.values(art.ids)){
    const bytes=readFileSync(join(imageDir,id+'.webp'));
    if(bytes.toString('ascii',8,12)!=='WEBP'||bytes.readUInt32LE(4)+8!==bytes.length)throw Error('Damaged picture '+id);
  }
  for(const bank of [art.pre,art.star])for(const topic of bank)for(const [term,,key] of topic){
    if(!art.ids[art.alias[key]||key])throw Error('Missing picture for '+term);
  }
  writeFileSync(join(unpack,'review','illustrations.js'),'const art='+JSON.stringify(art)+';\n'+readFileSync('scripts/review/art.js','utf8'));
  for (const name of ['app.js','data.js','style.css','index.html']) {
    if (typeof reviewFiles[name] !== 'string') throw new Error('NPL review update is missing '+name);
    writeFileSync(join(unpack,'review',name),reviewFiles[name]);
  }
  const listeningPatch=Buffer.from(readdirSync('npl-release').filter(name=>/^spelling-\d{3}\.txt$/.test(name))
    .sort().map(name=>readFileSync(join('npl-release',name),'utf8').trim()).join(''),'base64');
  const tracks=JSON.parse(gunzipSync(decrypt(listeningPatch)).toString('utf8'));
  for (const name of ['spell-anna.mp3','spell-ben.mp3','spell-tom.mp3','spell-lucy.mp3']) {
    if (typeof tracks[name] !== 'string') throw new Error('NPL listening update is missing '+name);
    writeFileSync(join(unpack,'review',name),Buffer.from(tracks[name],'base64'));
  }
  const starter=join(unpack,'starters');
  mkdirSync(starter,{recursive:true});
  for (const group of ['starters-pages','starters-study']) {
    const parts=readdirSync('npl-release').filter(f=>f.startsWith(group+'-')&&f.endsWith('.bin')).sort();
    const buf=Buffer.concat(parts.map(f=>readFileSync(join('npl-release',f))));
    const dec=createDecipheriv('aes-256-gcm',sceneKey,buf.subarray(0,12));
    dec.setAuthTag(buf.subarray(12,28));
    const payload=Buffer.concat([dec.update(buf.subarray(28)),dec.final()]);
    if(spawnSync('tar',['-xzf','-','-C',starter],{input:payload}).status!==0)throw Error('Starters resources missing');
  }
  for(const f of ['index.html','learn.js','class.css'])cpSync(join('starter',f),join(starter,f));
  cpSync('starter/hub.html',join(unpack,'index.html'));
  cpSync(unpack,'public/npl',{recursive:true});
  const vars=join(temp,'runtime.json');
  writeFileSync(vars,JSON.stringify(runtime),{mode:0o600});
  if (process.argv.includes('--prepare-only')) {
    console.log('NPL assets decrypted successfully.');
  } else {
    const output=join(temp,'version.jsonl');
    const upload=spawnSync('npx',['--yes','wrangler@4.102.0','versions','upload','--secrets-file',vars],{
      stdio:'inherit',env:{...process.env,WRANGLER_OUTPUT_FILE_PATH:output}
    });
    if(upload.status!==0) throw new Error('Worker version upload failed ('+(upload.signal||upload.status)+').');
    const record=readFileSync(output,'utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line))
      .find(value=>value.type==='version-upload'&&value.worker_name==='study-with-jade');
    if(!record||!/^[0-9a-f-]{36}$/i.test(record.version_id)) throw new Error('Wrangler did not return the uploaded version ID.');
    const deployed=spawnSync('npx',['--yes','wrangler@4.102.0','versions','deploy',record.version_id+'@100%','--yes'],{stdio:'inherit'});
    if(deployed.status!==0) throw new Error('Worker traffic update failed ('+(deployed.signal||deployed.status)+').');
  }
} finally {
  rmSync(temp,{force:true,recursive:true});
}
