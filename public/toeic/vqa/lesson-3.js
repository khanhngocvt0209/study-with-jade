const review = [
  { prompt: 'The calendar says Friday, December 18. What day is it?', options: ['December', 'Friday', 'The eighteenth'], key: 1, why: 'What day? asks for the day of the week.' },
  { prompt: 'The calendar says Wednesday, December 23. What’s the date?', options: ['Wednesday', 'December thirteen', 'December twenty-third'], key: 2, why: 'Say a date with an ordinal: twenty-third.' },
  { prompt: 'We can deliver the goods ___ 3:30 p.m.', options: ['at', 'on', 'in'], key: 0, why: 'Use at for a clock time.' },
  { prompt: 'I usually check emails ___ the morning.', options: ['at', 'on', 'in'], key: 2, why: 'Use in the morning for a general part of the day.' },
  { prompt: 'We need to confirm PO-410 ___ Wednesday morning.', options: ['at', 'on', 'in'], key: 1, why: 'Use on when you name the day, even with morning or afternoon.' },
  { prompt: 'This is ___ order. We’re waiting for 240 pieces.', options: ['we', 'ours', 'our'], key: 2, why: 'Use our before the noun order.' },
  { prompt: 'PO-411 belongs to the other customers. It’s ___.', options: ['theirs', 'their', 'them'], key: 0, why: 'Theirs can stand alone and means their order.' },
  { prompt: '“Is this shipment yours?” “Yes, it’s ___.”', options: ['my', 'mine', 'me'], key: 1, why: 'Mine can stand alone and means my shipment.' },
];
const listening = [
  { prompt: 'When is the supplier delivering our order?', responses: ['It belongs to them.', 'On Wednesday at three thirty.', 'Two hundred and forty pieces.'], key: 1, why: 'When? asks for a day or time.' },
  { prompt: 'Is purchase order four eleven yours?', responses: ['No, ours is four ten.', 'The delivery is on time.', 'At nine in the morning.'], key: 0, why: 'The speaker corrects the order number and uses ours to say whose it is.' },
];
const reading = [
  { prompt: 'We ___ the order status every morning before we contact the supplier.', options: ['checks', 'checking', 'check', 'to check'], key: 2, why: 'Use the base form check with we in the present simple.' },
  { prompt: 'Please contact the supplier to confirm the ___ date.', options: ['delivered', 'delivering', 'deliver', 'delivery'], key: 3, why: 'Delivery date is the noun phrase for the day an order arrives.' },
];

const workPhrases = [
  ['purchase order', 'đơn đặt hàng', 'Could you check purchase order PO-309?'],
  ['check the order status', 'kiểm tra tình trạng đơn hàng', 'Could you check the order status for me?'],
  ['confirm the delivery date', 'xác nhận ngày giao hàng', 'I’m calling to confirm the delivery date.'],
  ['confirm the quantity', 'xác nhận số lượng', 'Could you confirm the quantity?'],
  ['due on Friday', 'dự kiến giao vào thứ Sáu', 'Our order is due on Friday morning.'],
  ['reschedule the delivery', 'đổi lịch giao hàng', 'Can we reschedule the delivery for Monday?'],
  ['Did you say two p.m.?', 'Bạn vừa nói 2 giờ chiều phải không?', 'Sorry, did you say two p.m.?'],
  ['Just to confirm', 'Để mình xác nhận lại', 'Just to confirm, that’s Friday at two p.m.'],
  ["original delivery slot","khung giờ giao ban đầu","The original delivery slot was Tuesday at nine."],
  ["new delivery slot","khung giờ giao mới","Does the new delivery slot work for your team?"],
  ["move the delivery to Monday","dời lịch giao sang thứ Hai","Can we move the delivery to Monday?"],
  ["push the delivery back","lùi lịch giao hàng","We need to push the delivery back by one day."],
  ["bring the delivery forward","dời lịch giao lên sớm hơn","Could you bring the delivery forward to Thursday?"],
  ["shipment","lô hàng","The shipment contains 300 cotton shirts."],
  ["in stock","còn hàng","The blue shirts are in stock."],
  ["delivery delay","việc giao hàng bị trễ","There is a delivery delay on PO-512."],
  ["check with the supplier","hỏi lại nhà cung cấp","I’ll check with the supplier and get back to you."],
  ["get back to you","phản hồi lại cho bạn","I’ll get back to you by noon."],
  ["send a revised schedule","gửi lịch đã chỉnh sửa","Could you send a revised schedule today?"],
  ["confirm in writing","xác nhận bằng văn bản","Please confirm the new time in writing."],
];

