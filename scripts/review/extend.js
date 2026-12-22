{
 function add(set,unit,q){
  set.push(q);
  mixBank.push({...q,unit});
 }
 for(const [u,key,n,name,ask] of [
  [0,'apple',2,'apples','oranges'],[0,'robot',1,'a robot','a robot'],
  [6,'ear',2,'ears','ears'],[6,'hand',1,'a hand','an eye'],
  [7,'7-1',3,'books','books'],[7,'7-4',1,'a rubber','a pen'],
  [7,'7-3',3,'pens','pencils'],[0,'kite',3,'kites','robots'],
  [6,'eye',2,'eyes','ears'],[7,'7-2',3,'rulers','rulers']
 ])add(grammar,u,pictureCheck(key,n,name,ask,name===ask));
 for(const [u,key,ask,yes] of [
  [0,'apple','an apple',true],[6,'ear','a hand',false],[7,'7-3','a pen',true],
  [0,'kite','a robot',false],[7,'7-1','a book',true],
  [8,null,'playing football',true],[9,null,'drawing animals',false],
  [8,null,'riding a bike',false],[9,null,'flying kites',true],[9,null,'singing songs',true]
 ]){
  const q=key?'Is it '+ask+'?':'Do you like '+ask+'?';
  add(contrast,u,item(q,(key?it:doYou)[yes?0:1],[...it,...doYou],
   key?'Is it …? Use it is or it isn’t.':'Do you …? Use I do or I don’t.',
   key?{pics:[[key,1]]}:{clue:yes?'Say yes.':'Say no.'}));
 }
 for(const [u,prompt,a,b,c] of [
  [0,'I am a fruit. I start with A.','apple','orange','kite'],[0,'What number comes after twelve?','thirteen','eleven','twenty'],
  [6,'I can hear with my ___.','ears','eyes','feet'],[6,'One foot, two ___.','feet','foots','legs'],
  [7,'I use it to rub out pencil marks.','rubber','ruler','book'],[7,'Where can I put my pencils?','pencil case','board','poster'],
  [8,'I kick a ball into a goal.','football','badminton','swimming'],[8,'I ride it. It has two wheels and pedals.','bike','ball','bat'],
  [9,'I use a brush and lots of colours.','painting','singing','fishing'],[9,'I play music on black and white keys.','piano','guitar','drum']
 ])add(vocabulary,u,item(prompt,a,[a,b,c],prompt.includes('___')?prompt.replace('___',a):prompt+' → '+a,{mode:'Read the clue'}));
 for(const [u,id,title,text,rows] of [
  [0,'party','A birthday surprise','Today I am eight. My friend Jill is nine. I have three blue balloons and two red balloons. My cake is yellow.',
   [['Jill is eight.',false,'Jill is nine.'],['There are five balloons.',true,'Three plus two is five.'],['The cake is blue.',false,'The cake is yellow.'],['Two balloons are red.',true,'There are two red balloons.']]],
  [6,'milo','Meet Milo','Milo is my little monster. He has got one big eye and four small ears. His hands are green. He has got two long legs but no feet.',
   [['Milo has two eyes.',false,'He has one eye.'],['His ears are small.',true,'He has four small ears.'],['His hands are green.',true,'Look at the third sentence.'],['He has two feet.',false,'He has no feet.']]],
  [7,'classroom','After class','Ben and I are in the classroom. I put my books in my bag. Ben puts his ruler on the desk. Our teacher is next to the door. She is holding a red pen.',
   [['We are in the ___.','classroom','First sentence.'],['My books are in my ___.','bag','I put my books in my bag.'],['The ruler is on the ___.','desk','Look at what Ben does.'],['The pen is ___.','red','Look at the last sentence.']]],
  [8,'sportsday','Sports day','We are in the playground. Pat and Sue are playing badminton. Tom is running. I am sitting under a tree with my friend Nick. We are watching Tom.',
   [['Pat is playing with Sue.',true,'Pat and Sue play together.'],['Nick is running.',false,'Nick is sitting with me.'],['Who is running?','Tom','Tom is running.'],['What sport are Pat and Sue playing?','badminton','Read the second sentence.']]],
  [9,'sunday','Sunday at home','On Sunday morning May paints a boat. Her brother Dan plays the guitar. After lunch they make cakes with Dad. In the evening May reads a story to Dan.',
   [['Dan paints a boat.',false,'May paints it.'],['They make cakes after lunch.',true,'They make cakes with Dad.'],['What does Dan play?','guitar','Dan plays the guitar.',['the guitar','a guitar']],['Who reads a story?','May','May reads to Dan.']]]
 ]){
  const questions=rows.map(([p,a,t,accept])=>typeof a==='boolean'?readingTF(p,a,t):readingShort(p,a,t,accept));
  readings.push({id,title,text,unitNumber:u,unit:u?'Unit '+u:'Hello',type:u>=8?'mixed':u===7?'complete':'tf',questions});
  for(const q of questions)mixBank.push({...q,text,unit:u});
 }
 for(const [u,n,p,a,b,c] of [
  [0,25,'How old is Sue’s brother?','10','12','2'],[0,26,'How many cats?','3','6','9'],
  [0,27,'How many bats?','7','17','10'],[0,56,'What colour is the kite?','Red','Pink','Blue'],
  [6,70,'How many big eyes?','2','1','3'],[6,73,'What colour are the feet?','Red','Blue','Yellow'],
  [7,85,'How many books in all?','4','2','6'],[7,89,'How many pencils?','10','12','2'],
  [8,101,'How many bats has Tom got?','2','3','5'],[9,116,'When do I go fishing?','Friday','Monday','Sunday']
 ]){
  const source=soundBank[n+120];
  add(listening,u,item(p,a,[a,b,c],source.tip,{audio:source.audio}));
 }
}
