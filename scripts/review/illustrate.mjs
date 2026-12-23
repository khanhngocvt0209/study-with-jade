import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
export function illustrate(files){
 let app=files['app.js'];
 const edit=(a,b)=>{if(!app.includes(a))throw Error('Missing picture target '+a);app=app.replaceAll(a,()=>b)};
 files['index.html']=files['index.html'].replaceAll('voice-6','deck-9');
 files['style.css']+='\n'+read('art.css');
 files['data.js']+='\nconst art='+read('pictures.json')+';\n'+read('art.js');
 edit("['home','⌂','Home'],","['home','⌂','Home'], ['gallery','Ab','Vocabulary'],");
 edit('q.id,q.audio,q.prompt,q.q,q.script','q.id,q.artKey,q.audio,q.prompt,q.q,q.script');
 edit('const points =',read('illustrate.js')+'\nconst points =');
 edit("if(['yn','gap','echo'].includes(page))", "if(/^(cards|say)[0-4]$/.test(page)){const i=Number(page.at(-1));wordDeck(main,frame,art.pre[i],unitLabel(reviewUnits[i]),'gallery'+i,page.startsWith('say'),false)}else if(/^gallery[0-4]?$/.test(page))artGallery(Number(page.slice(7)||0));else if(['yn','gap','echo'].includes(page))");
 edit("const active = page.match", "const active = /^(gallery|look|cards|say)/.test(page)?'gallery':page.match");
 edit("tile('yn','?','Yes / No'", "tile('gallery','Ab','Vocabulary','Flashcards, speaking cards and picture games.','157 pictures · 5 units')}\n  ${tile('yn','?','Yes / No'");
 edit("function viewCard(c){","function viewCard(c){\n const artCard=talkArt(c);if(artCard)return artCard;");
 edit("asset(drawings[k]+'.webp')","artSrc(k==='flying'?'flying a kite':k==='piano'?'playing the piano':k)");
 edit("asset(key+'.webp')","artSrc(key)");
 edit('${visualChoice(question,option)}','${listeningPictures(question,option)}');
 const section=(a,b,replacement)=>{
  const start=app.indexOf(a),end=app.indexOf(b,start);
  if(start<0||end<=start)throw Error('Missing section '+a);
  app=app.slice(0,start)+replacement+app.slice(end)
 };
 section("function visualChoice(","const {cards:talkCards","");
 section(" if(c.pic.startsWith('test')){"," if(paintBox[c.pic])",
  ` if(c.pic.startsWith('test'))return '<div class="freshScene">'+illustrated(c.pic.slice(0,5),'testPicture').repeat(c.pic.endsWith('x2')?2:1)+'</div>';\n`);
 section("${quiz.id==='contrast'&&quiz.index===0","${question.pics?",'${visualPrompt(question)}\n ');
 edit('${escape(question.prompt)}</h2>','${escape(picturePrompt(question))}</h2>');
 edit('question.mode||',"(question.mode==='Read the clue'?'Look and choose':question.mode)||");
 edit("Complete the words with the help of a clue.","Look at the pictures and complete the words.");
 edit("<span>'+z+'</span><i></i>",`<span>'+z+'</span>'+illustrated(k==='beside'?'next to':k,'zonePic')+'<i></i>`);
 edit("const lead=question.gap?", "const lead=question.artKey?'Look at the picture. Choose the matching word.':question.gap?");
 edit("frame((quiz.id.startsWith('gap')?", "frame((quiz.id.startsWith('look')?'<a class=\"return\" href=\"#gallery'+quiz.id.at(-1)+'\">Picture words</a>':quiz.id.startsWith('gap')?");
 edit("escape(q.prompt)+'</h2>'+audioControls(q.promptAudio", "escape(q.prompt)+'</h2>'+sceneFor(q)+audioControls(q.promptAudio");
 edit("Read the clue. Choose the short answer.","Look at the picture. Choose the short answer.");
 edit("Use the clue. Choose the correct short answer.","Look, listen and choose the short answer.");
 edit('Read the clue. Type the missing letters or the whole word.','Look at the picture. Type the missing letters or the whole word.');
 edit('Read each clue and choose the correct short answer.','Look at each picture and choose the correct short answer.');
 edit('Write the whole word or just the missing letters.', 'Look at the picture. Write the word or the missing letters.');

 edit("Look at the number, then choose or write the short answer.","Look at the picture, then choose or write your answer.");
 edit(" updateNav();"," updateNav();soundSwitch(main);");
 edit(" if(player){"," main.querySelector('.wordDeck audio')?.pause();if(player){");
 edit('if(!ok)missed.push(x);','answerTone(ok);if(!ok)missed.push(x);');
 edit('quiz.checked=true;', 'quiz.checked=true;answerTone(correct);');
 edit('attempt.correct=score;', 'attempt.correct=score;answerTone(score);');
 edit('for(const option of buttons) option.disabled=true;', 'answerTone(record.correct);for(const option of buttons) option.disabled=true;');
 edit('<div class="talkstart"><a href="#talk-random"', '<div class="talkstart"><a href="#gallery" class="btn secondary">Vocabulary cards</a><a href="#talk-random"');
 files['app.js']=app;
}
