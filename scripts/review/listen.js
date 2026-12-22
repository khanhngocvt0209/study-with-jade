const listeningSets = [
 ['Letters','A to Z','letters'],['Numbers','1 to 20','numbers'],['Names','Listen and spell','names'],
 ['Hello','Colours & things','hello'],['Unit 6','Look at us!','body'],['Unit 7','We love school!','school'],
 ['Unit 8','In the playground','sport'],['Unit 9','My hobbies','music']
];
const levels=['Easy','Medium','Challenge'];
const roundKey=(i,l)=>'sound-'+i+'-'+l;
let level=0;
for(let i=0;i<8;i++)for(let l=0;l<3;l++){
 const start=i*15+l*5;
 catalog[roundKey(i,l)]={title:listeningSets[i][0]+' · '+levels[l],items:soundBank.slice(start,start+5).concat(soundBank.slice(120+start,125+start))};
}
const mixAudio={title:'Listening mix'};
const isAudio=id=>id==='listen'||id.startsWith('sound-');
const paths={
 home:'M3 11L12 3L21 11V21H15V14H9V21H3Z',
 listen:'M3 15V12A9 9 0 0 1 21 12V15M3 13H7V20H5Q3 20 3 18ZM21 13H17V20H19Q21 20 21 18Z',
 speak:'M9 5A3 3 0 0 1 15 5V12A3 3 0 0 1 9 12ZM5 11A7 7 0 0 0 19 11M12 18V22M9 22H15',
 read:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 grammar:'M3 7L6 10L11 4M14 6H21M3 15L9 21M9 15L3 21M14 18H21',
 contrast:'M3 5H16V15H10L5 19V15H3ZM17 10H21V21L17 18H14',
 mix:'M2 6H6C11 6 13 18 18 18H22M18 14L22 18L18 22M2 18H6L9 15M14 9L17 6H22M18 2L22 6L18 10',
 vocab:'M4 15L16 3L21 8L9 20L3 21ZM13 6L18 11M4 15L9 20',
 progress:'M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V21M7 21H17',
 letters:'M2 19L7 5L12 19M4 14H10M15 5H18Q24 8 18 12H15V5M15 12H19Q25 16 19 19H15Z',
 numbers:'M2 8L6 5V19M2 19H10M13 9C13 3 22 3 21 9L13 19H22',
 names:'M3 5H21V20H3ZM6 16Q9 12 12 16M7 10A2 2 0 1 0 11 10A2 2 0 1 0 7 10M15 10H18M15 14H18',
 hello:'M12 2C5 2 2 7 2 12S6 22 12 22C16 22 11 15 17 15C25 15 23 2 12 2ZM7 11H7.4M11 7H11.4M16 8H16.4M7 16H7.4',
 body:'M12 2A10 10 0 1 0 12.1 2M8 10V9M16 10V9M8 14Q12 19 16 14',
 school:'M4 21V10L12 4L20 10V21ZM10 21V15H14V21M12 4V1H17V4ZM12 10V11',
 sport:'M12 2A10 10 0 1 0 12.1 2M2 12H22M12 2V22M5 5Q12 12 5 19M19 5Q12 12 19 19',
 music:'M9 17V5L21 2V15M9 17A3.5 3 0 1 1 2 17A3.5 3 0 1 1 9 17M21 15A3.5 3 0 1 1 14 15A3.5 3 0 1 1 21 15M9 9L21 6',
 replay:'M3 10A9 9 0 1 1 4 17M3 4V10H9',
 back:'M11 5L2 12L11 19ZM22 5L13 12L22 19Z'
};
function glyph(k){return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[k]||paths.read)+'"/></svg>'}
const bunny='<div class="bun" aria-hidden="true"><i></i><i></i><b></b><em></em><u></u><span></span></div>';
function listeningHome(){
 const groups=[...listeningSets,['Mix','All topics','mix']];
 frame('<section class="sky"><div><p>HELLO &amp; UNITS 6–9</p><h1>Listening</h1><strong>Pick a level and a topic.</strong></div>'+bunny+'</section>'+playLinks()+
 '<div class="levels" role="group" aria-label="Level">'+levels.map((n,i)=>'<button aria-pressed="'+(level===i)+'">'+(i+1)+' · '+n+'</button>').join('')+'</div>'+
 '<div class="cards sounds">'+groups.map(([title,sub,icon],i)=>{
 const k=roundKey(i,level);
 return '<a class="tile" href="#'+(i===8?'sound-mix-'+level:k)+'"><span class="icon-tile">'+glyph(icon)+'</span><h3>'+title+'</h3><p>'+sub+'</p><span class="meta">'+(i===8?'8 questions':results[k]===undefined?'10 questions':'Best: '+results[k]+' / 10')+'</span></a>';
 }).join('')+'</div><a class="btn secondary classic" href="#classic">Original listening · '+listening.length+' questions</a>');
 main.querySelectorAll('.levels button').forEach((b,i)=>b.onclick=()=>{level=i;listeningHome();main.querySelectorAll('.levels button')[i].focus({preventScroll:true})});
}
function startSoundMix(){
 const pool=listeningSets.map((_,i)=>shuffled(catalog[roundKey(i,level)].items)[0]);
 mixAudio.title='Mix · '+levels[level];
 startQuiz('sound-mix',shuffled(pool));
}
function replayButtons(controls,clip){
 const bar=document.createElement('div');
 bar.className='rewind';
 bar.innerHTML='<button type="button">'+glyph('replay')+'Replay</button><button type="button">'+glyph('back')+'2 sec</button>';
 controls.append(bar);
 for(const [i,b] of [...bar.children].entries()){
  b.disabled=true;
  clip.addEventListener('loadedmetadata',()=>b.disabled=false);
  b.onclick=()=>{clip.currentTime=i?Math.max(0,clip.currentTime-2):0;clip.play().catch(()=>{controls.querySelector('.audio-status').textContent='Tap play to listen.'})};
 }
}
function visualChoice(question,option){
 if(!question.audio?.startsWith('sounds/'))return '';
 const colours={Red:'#ea2d43',Blue:'#3186fd',Pink:'#ffa0cc',Green:'#22b76f',Grey:'#9ca5b0',Yellow:'#ffe342',Orange:'#ff922d',Black:'#202534',White:'#fff',Brown:'#9a542d',Purple:'#a359e6'};
 if(colours[option])return '<i aria-hidden="true" class="paint" style="background:'+colours[option]+'"></i>';
 const pics={Apple:'apple',Kite:'kite',Robot:'robot',Eye:'eye',Ear:'ear',Hand:'hand',Book:'7-1',Pen:'7-3',Ruler:'7-2',Rubber:'7-4',Football:'8-4',Badminton:'8-6','Riding a bike':'8-11',Reading:'9-13',Piano:'9-1','Making cakes':'9-12'};
 if(!question.options.every(k=>pics[k]))return '';
 return '<img alt="" class="pickPic" src="'+escape(asset(pics[option]+'.webp'))+'">';
}
