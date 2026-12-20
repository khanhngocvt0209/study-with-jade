const review = [
  {
    "prompt": "Please send the update ___ Tuesday.",
    "options": [
      "at",
      "to",
      "between",
      "on"
    ],
    "key": 3,
    "why": "Use on with Tuesday."
  },
  {
    "prompt": "The first batch is late ___ a production problem.",
    "options": [
      "because",
      "due to",
      "while",
      "although"
    ],
    "key": 1,
    "why": "Due to takes the noun phrase a production problem."
  },
  {
    "prompt": "Could you ___ the new arrival time?",
    "options": [
      "confirm",
      "confirms",
      "confirming",
      "confirmed"
    ],
    "key": 0,
    "why": "Use the base verb after could."
  },
  {
    "prompt": "Please reserve the pickup ___ noon at the latest.",
    "options": [
      "after",
      "around",
      "by",
      "during"
    ],
    "key": 2,
    "why": "By means no later than."
  }
];
const listening = [
  {
    "prompt": "Could you use an alternative carrier?",
    "responses": [
      "Yes, I can check who is available.",
      "Noon is the cut-off time.",
      "It arrived yesterday."
    ],
    "key": 0,
    "why": "The first choice responds directly to the request."
  },
  {
    "prompt": "Why is the Wednesday pickup pending approval?",
    "responses": [
      "At nine a.m.",
      "The manager has not signed off yet.",
      "One hundred and forty units."
    ],
    "key": 1,
    "why": "A why question asks for a reason."
  },
  {
    "prompt": "How long is the transit time?",
    "responses": [
      "On the first pallet.",
      "There is no surcharge.",
      "Two working days."
    ],
    "key": 2,
    "why": "How long asks for a duration."
  },
  {
    "prompt": "What is the cut-off time for the alternate pickup?",
    "responses": [
      "At noon.",
      "With an alternative carrier.",
      "It is pending approval."
    ],
    "key": 0,
    "why": "The question asks for the latest clock time."
  }
];
const reading = [
  {
    "prompt": "What is still pending approval?",
    "options": [
      "The Thursday pickup",
      "A delivery surcharge",
      "The order quantity",
      "A refund"
    ],
    "key": 0,
    "why": "Read the first sentence."
  },
  {
    "prompt": "How long will the goods be in transit?",
    "options": [
      "One hour",
      "One working day",
      "Two working days",
      "Three working days"
    ],
    "key": 2,
    "why": "Transit time is the duration stated in the email."
  }
];
const workPhrases = [
  [
    "an estimated arrival time (ETA)",
    "giờ đến dự kiến",
    "Could you give me an estimated arrival time?"
  ],
  [
    "lead time",
    "thời gian từ lúc đặt đến lúc nhận hàng",
    "The lead time is five working days."
  ],
  [
    "transit time",
    "thời gian vận chuyển",
    "The transit time is two days."
  ],
  [
    "a cut-off time",
    "giờ chót để xử lý hoặc gửi hàng",
    "The carrier has a cut-off time of noon."
  ],
  [
    "dispatch the goods",
    "xuất hàng",
    "We can dispatch the goods this afternoon."
  ],
  [
    "pending approval",
    "đang chờ phê duyệt",
    "The change is pending approval."
  ],
  [
    "a delivery surcharge",
    "phụ phí giao hàng",
    "Is there a delivery surcharge for the earlier slot?"
  ],
  [
    "at no extra cost",
    "không phát sinh thêm phí",
    "We can use the earlier slot at no extra cost."
  ],
  [
    "give someone a heads-up",
    "báo trước cho ai đó",
    "Can you give the customer a heads-up?"
  ],
  [
    "set aside 180 units",
    "để riêng 180 sản phẩm",
    "Could you set aside 180 units for us?"
  ],
  [
    "reserve a pickup slot",
    "giữ trước khung giờ lấy hàng",
    "I’ll reserve a pickup slot for Thursday morning."
  ],
  [
    "prioritise an urgent order",
    "ưu tiên đơn gấp",
    "Could you prioritise an urgent order for us?"
  ],
  [
    "expedite the shipment",
    "đẩy nhanh việc gửi hàng",
    "Can you expedite the shipment?"
  ],
  [
    "use an alternative carrier",
    "dùng đơn vị vận chuyển khác",
    "We can use an alternative carrier."
  ],
  [
    "a shortfall of 20 units",
    "thiếu 20 sản phẩm so với số cần",
    "There is a shortfall of 20 units."
  ],
  [
    "a backlog of orders",
    "đơn hàng tồn chưa xử lý",
    "The warehouse has a backlog of orders."
  ],
  [
    "a bottleneck in packing",
    "điểm nghẽn ở khâu đóng gói",
    "There’s a bottleneck in packing."
  ],
  [
    "find a workaround",
    "tìm cách xử lý tạm thời",
    "Can we find a workaround?"
  ],
  [
    "a fallback option",
    "phương án dự phòng",
    "Let’s agree on a fallback option."
  ],
  [
    "escalate the issue",
    "chuyển vấn đề lên cấp có thẩm quyền xử lý",
    "I’ll escalate the issue to my manager."
  ]
];
const quickResponses = [
  [
    "Supplier: We’re going to miss the original delivery slot. Give your customer advance notice.",
    "I’m calling to give you a heads-up about the order."
  ],
  [
    "You need 180 units for the first shipment. Ask the supplier to reserve them.",
    "Could you set aside 180 units for our order?"
  ],
  [
    "The warehouse is packing the goods. Ask when the first shipment is likely to arrive.",
    "What is the estimated arrival time?"
  ],
  [
    "The usual carrier is full. Suggest another option.",
    "Our fallback option is to use an alternative carrier."
  ],
  [
    "The customer needs the first batch no later than noon Friday. Confirm the deadline.",
    "Just to confirm, you need the first batch by noon on Friday."
  ]
];