const quickResponses = [
  ['Supplier: Is PO-308 yours?', 'No, that’s theirs. Ours is PO-309.'],
  ['Supplier: When is PO-307 due?', 'It’s due on Monday, December fourteenth, at nine a.m.'],
  ['Supplier: Which order is due on Friday morning?', 'PO-309 is due on Friday morning.'],
  ['New colleague: What do you usually do before a delivery?', 'I usually check the order status and confirm the delivery date.'],
  ['Supplier: We can deliver at two thirty. You did not hear the time clearly.', 'Sorry, did you say two thirty?'],
  ['Supplier: 500 pieces on Friday at 2 p.m. Read these details back.', 'Just to confirm, five hundred pieces on Friday at two p.m.'],
  ['Colleague: The supplier needs one more day. Ask for a revised schedule and a written confirmation.', 'Could you send a revised schedule and confirm the new time in writing?'],
];

quickResponses.push(...[["The supplier offers Friday at noon. Ask for a different day, Monday.", "Could we move the delivery to Monday?"], ["You ordered 300 pieces. The supplier says 330. Correct the quantity.", "Actually, we ordered three hundred pieces."], ["Bay Trading placed PO-316. A colleague asks if it is ours.", "No, it’s theirs. Our order is PO-315."]]);
const classTracks = [
  [
    "What time will the shipment arrive?",
    [
      "By the loading bay.",
      "At three p.m.",
      "Two hundred pieces."
    ],
    1,
    "What time hỏi giờ đến, nên cần một giờ cụ thể."
  ],
  [
    "Which purchase order belongs to your team?",
    [
      "The supplier is in Leeds.",
      "We can deliver tomorrow.",
      "PO-705 is ours."
    ],
    2,
    "Which purchase order yêu cầu xác định mã đơn của nhóm."
  ],
  [
    "Who checks the shipping documents every morning?",
    [
      "Maya usually does.",
      "Please use this form.",
      "At half past nine."
    ],
    0,
    "Who hỏi người kiểm chứng từ. Does thay cho checks."
  ],
  [
    "Could you confirm the quantity for PO-706?",
    [
      "Yes, it’s one hundred and eighty pieces.",
      "We moved it to Friday.",
      "The warehouse is closed."
    ],
    0,
    "Quantity là số lượng sản phẩm, ở đây là 180."
  ],
  [
    "Why did the supplier push the delivery back?",
    [
      "Please call before noon.",
      "There are three boxes.",
      "Some items were out of stock."
    ],
    2,
    "Why hỏi lý do lùi lịch. Một số mặt hàng đã hết."
  ],
  [
    "Is the revised schedule yours?",
    [
      "We send one every week.",
      "No, ours is the one on the left.",
      "It was changed at ten."
    ],
    1,
    "Yours hỏi quyền sở hữu. Ours thay cho our schedule."
  ],
  [
    "When do we need to reply in writing?",
    [
      "The shirts are in stock.",
      "By Thursday afternoon.",
      "No, please send it to Maya."
    ],
    1,
    "By Thursday afternoon cho biết hạn phản hồi bằng văn bản."
  ],
  [
    "Where should I leave the delivery note?",
    [
      "On the desk by the entrance.",
      "I’ll send one tomorrow.",
      "Our order is due on Friday."
    ],
    0,
    "Where yêu cầu vị trí đặt phiếu giao hàng."
  ],
  [
    "Can we bring the delivery forward to Wednesday?",
    [
      "The order number is seven oh six.",
      "The supplier checks it every morning.",
      "I’ll check whether there’s an earlier slot."
    ],
    2,
    "Bring forward là dời lên sớm hơn. Người nghe sẽ kiểm tra khung giờ sớm hơn."
  ],
  [
    "Did you say nine a.m. or nine p.m.?",
    [
      "Nine a.m., before the warehouse gets busy.",
      "Yes, it’s a large shipment.",
      "No, the order is theirs."
    ],
    0,
    "Câu hỏi cần phân biệt sáng và tối. A.m. và before the warehouse gets busy chỉ buổi sáng."
  ]
];
const mode = new URLSearchParams(location.search).get('view') === 'homework' ? 'homework' : 'classroom';
document.querySelector('#classroom').hidden = mode !== 'classroom';
document.querySelector('#homework').hidden = mode !== 'homework';
const activeLink = document.querySelector(mode === 'homework' ? '#home-link' : '#class-link');
activeLink.setAttribute('aria-current', 'page');
activeLink.style.background = 'var(--lesson-accent)';
if (mode === 'homework') {
  setUpHomework();
  const group = [...document.querySelectorAll('.home-group')].find(item => '#' + item.id === location.hash);
  if (group) {
    group.open = true;
    group.scrollIntoView();
  }
} else {
  setUpLesson();
}

