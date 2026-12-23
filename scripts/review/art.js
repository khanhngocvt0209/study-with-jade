const artSrc=key=>'/npl/review/pix/'+art.ids[art.alias[key]||key]+'.webp';
const hasArt=k=>Object.hasOwn(art.ids,art.alias[k]||k);
function illustrated(k,cls='artPic'){
 if(!hasArt(k))return '';
 return '<img class="'+cls+'" src="'+artSrc(k)+'" alt="Picture clue" decoding="async">'
}
function pictureGroup(k,n=1){
 return '<div class="artGroup count'+n+'">'+illustrated(k).repeat(n)+'</div>'
}
function optionalHint(s){
 return '<details class="artHint"><summary>Hint</summary><p>'+s+'</p></details>'
}
const sameScene=[
 ['man','dad','father','daddy'],['mum','mummy','mother','woman'],['grandma','grandmother'],['grandfather','grandpa'],
 ['children','child','cousin','son','daughter','brother','sister','grandson','granddaughter','grandson','baby'],
 ['drink','drinking','water'],['supper','dinner','food','breakfast','lunch'],['TV','television'],
 ['house','at home','home'],['room','living room','hall'],['play','playing games','playing','playing board games'],
 ['swimming','swimming in the sea','swim'],['jumping','jumping in the park'],['reading stories','reading books','reading a book'],
 ['singing','singing songs'],['making a cake','making cakes'],['fishing','fishing with Dad'],['ride','ride a horse','ride a bike'],
 ['near','next to','at'],['ear','ears'],['leg','foot'],['head','face','hair'],['eye','eyes'],['photo','picture','painting'],
 ['glass','glasses'],['angry','sad'],['new','clean'],['going','at home'],['alphabet','letter'],['table','desk'],
 ['big','small','tall','short','thin','long','fat'],['meat','chicken','fish'],['jacket','coat'],['handbag','bag'],
 ['shoe','shoes'],['spider','animal'],['pond','lake'],['drawing pictures','painting'],['hobby','sport','doing sport'],
 ['hockey','tennis','table tennis','badminton'],['kick','playing football','football','kick the ball'],['jeans','trousers'],
 ['apple juice','orange juice','juice','lemonade','soda'],['lemon','lime'],['like','love','want'],['bread','breakfast','sandwich']
];
function differentWord(a,b){
 return a[2]!==b[2]&&a[0]!==b[0]&&a[1]!==b[1]&&!sameScene.some(s=>s.includes(a[0])&&s.includes(b[0]))
}
