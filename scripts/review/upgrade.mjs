import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
export function upgrade(files){
 let app=files['app.js'];
 function edit(a,b){
  if(!app.includes(a))throw Error('Pre-Starters source changed: '+a);
  app=app.replaceAll(a,()=>b)
 }
 files['index.html']=files['index.html'].replaceAll('rounds-5','voice-6');
 files['data.js']+='\nconst lessonVoice='+read('speech.json')+';\n';
 files['style.css']+='\n.echo{max-width:760px;margin:auto}.echo .prompt{margin:12px 0;font-size:clamp(1.35rem,4vw,2rem)}.echo #cue{color:#135b70;font-weight:700;text-align:center}.gapped{letter-spacing:.12em;overflow-wrap:anywhere}.echo .rewind button{min-height:36px}.echo .npl-audio{padding:8px}';
 edit("['grammar','?','Yes / No']", "['yn','?','Yes / No'], ['shadow','Ab','Shadowing'], ['echo','♪','Listen & repeat'], ['gap','Ab','Missing letters'], ['grammar','?','Picture quiz']");
 edit('paths[k]||paths.read',"paths[({yn:'grammar',gap:'vocab',shadow:'speak',echo:'speak'})[k]||k]||paths.read");
 edit("tile('grammar','?','Yes / No'", "tile('yn','?','Yes / No','Is it, Do you, Has it got, Is there and Are there.','5 sets + Mix')}\n  ${tile('shadow','Ab','Shadowing','Listen and copy each question and answer.','30 dialogues')}\n  ${tile('echo','♪','Listen & repeat','Listen to a question and answer. Say each line aloud.','50 dialogues')}\n  ${tile('gap','Ab','Missing letters','Complete the words with the help of a clue.','5 units + Mix')}\n  ${tile('grammar','?','Picture quiz'");
 edit('const points =',read('practise.js')+'\nconst points =');
 edit("if(page==='listen')listeningHome();",`audioSpeed=1;
 if(['yn','gap','echo'].includes(page))practiceMenu(page);
 else if(page==='talk-mix')mixSetup();
 else if(page==='shadow')shadowHome();
 else if(/^shadow([06789]|mix)$/.test(page))shadowRound(page.slice(6));
 else if(/^echo([0-4]|mix)$/.test(page))echoLesson(page);
 else if(page==='listen')listeningHome();`);
 edit("const active = page.startsWith('talk-')","const active = page.match(/^(yn|gap|echo|shadow)/)?.[1] || (page.startsWith('talk-')");
 edit("? 'read' : page;","? 'read' : page);");
 edit("function startQuiz(id, questions, retry=false){",`function startQuiz(id, questions, retry=false){
 if(id.startsWith('gap'))questions=(questions||catalog[id].items).map(q=>({...q,...maskWord(q.answer)}));`);
 edit("const oral=projectable&&answerMode", "const oral=projectable&&!question.gap&&answerMode");
 edit('${projectable?`<button','${projectable&&!question.gap?`<button');
 edit('<h2 class="prompt" tabindex="-1">${escape(question.prompt)}','<h2 class="prompt ${question.gap?"gapped":""}" tabindex="-1">${escape(question.prompt)}');
 edit("const lead=spec.unit ||", "const lead=question.gap?'Write the whole word or just the missing letters.':quiz.id.startsWith('yn')?'Use the clue. Choose the correct short answer.':spec.unit ||");
 edit('frame((isAudio(quiz.id)?',`frame((quiz.id.startsWith('gap')?'<a class="return" href="#gap">All units</a>':quiz.id.startsWith('yn')?'<a class="return" href="#yn">All question types</a>':isAudio(quiz.id)?`);
 edit("audioControls('sounds/p'+idx", "audioControls(mode==='write'?'voice/w'+idx:'sounds/p'+idx");
 edit("escape(x.script.replaceAll('|',' '))","escape(mode==='write'?lessonVoice.write[idx].script:x.script.replaceAll('|',' '))");
 edit("const speeds = [0.5, 0.65, 0.75, 0.8, 0.9, 1, 1.25, 1.5, 2];","const speeds = [0.8, 0.9, 1, 1.1, 1.25];");
 edit("(window.offlineAssets?.[key+'.mp3'] || asset(key+'.mp3')+'?v=rounds-5')","(key.startsWith('voice/')?asset(key+'.wav')+'?v=voice-6':(window.offlineAssets?.[key+'.mp3'] || asset(key+'.mp3')+'?v=rounds-5'))");
 edit("try{localStorage.setItem('npl-clear-speed-v1',speed.value)}catch{}","");
 edit("try{const value=Number(localStorage.getItem('npl-clear-speed-v1'));if([.5,.65,.75,.8,.9,1,1.25,1.5,2].includes(value))audioSpeed=value}catch{}","");
 edit('if (!request.signal.aborted) showError();',"if (!request.signal.aborted) clip.src=src;");
 files['app.js']=app;
}