quickResponses.push(...[["The order is 20 units short. Tell your manager.", "We have a shortfall of twenty units."], ["The courier charges more for urgent delivery. Ask how much.", "How much is the delivery surcharge?"], ["The pickup is booked for 3 p.m. Read it back.", "Just to confirm, pickup is at three p.m."], ["The order is urgent. Ask the team to speed up the shipment.", "Could you expedite the shipment?"], ["The manager has not approved the new date yet. Update the customer.", "The new date is still pending approval."]]);
const classTracks = [
  [
    "Why is the shipment late?",
    [
      "At ten a.m.",
      "There is a bottleneck in packing.",
      "About one hundred and twenty units."
    ],
    1,
    "Why hỏi nguyên nhân. Bottleneck in packing là điểm nghẽn ở khâu đóng gói."
  ],
  [
    "Can you set aside one hundred and eighty units first?",
    [
      "The order was due yesterday.",
      "It is in the warehouse.",
      "Yes, I can reserve them for you."
    ],
    2,
    "Reserve đồng nghĩa với set aside, tức để riêng hàng."
  ],
  [
    "When is the estimated arrival time?",
    [
      "Friday at ten a.m.",
      "By the loading bay.",
      "There is a surcharge."
    ],
    0,
    "When hỏi thời điểm, cần ngày và giờ dự kiến."
  ],
  [
    "Who will give the customer a heads-up?",
    [
      "By noon.",
      "Linh will.",
      "In two shipments."
    ],
    1,
    "Who hỏi người sẽ báo trước cho khách."
  ],
  [
    "How many units can you dispatch first?",
    [
      "Through our usual carrier.",
      "At no extra cost.",
      "One hundred and eighty."
    ],
    2,
    "How many hỏi số lượng hàng có thể gửi trước."
  ],
  [
    "Could you reserve a pickup slot for Thursday?",
    [
      "Yes, I will book it for the morning.",
      "It is a written confirmation.",
      "Two days in transit."
    ],
    0,
    "Book a slot nghĩa là đặt khung giờ, đáp ứng lời nhờ reserve."
  ],
  [
    "Can we still meet the Friday deadline?",
    [
      "The customer called yesterday.",
      "Only if we dispatch the goods today.",
      "The order number is six two four."
    ],
    1,
    "Only if nêu điều kiện kịp hạn là gửi hàng hôm nay."
  ],
  [
    "What time is the carrier cut-off?",
    [
      "At eleven a.m.",
      "At the main warehouse.",
      "The remaining units."
    ],
    0,
    "Cut-off là giờ chót. Câu hỏi cần một mốc giờ."
  ],
  [
    "Is there a delivery surcharge?",
    [
      "One day in transit.",
      "The pickup slot is at noon.",
      "No, it is at no extra cost."
    ],
    2,
    "At no extra cost nghĩa là không phát sinh phụ phí."
  ],
  [
    "What is our fallback option?",
    [
      "We can use an alternative carrier.",
      "The customer has the order number.",
      "At two p.m."
    ],
    0,
    "Fallback option là phương án dự phòng, ở đây là đổi đơn vị vận chuyển."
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
  let pronunciation;
  cards.addEventListener('click', event => {
    const button = event.target.closest('[data-phrase]');
    if (!button) return;
    const status = document.querySelector('#phrase-status');
    const clip = window.l4Vocab?.[Number(button.dataset.phrase)];
    if (!clip) {
      status.textContent = 'Audio is still loading. Please try again.';
      return;
    }
    pronunciation?.pause();
    pronunciation = new Audio('data:audio/mpeg;base64,' + clip);
    status.textContent = '';
    VqaPractice.showPlayer(pronunciation);
    pronunciation.play().catch(() => {
      status.textContent = 'This phrase could not play. Please try again.';
    });
  });

  const steps = [...document.querySelectorAll('[data-stage]')];
  const panels = [...document.querySelectorAll('[data-lesson-panel]')];
  function selectStage(id, focus = false) {
    if (!steps.some(button => button.dataset.stage === id)) return;
    window.vqaVoice?.stop();
    pronunciation?.pause();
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
    "Which order is affected?",
    [
      "PO-620",
      "PO-622",
      "PO-641"
    ],
    1,
    "The subject line identifies PO-622."
  ],
  [
    "How many units are in the first shipment?",
    [
      "80",
      "200",
      "120"
    ],
    2,
    "The proposed Thursday dispatch is for 120 units."
  ],
  [
    "How many units are left for Friday?",
    [
      "80",
      "120",
      "200"
    ],
    0,
    "Remaining means left after the first 120 units."
  ],
  [
    "How many units are there in total?",
    [
      "180",
      "200",
      "220"
    ],
    1,
    "120 units plus 80 units gives 200."
  ],
  [
    "What is the extra charge for the second delivery?",
    [
      "A fuel fee",
      "A packing fee",
      "There is no extra charge."
    ],
    2,
    "At no extra cost means there is no surcharge."
  ],
  [
    "What is the deadline for the second batch?",
    [
      "By noon on Friday",
      "By noon on Thursday",
      "By three today"
    ],
    0,
    "Friday by noon applies to the remaining 80 units."
  ],
  [
    "Who is being asked to reply?",
    [
      "The driver",
      "Linh",
      "Alex"
    ],
    1,
    "Hi Linh identifies the recipient. Alex asks her to reply."
  ]
];
  for(const [i, row] of extra.entries()){
    quizzes[0].querySelector('fieldset:last-of-type').after(buildQuestion('r'+(4+i),i+4,row));
  }
  const reasons = [
  [
    "The message states a bottleneck in packing.",
    "The ETA for the first batch is ten a.m. on Thursday.",
    "Alex needs a reply to reserve the pickup slot.",
    "The subject line identifies PO-622.",
    "The proposed Thursday dispatch is for 120 units.",
    "Remaining means left after the first 120 units.",
    "120 units plus 80 units gives 200.",
    "At no extra cost means there is no surcharge.",
    "Friday by noon applies to the remaining 80 units.",
    "Hi Linh identifies the recipient. Alex asks her to reply."
  ],
  [
    "On dùng trước thứ trong tuần.",
    "At đứng trước giờ cụ thể.",
    "By noon nghĩa là muộn nhất vào trưa.",
    "Because đứng trước mệnh đề the labels are missing.",
    "Because of đứng trước cụm danh từ a bottleneck.",
    "Due to đi với cụm danh từ a shortfall in stock.",
    "Sau could dùng động từ nguyên mẫu reserve.",
    "Can đi với cụm động từ nguyên mẫu set aside.",
    "Can theo sau là động từ nguyên mẫu use.",
    "Estimated arrival time là giờ đến dự kiến."
  ],
  [
    "Why hỏi nguyên nhân. Bottleneck in packing là điểm nghẽn ở khâu đóng gói.",
    "Reserve đồng nghĩa với set aside, tức để riêng hàng.",
    "When hỏi thời điểm, cần ngày và giờ dự kiến.",
    "Who hỏi người sẽ báo trước cho khách.",
    "How many hỏi số lượng hàng có thể gửi trước.",
    "Book a slot nghĩa là đặt khung giờ, đáp ứng lời nhờ reserve.",
    "Only if nêu điều kiện kịp hạn là gửi hàng hôm nay.",
    "Cut-off là giờ chót. Câu hỏi cần một mốc giờ.",
    "At no extra cost nghĩa là không phát sinh phụ phí.",
    "Fallback option là phương án dự phòng, ở đây là đổi đơn vị vận chuyển."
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
  const storageKey = 'vqa-lesson-4-homework-v1';
  const form = document.querySelector('#home-form');
  const score = document.querySelector('#home-score');
  const soundStatus = document.querySelector('#sound-status');
  const testSoundButton = document.querySelector('#test-sound');
  const testAudio = new Audio('./l4-check.mp3');
  testAudio.preload = 'none';

  let saved = { answers: {}, plays: {}, speaking: {}, checked: false };
  try { saved = { ...saved, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }; }
  catch { /* The homework still works when browser storage is unavailable. */ }
  const save = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(saved)); }
    catch { /* The learner can complete this visit without storage. */ }
  };
  const lesson = 4;
  testSoundButton.onclick=()=>{
    
    VqaPractice.playClip(testAudio).catch(()=>soundStatus.textContent='Please try again.');
  };
  const extended = (arr, additions) => arr.map(q=>[q.prompt,q.options||q.responses,q.key,q.why]).concat(additions);
  const sets = {
    review: extended(review,[
  [
    "We ___ collect the goods on Friday if the driver is available.",
    [
      "can",
      "are",
      "has"
    ],
    0,
    "Can + base verb expresses a possible action."
  ],
  [
    "The truck is late ___ heavy traffic.",
    [
      "because",
      "due to",
      "since"
    ],
    1,
    "Heavy traffic is a noun phrase after due to."
  ],
  [
    "The pickup is ___ Monday morning.",
    [
      "in",
      "at",
      "on"
    ],
    2,
    "Use on for a named day."
  ],
  [
    "Could we ___ a different carrier?",
    [
      "use",
      "used",
      "using"
    ],
    0,
    "Could we takes the base verb use."
  ],
  [
    "The final batch must arrive ___ six at the latest.",
    [
      "since",
      "by",
      "for"
    ],
    1,
    "By introduces the latest acceptable time."
  ],
  [
    "The dispatch was delayed because the machine ___.",
    [
      "break",
      "breaking",
      "broke down"
    ],
    2,
    "Because introduces a clause with a finite past verb."
  ]
]),
    reading: extended(reading,[
  [
    "Which pickup is being considered?",
    [
      "Thursday",
      "Friday",
      "Wednesday"
    ],
    0,
    "The opening sentence names Thursday."
  ],
  [
    "Which step must come first?",
    [
      "Delivery",
      "Approval",
      "Payment"
    ],
    1,
    "Dispatch depends on approval."
  ],
  [
    "What time can the goods leave if approved?",
    [
      "Noon",
      "Nine a.m.",
      "Eleven a.m."
    ],
    2,
    "The time after dispatch is eleven a.m."
  ],
  [
    "What does transit time refer to?",
    [
      "Time spent travelling",
      "Time waiting for approval",
      "Time packing goods"
    ],
    0,
    "In transit means on the way to the destination."
  ],
  [
    "How is the duration measured?",
    [
      "Calendar months",
      "Working days",
      "Hours"
    ],
    1,
    "The note specifies two working days."
  ],
  [
    "What additional delivery charge is mentioned?",
    [
      "A fuel charge",
      "A weekend charge",
      "None"
    ],
    2,
    "There is no delivery surcharge."
  ],
  [
    "Which statement is accurate?",
    [
      "Dispatch is conditional.",
      "The goods arrived.",
      "The order was cancelled."
    ],
    0,
    "If approved makes dispatch conditional."
  ],
  [
    "Which order does the note concern?",
    [
      "PO-622",
      "PO-641",
      "PO-620"
    ],
    1,
    "The heading says Pickup for PO-641."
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
