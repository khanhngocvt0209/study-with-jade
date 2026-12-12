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
  for (const quiz of document.querySelectorAll('[data-class-quiz]')) {
    quiz.addEventListener('submit', event => {
      event.preventDefault();
      const groups = [...quiz.querySelectorAll('fieldset')];
      const result = quiz.querySelector('[data-class-result]');
      const unanswered = groups.find(group => !group.querySelector('input:checked'));
      if (unanswered) {
        result.textContent = 'Choose an answer for each question first.';
        unanswered.querySelector('input').focus();
        return;
      }
      const wrong = groups.flatMap((group, index) =>
        group.querySelector('input:checked').value === group.dataset.key ? [] : [index + 1]);
      result.textContent = wrong.length
        ? `${groups.length - wrong.length}/${groups.length}. Recheck question${wrong.length > 1 ? 's' : ''} ${wrong.join(', ')}.`
        : `${groups.length}/${groups.length}. All correct.`;
    });
  }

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
  const rows = [];
  let playing = null;
  const letters = 'ABCD';

  function refreshAudioButtons() {
    testSoundButton.disabled = playing !== null;
    for (const row of rows.filter(item => item.audio)) {
      const count = saved.plays[row.id] || 0;
      row.button.disabled = playing !== null || count >= 2 || saved.checked;
      row.button.textContent = playing === row.id ? 'Playing…' : `Listen (${count}/2)`;
      row.button.setAttribute('aria-label', `Question ${row.id}: ${row.button.textContent}`);
    }
  }

  function showScore() {
    let correct = 0;
    for (const row of rows) {
      const { id, item, feedback, audio } = row;
      const right = saved.answers[id] === item.key;
      if (right) correct += 1;
      const options = audio ? item.responses : item.options;
      const answer = audio ? `${letters[item.key]}. ${options[item.key]}` : options[item.key];
      feedback.className = right ? 'feedback good' : 'feedback bad';
      feedback.textContent = `${right ? 'Correct.' : 'Answer: ' + answer + '.'} ${item.why}`;
      if (audio) {
        row.transcript.hidden = false;
        row.transcript.textContent = [item.prompt, ...options.map((option, i) => `${letters[i]}. ${option}`)].join(' ');
      }
    }
    score.textContent = `Score: ${correct}/${rows.length}. Read your feedback above.`;
    refreshAudioButtons();
  }

  function renderQuestions(target, items, start, useAudio = false) {
    items.forEach((item, index) => {
      const id = String(start + index);
      const fieldset = document.createElement('fieldset');
      fieldset.innerHTML = `
        <legend>${id}. ${useAudio ? 'Listen and choose A, B or C.' : item.prompt}</legend>
        ${useAudio ? '<button type="button"></button>' : ''}
        <div>${(useAudio ? ['A', 'B', 'C'] : item.options).map((option, value) =>
          `<label class="answer-option"><input type="radio" name="q${id}" value="${value}"> ${option}</label>`).join('')}</div>
        <p class="feedback"></p>
        ${useAudio ? '<p class="hint" hidden></p>' : ''}`;
      const row = { id, item, feedback: fieldset.querySelector('.feedback') };
      if (useAudio) {
        row.audio = new Audio(`./l4-home-${index + 1}.mp3`);
        row.audio.preload = 'none';
        row.button = fieldset.querySelector('button');
        row.transcript = fieldset.querySelector('.hint');
        row.audio.addEventListener('ended', () => {
          if (playing !== id) return;
          saved.plays[id] = (saved.plays[id] || 0) + 1;
          playing = null;
          save();
          refreshAudioButtons();
        });
        const onError = () => {
          if (playing !== id) return;
          playing = null;
          soundStatus.textContent = `Question ${id} could not play. Your attempt was not counted. Try again.`;
          refreshAudioButtons();
        };
        row.audio.addEventListener('error', onError);
        row.button.addEventListener('click', () => {
          if (playing !== null || saved.checked || (saved.plays[id] || 0) >= 2) return;
          testAudio.pause();
          soundStatus.textContent = '';
          playing = id;
          refreshAudioButtons();
          if (row.audio.error) row.audio.load();
          row.audio.currentTime = 0;
          row.audio.play().catch(onError);
        });
      }
      for (const input of fieldset.querySelectorAll('input')) {
        input.checked = saved.answers[id] === Number(input.value);
        input.addEventListener('change', () => {
          saved.answers[id] = Number(input.value);
          save();
          if (saved.checked) showScore();
          else score.textContent = '';
        });
      }
      rows.push(row);
      target.append(fieldset);
    });
  }

  renderQuestions(document.querySelector('#review-questions'), review, 5);
  renderQuestions(document.querySelector('#listening-questions'), listening, 1, true);
  renderQuestions(document.querySelector('#reading-questions'), reading, 9);

  testSoundButton.addEventListener('click', () => {
    if (playing !== null) return;
    soundStatus.textContent = '';
    if (testAudio.error) testAudio.load();
    testAudio.currentTime = 0;
    testAudio.play().catch(() => {
      soundStatus.textContent = 'Test audio could not play. Please try again.';
    });
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (playing !== null) {
      score.textContent = 'Let the recording finish before checking.';
      return;
    }
    const missing = rows.find(row => !Number.isInteger(saved.answers[row.id]));
    if (missing) {
      score.textContent = `Choose an answer for question ${missing.id} before checking.`;
      const input = form.querySelector(`[name="q${missing.id}"]`);
      input.closest('details').open = true;
      input.focus();
      return;
    }
    for (const group of form.querySelectorAll('.home-group')) group.open = true;
    saved.checked = true;
    save();
    showScore();
  });

  for (const checkbox of document.querySelectorAll('[data-speaking]')) {
    const name = checkbox.dataset.speaking;
    checkbox.checked = !!saved.speaking[name];
    checkbox.addEventListener('change', () => {
      saved.speaking[name] = checkbox.checked;
      save();
    });
  }
  refreshAudioButtons();
  if (saved.checked) showScore();
}
