import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
export function illustrate(files){
 let app=files['app.js'];
 const edit=(a,b)=>{if(!app.includes(a))throw Error('Missing picture target '+a);app=app.replaceAll(a,()=>b)};
 files['index.html']=files['index.html'].replaceAll('voice-6','pix-8');
 files['style.css']+='\n'+read('art.css');
 files['data.js']+='\nconst art='+read('pictures.json')+';\n'+read('art.js');
 edit("['home','⌂','Home'],","['home','⌂','Home'], ['gallery','Ab','Picture words'],");
 edit('q.id,q.audio,q.prompt,q.q,q.script','q.id,q.artKey,q.audio,q.prompt,q.q,q.script');
 edit('const points =',read('illustrate.js')+'\nconst points =');
 edit("if(['yn','gap','echo'].includes(page))", "if(/^gallery[0-4]?$/.test(page))artGallery(Number(page.slice(7)||0));else if(['yn','gap','echo'].includes(page))");
 edit("const active = page.match", "const active = /^(gallery|look)/.test(page)?'gallery':page.match");
 edit("tile('yn','?','Yes / No'", "tile('gallery','Ab','Picture words','Look, say and tap to check. Then play Look & choose.','157 pictures · 5 units')}\n  ${tile('yn','?','Yes / No'");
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
 files['app.js']=app;
}