function setUpLesson() {
  const cards = document.querySelector('#phrase-cards');
  cards.innerHTML = workPhrases.map(([phrase, meaning, example], i) => `
    <tr>
      <td>${i + 1}</td><th scope="row">${phrase}</th>
      <td lang="vi">${meaning}</td><td>${example}</td>
      <td><button type="button" data-phrase="${i}" aria-label="Listen to ${phrase}">🔊</button></td>
    </tr>`).join('');
  cards.addEventListener('click', event => {
    const speaker = event.target.closest('[data-phrase]');
    if (speaker) window.vqaVoice?.play(workPhrases[Number(speaker.dataset.phrase)][0]);
  });

  const steps = [...document.querySelectorAll('[data-stage]')];
  const panels = [...document.querySelectorAll('[data-lesson-panel]')];
  function selectStage(id, focus = false) {
    if (!steps.some(button => button.dataset.stage === id)) return;
    window.vqaVoice?.stop();
    for (const audio of document.querySelectorAll('#classroom audio')) audio.pause();
    for (const panel of panels) panel.hidden = panel.id !== id;
    for (const button of steps) {
      const active = button.dataset.stage === id;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    if (focus) {
      const heading = document.getElementById(id).querySelector('h2');
      heading.tabIndex = -1;
      heading.focus();
    }
  }
  for (const button of steps) button.addEventListener('click', () => selectStage(button.dataset.stage, true));
  for (const button of document.querySelectorAll('[data-open-stage]')) {
    button.addEventListener('click', () => selectStage(button.dataset.openStage, true));
  }
  selectStage(steps.some(button => '#' + button.dataset.stage === location.hash) ? location.hash.slice(1) : 'phrases');
  const practiceAudio = [...document.querySelectorAll('#classroom audio[controls]')];
  for (const track of practiceAudio) {
    track.addEventListener('play', () => {
      for (const other of practiceAudio) if (other !== track) other.pause();
    });
  }
  const quizzes = document.querySelectorAll('[data-class-quiz]');
  const extra = [
  [
    "What is in the shipment?",
    [
      "Cotton shirts",
      "Wool jackets",
      "Shoes"
    ],
    0,
    "The shipment contains 300 cotton shirts."
  ],
  [
    "How many pieces are in the shipment?",
    [
      "200",
      "300",
      "500"
    ],
    1,
    "The quantity is 300, not the purchase order number."
  ],
  [
    "What was the original day?",
    [
      "Wednesday",
      "Friday",
      "Tuesday"
    ],
    2,
    "The original slot was Tuesday, December 22."
  ],
  [
    "What was the original time?",
    [
      "9 a.m.",
      "2 p.m.",
      "9 p.m."
    ],
    0,
    "At 9 a.m. describes the original slot."
  ],
  [
    "When does Alex need an answer?",
    [
      "Next week",
      "Today",
      "After delivery"
    ],
    1,
    "Alex asks Maya to reply today."
  ],
  [
    "What should Maya confirm?",
    [
      "The fabric price",
      "The payment method",
      "Whether the new time works"
    ],
    2,
    "The final request asks if the new time suits her team."
  ],
  [
    "Who sent the email?",
    [
      "Alex",
      "Maya",
      "A different customer"
    ],
    0,
    "Alex signs the message. Maya is the recipient."
  ]
];
  for(const [i, row] of extra.entries()){
    quizzes[0].querySelector('fieldset:last-of-type').after(buildQuestion('r'+(4+i),i+4,row));
  }
  const reasons = [
  [
    "Alex writes to confirm the new delivery time.",
    "Wednesday at 2 p.m. is the new slot. Tuesday was the original one.",
    "PO-513 belongs to another customer.",
    "The shipment contains 300 cotton shirts.",
    "The quantity is 300, not the purchase order number.",
    "The original slot was Tuesday, December 22.",
    "At 9 a.m. describes the original slot.",
    "Alex asks Maya to reply today.",
    "The final request asks if the new time suits her team.",
    "Alex signs the message. Maya is the recipient."
  ],
  [
    "On đi với thứ, at đi với giờ.",
    "Dùng in the morning khi không nêu ngày cụ thể.",
    "Dùng on trước buổi có thứ cụ thể.",
    "Ours đứng một mình, thay cho our order.",
    "Your là tính từ sở hữu đứng trước revised schedule.",
    "Theirs thay thế cho their documents.",
    "The supplier là số ít nên thêm s.",
    "Sau doesn’t dùng review nguyên mẫu.",
    "We đi với động từ nguyên mẫu ở hiện tại đơn.",
    "Delivery schedule là cụm danh từ chỉ lịch giao hàng."
  ],
  [
    "What time hỏi giờ đến, nên cần một giờ cụ thể.",
    "Which purchase order yêu cầu xác định mã đơn của nhóm.",
    "Who hỏi người kiểm chứng từ. Does thay cho checks.",
    "Quantity là số lượng sản phẩm, ở đây là 180.",
    "Why hỏi lý do lùi lịch. Một số mặt hàng đã hết.",
    "Yours hỏi quyền sở hữu. Ours thay cho our schedule.",
    "By Thursday afternoon cho biết hạn phản hồi bằng văn bản.",
    "Where yêu cầu vị trí đặt phiếu giao hàng.",
    "Bring forward là dời lên sớm hơn. Người nghe sẽ kiểm tra khung giờ sớm hơn.",
    "Câu hỏi cần phân biệt sáng và tối. A.m. và before the warehouse gets busy chỉ buổi sáng."
  ]
];
  quizzes.forEach((quiz,index)=>{
    attachQuiz(quiz,reasons[index],index===2?classTracks:[],quiz.querySelector('[data-class-result]'));
  });
  const prompt = document.querySelector('#response-prompt');
  const model = document.querySelector('#response-model');
  const counter = document.querySelector('#response-number');
  const reveal = document.querySelector('#response-reveal');
  const previous = document.querySelector('#response-prev');
  const next = document.querySelector('#response-next');
  let current = 0;
  const renderPrompt = () => {
    [prompt.textContent, model.textContent] = quickResponses[current];
    counter.textContent = `${current + 1} / ${quickResponses.length}`;
    model.hidden = true;
    reveal.textContent = 'Show model';
    reveal.setAttribute('aria-expanded', 'false');
    previous.disabled = current === 0;
    next.disabled = current === quickResponses.length - 1;
  };
  reveal.addEventListener('click', () => {
    model.hidden = !model.hidden;
    reveal.textContent = model.hidden ? 'Show model' : 'Hide model';
    reveal.setAttribute('aria-expanded', String(!model.hidden));
  });
  previous.addEventListener('click', () => { current -= 1; renderPrompt(); });
  next.addEventListener('click', () => { current += 1; renderPrompt(); });
  renderPrompt();
}

function setUpHomework() {
  const storageKey = 'vqa-lesson-3-homework-v1';
  const form = document.querySelector('#home-form');
  const score = document.querySelector('#home-score');
  const soundStatus = document.querySelector('#sound-status');
  const testSoundButton = document.querySelector('#test-sound');
  const testAudio = new Audio('./lesson-2-audio-check-v3.mp3');
  testAudio.preload = 'none';

  let saved = { answers: {}, plays: {}, speaking: {}, checked: false };
  try { saved = { ...saved, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }; }
  catch { /* The homework still works when browser storage is unavailable. */ }
  const save = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); }
    catch { /* The learner can complete this visit without storage. */ }
  };
  const lesson = 3;
  testSoundButton.onclick=()=>{
    
    VqaPractice.playClip(testAudio).catch(()=>soundStatus.textContent='Please try again.');
  };
  const extended = (arr, additions) => arr.map(q=>[q.prompt,q.options||q.responses,q.key,q.why]).concat(additions);
  const sets = {
    review: extended(review,[
  [
    "Did you call the supplier ___ noon?",
    [
      "at",
      "on",
      "in"
    ],
    0,
    "Use at for a specific point in time."
  ],
  [
    "This carton is ___. My name is on it.",
    [
      "me",
      "my",
      "mine"
    ],
    2,
    "Mine replaces my carton."
  ]
]),
    reading: extended(reading,[
  [
    "Which date is correct for a reminder about a specific day? Please call ___ May 12.",
    [
      "in",
      "on",
      "at"
    ],
    1,
    "On goes before a specific date."
  ],
  [
    "The buyer asked for written ___.",
    [
      "confirm",
      "confirmed",
      "confirmation"
    ],
    2,
    "Written describes the noun confirmation."
  ],
  [
    "The warehouse ___ at eight each day.",
    [
      "opens",
      "opening",
      "open"
    ],
    0,
    "The warehouse is singular and each day indicates a routine."
  ],
  [
    "Please check the figures ___.",
    [
      "care",
      "careful",
      "carefully"
    ],
    2,
    "The adverb describes how to check."
  ],
  [
    "The driver called ___ the afternoon.",
    [
      "on",
      "in",
      "at"
    ],
    1,
    "Use in the afternoon without a named day."
  ],
  [
    "Is this ___ delivery note?",
    [
      "your",
      "yours",
      "you"
    ],
    0,
    "Your comes before a noun."
  ],
  [
    "Did she ___ the schedule yesterday?",
    [
      "sent",
      "send",
      "sending"
    ],
    1,
    "Did takes the base verb."
  ],
  [
    "We expect the goods ___ Friday at the latest.",
    [
      "for",
      "since",
      "by"
    ],
    2,
    "By marks the deadline."
  ]
]),
    listening: extended(listening,classTracks.slice(0,10-listening.length))
  };
  const offsets = lesson===3 ? {review:1,listening:9,reading:11} : {listening:1,review:5,reading:9};
  const checks=[];
  saved.groups ||= {};
  for(const [name,items] of Object.entries(sets)){
    const block=document.getElementById(name+'-questions');
    const audio=name==='listening';
    const previous={review,reading,listening}[name].length;
    items.forEach((row,i)=>{
      const id=i<previous?offsets[name]+i:name+i;
      const src=audio ? (i<previous ? (lesson===3?'lesson-3-part2-':'l4-home-')+(i+1) : 'l'+lesson+'-part2-class-'+(i-previous+1))+'.mp3' : '';
      const group=buildQuestion('q'+id,i+1,row,src);
      block.append(group);
      group.querySelectorAll('input').forEach((input,j)=>{
        input.checked=saved.answers[id]===j;
        input.onchange=()=>{saved.answers[id]=j; saved.groups[name]=false;score.textContent='';save();};
      });
    });
    const button=document.createElement('button');
    button.type='button';
    button.textContent='Check answers';
    const output=document.createElement('output');
    output.setAttribute('aria-live','polite');
    block.append(button,output);
    const check=attachQuiz(block,items.map(r=>r[3]),audio?items:[],output);
    const run=()=>{
      const points=check();
      if(points!==null){ saved.groups[name]=true;save(); }
      return points;
    };
    button.onclick=run;
    checks.push(run);
    if(saved.groups[name])check();
  }
  form.onsubmit=event=>{
    event.preventDefault();
    const missing=[...form.querySelectorAll('fieldset')].find(f=>!f.querySelector('input:checked'));
    if(missing){
      missing.closest('details').open=true;
      missing.querySelector('input').focus();
      score.textContent='Complete all three sets first.';
      return;
    }
    form.querySelectorAll('.home-group').forEach(g=>g.open=true);
    score.textContent=checks.reduce((sum,run)=>sum+run(),0)+'/30';
  };

  for (const checkbox of document.querySelectorAll('[data-speaking]')) {
    const name = checkbox.dataset.speaking;
    checkbox.checked = !!saved.speaking[name];
    checkbox.addEventListener('change', () => {
      saved.speaking[name] = checkbox.checked;
      save();
    });
  }
}

