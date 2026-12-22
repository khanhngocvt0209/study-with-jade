// Remember the first item, including across a reload in the same tab.
const lastFirst=new Map();
function fresh(key,items,randomise=true){
 const list=randomise?shuffled(items):items.slice();
 if(list.length<2)return list;
 const id='pre-round:'+key;
 const signature=q=>JSON.stringify([q.id,q.audio,q.prompt,q.q,q.script,q.pics,q.text,q.clue,Array.isArray(q)?q.at(-1):null]);
 let last=lastFirst.get(id);
 try{last=sessionStorage.getItem(id)||last}catch{}
 if(signature(list[0])===last){
  const i=list.findIndex(q=>signature(q)!==last);
  if(i>0)[list[0],list[i]]=[list[i],list[0]];
 }
 const first=signature(list[0]);
 lastFirst.set(id,first);
 try{sessionStorage.setItem(id,first)}catch{}
 return list;
}
function newQuiz(id,items){
 return fresh(id,items).map(q=>q.options&&!q.panels&&!q.match&&!q.options.includes('True (T)')?
  {...q,options:shuffled(q.options)}:q);
}
function newReading(spec){
 const q=spec.questions,k='read-'+spec.id;
 const questions=spec.type==='mixed'?[...fresh(k,q.slice(0,2)),...fresh(k+'-short',q.slice(2))]:fresh(k,q);
 return {...spec,questions};
}
function newTest(mode){
 const cards=mockSets[Number(mode.at(-1))-1].map(id=>talkCards.find(c=>c.id===id));
 return [...fresh(mode+'A',cards.slice(0,4)),...fresh(mode+'B',cards.slice(4,6)),...fresh(mode+'C',cards.slice(6))];
}
