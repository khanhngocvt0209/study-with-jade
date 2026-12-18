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

// Only the public recipient key is distributed. The catalog is unpacked in the build workspace.
const {createPrivateKey,createPublicKey,createHmac,diffieHellman,hkdfSync}=await import('node:crypto');
const seed=createHmac('sha256',Buffer.from(secret,'hex')).update('jade-teacher-catalog-x25519-v1').digest();
const recipient=createPrivateKey({key:Buffer.concat([Buffer.from('302e020100300506032b656e04220420','hex'),seed]),format:'der',type:'pkcs8'});
const library='public/teacher-resources';
writeFileSync(join(library,'recipient.txt'),createPublicKey(recipient).export({format:'der',type:'spki'}).toString('base64'));
if (readdirSync('scripts').includes('teacher-catalog.enc')) {
 const packed=Buffer.from(readFileSync('scripts/teacher-catalog.enc','utf8').trim(),'base64');
 const ephemeral=createPublicKey({key:packed.subarray(0,44),format:'der',type:'spki'});
 const shared=diffieHellman({privateKey:recipient,publicKey:ephemeral});
 const nonce=packed.subarray(44,56);
 const key=hkdfSync('sha256',shared,nonce,'jade-catalog-v1',32);
 const dec=createDecipheriv('aes-256-gcm',key,nonce);
 dec.setAuthTag(packed.subarray(56,72));
 const raw=gunzipSync(Buffer.concat([dec.update(packed.subarray(72)),dec.final()]),{maxOutputLength:5000000});
 const catalog=JSON.parse(raw);
 if(catalog.schemaVersion!==1||!catalog.resources?.length)throw Error('Invalid teacher catalog');
 writeFileSync(join(library,'catalog.json'),raw);
}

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
  addNplAudioControls(reviewFiles);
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
