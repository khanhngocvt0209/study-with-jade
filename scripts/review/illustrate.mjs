import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
export function illustrate(files){
 let app=files['app.js'];
 const edit=(a,b)=>{if(!app.includes(a))throw Error('Missing picture target '+a);app=app.replaceAll(a,()=>b)};
 files['index.html']=files['index.html'].replaceAll('voice-6','pix-7');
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
 edit('${question.clue?','${visualPrompt(question)}\n ${question.gap||question.promptAudio?.startsWith("voice/q")?optionalHint(escape(question.clue)):question.clue?');
 edit("const lead=question.gap?", "const lead=question.artKey?'Look at the picture. Choose the matching word.':question.gap?");
 edit("frame((quiz.id.startsWith('gap')?", "frame((quiz.id.startsWith('look')?'<a class=\"return\" href=\"#gallery'+quiz.id.at(-1)+'\">Picture words</a>':quiz.id.startsWith('gap')?");
 edit("escape(q.prompt)+'</h2>'+audioControls(q.promptAudio", "escape(q.prompt)+'</h2>'+sceneFor(q)+audioControls(q.promptAudio");
 edit("Read the clue. Choose the short answer.","Look at the picture. Choose the short answer.");
 edit("Use the clue. Choose the correct short answer.","Look, listen and choose the short answer.");
 edit('Read the clue. Type the missing letters or the whole word.','Look at the picture. Type the missing letters or the whole word.');
 edit('Read each clue and choose the correct short answer.','Look at each picture and choose the correct short answer.');
 edit('Write the whole word or just the missing letters.', 'Look at the picture. Write the word or the missing letters.');

 files['app.js']=app;
}
