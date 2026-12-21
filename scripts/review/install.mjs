import { readFileSync } from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
export function enhanceReview(files){
 const rows=JSON.parse(read('bank.json'));
 if(rows.length!==120||rows.some(q=>!q.options.includes(q.answer))) throw Error('Invalid listening bank');
 files['data.js']+='\nconst soundBank='+JSON.stringify(rows)+';\n';
 files['style.css']+='\n'+read('play.css');
 files['index.html']=files['index.html'].replace(/\?v=[^"]+/g,'?v=play-2');
 let app=files['app.js'];
 function edit(a,b){
  if(!app.includes(a))throw Error('Review source changed: '+a);
  app=app.replaceAll(a,()=>b)
 }
 edit('const points =',read('listen.js')+'\nconst points =');
 edit('${icon}</span>','${glyph(id)}</span>');
 edit("['listen','♪','Listening'], ","");
 edit("['home','⌂','Home'],","['home','⌂','Home'], ['listen','♪','Listening'],");
 edit("const active = readings","const active = isAudio(page)||page==='classic'?'listen':readings");
 edit('if(Object.hasOwn(catalog,page)) {',`if(page==='listen')listeningHome();
 else if(page==='classic')startQuiz('listen');
 else if(/^sound-mix-[012]$/.test(page)){level=Number(page.slice(-1));startSoundMix()}
 else if(Object.hasOwn(catalog,page)) {
  if(page.startsWith('sound-')) level=Number(page.slice(-1));`);
 edit("quiz.id==='mix'?mixSpec:catalog[quiz.id]","quiz.id==='sound-mix'?mixAudio:quiz.id==='mix'?mixSpec:catalog[quiz.id]");
 edit("quiz.id==='listen'?", "isAudio(quiz.id)?");
 edit("frame(heading(spec.title,lead,Boolean(spec.unit))+", "frame((isAudio(quiz.id)?'<a class=\"return\" href=\"#listen\">All listening</a>':'')+heading(spec.title,lead,Boolean(spec.unit))+");
 edit("id!=='mix' && !ungraded","id!=='mix' && id!=='sound-mix' && !ungraded");
 edit("const title=id==='mix'?", "const title=id==='sound-mix'?mixAudio.title:id==='mix'?");
 edit("onclick=id==='mix'?mixHome:", "onclick=id==='sound-mix'?startSoundMix:id==='mix'?mixHome:");
 edit('Start full activity again\'}</button>', 'Play again\'}</button>${isAudio(id)?\'<a class="btn secondary" href="#listen">All listening</a>\':\'\'}');
 edit('controls.querySelector(\'audio\');',"controls.querySelector('audio'); replayButtons(controls,clip);");
 edit('let audioSpeed = 1;',`let audioSpeed = .9;
 try{const value=Number(localStorage.getItem('npl-speed'));if([.5,.65,.75,.8,.9,1,1.25,1.5,2].includes(value))audioSpeed=value}catch{}`);
 edit('0.5, 0.75, 0.9','0.5, 0.65, 0.75, 0.8, 0.9');
 edit('audioSpeed = Number(speed.value);',`audioSpeed = Number(speed.value);
   try{localStorage.setItem('npl-speed',speed.value)}catch{}
   for(const other of main.querySelectorAll('.npl-audio')){
    other.querySelector('select').value=speed.value;
    const a=other.querySelector('audio');a.defaultPlaybackRate=audioSpeed;a.playbackRate=audioSpeed;
   }`);
 edit('Look closely, read for clues, and practise your short answers.', 'Listen, look and play!');
 edit('href="#grammar">Practise Yes / No','href="#listen">Start listening');
 edit('href="#contrast">It is / I do','href="#grammar">Yes / No');
 const art=app.slice(app.indexOf('<div class="hero-art"'),app.indexOf('</section>',app.indexOf('<div class="hero-art"')));
 edit(art,'<div class="hero-art">${bunny}</div>');
 edit('Hear the letters, choose a name, and listen for numbers, pictures and familiar sentences.', 'Letters, numbers, names and stories. Pick a level or try a mix.');
 edit("listening.length+' audio questions'","(soundBank.length+listening.length)+' audio questions'");
 edit("listen:{title:'Listening'", "listen:{title:'Original listening'");
 edit('<a href="#${id}">${activity.title}', '<a href="#${id===\'listen\'?\'classic\':id}">${activity.title}');
 edit('<span class="option-letter" aria-hidden="true">${letter}</span>',"${question.audio?.startsWith('sounds/0')&&Number(question.audio.slice(-3))<30?'':'<span class=\"option-letter\" aria-hidden=\"true\">'+letter+'</span>'}");
 edit('class="option" type="button" aria-pressed="false" aria-label=', 'class="option ${option.length>12?"wide":""}" type="button" aria-pressed="false" aria-label=');
 edit('${question.panels?`<span>Picture ', '${visualChoice(question,option)}${question.panels?`<span>Picture ');
 files['app.js']=app;
}
