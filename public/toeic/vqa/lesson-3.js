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
        row.audio = new Audio(`./lesson-3-part2-${index + 1}.mp3`);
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

  renderQuestions(document.querySelector('#review-questions'), review, 1);
  renderQuestions(document.querySelector('#listening-questions'), listening, 9, true);
  renderQuestions(document.querySelector('#reading-questions'), reading, 11);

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