function buildQuestion(name,num,[prompt,choices,key],src=''){
  const f=document.createElement('fieldset');
  f.dataset.key='abcd'[key];
  const legend=document.createElement('legend');
  legend.textContent=num+'. '+(src?'Choose the best response.':prompt);
  f.append(legend);
  if(src){
    const track=document.createElement('audio');
    track.preload='none';
    track.controls=true;
    track.src='./'+src;
    track.setAttribute('aria-label','Question '+num);
    f.append(track);
  }
  choices.forEach((choice,j)=>{
    const label=document.createElement('label');
    label.className='answer-option';
    const input=document.createElement('input');
    Object.assign(input,{name,type:'radio',value:'abcd'[j]});
    label.append(input,' '+'ABCD'[j]+(src?'':'. '+choice));
    f.append(label);
  });
  return f;
}
function attachQuiz(block,reasons,scripts,output){
  const fields=[...block.querySelectorAll('fieldset')];
  const notes=fields.map(f=>{
    const note=document.createElement('div');
    note.className='vqa-reason vqa-script';
    f.append(note);
    return note;
  });
  function grade(){
    const missing=fields.find(f=>!f.querySelector('input:checked'));
    if(missing){
      output.textContent=' Choose an answer for each question first.';
      missing.querySelector('input').focus();
      return null;
    }
    let points=0;
    fields.forEach((f,i)=>{
      const key=f.dataset.key;
      const correct=f.querySelector('input:checked').value===key;
      VqaPractice.mark(f,correct);
      points+=Number(correct);
      const answer=f.querySelector('input[value="'+key+'"]').closest('label').textContent.trim();
      const script=scripts[i];
      notes[i].textContent=(correct?'Đúng · ':'Sai · Đáp án ')+answer+' — '+reasons[i]+
        (script?'\nTranscript · '+script[0]+'\n'+script[1].map((s,j)=>'ABCD'[j]+'. '+s).join('\n'):'');
    });
    output.textContent=' '+points+'/'+fields.length;
    return points;
  }
  block.addEventListener('change',e=>{
    if(e.target.type!=='radio')return;
    fields.forEach((f,i)=>{VqaPractice.mark(f,null);notes[i].textContent='';});
    output.textContent='';
  });
  if(block.tagName==='FORM')block.addEventListener('submit',e=>{e.preventDefault();grade();});
  return grade;
}
