import { decks, starterVocabulary, vocabulary } from './friends-vocabulary.js?v=4';
import { makeExampleTranslation, mountVocabularyPractice } from './friends-vocabulary-practice.js?v=4';

const byId = id => document.getElementById(id);
const storageKey = 'jade-communication-friends-v1';
let progress = {};
try {
  progress = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {
  byId('storage-note').textContent = 'Saving is unavailable in this browser.';
}
progress.known ??= {};
progress.answers ??= {};
progress.drafts ??= {};
progress.plays ??= 0;
progress.home ??= { words: 0, sentences: 0, selfCheck: {} };
progress.vocabularyPractice ??= { missed: [] };

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    byId('storage-note').textContent = 'Changes are available until you close or reload this page.';
  }
}

const deckSelect = byId('deck');
deckSelect.replaceChildren(...Object.entries(decks).map(([id, deck]) => new Option(`${deck.label} · ${deck.cards.length}`, id)));
let cards = [...decks.all.cards];
let cardIndex = 0;
let flipped = false;

function showCard() {
  const card = cards[cardIndex];
  const flip = byId('flip');
  const total = vocabulary.length;
  const learned = vocabulary.filter(([word]) => progress.known[word]).length;
  byId('total').textContent = total;
  byId('knownTotal').textContent = learned;
  byId('remaining').textContent = total - learned;
  byId('knownLabel').textContent = learned + ' / ' + total;
  byId('remainingLabel').textContent = total - learned;
  byId('knownBar').style.width = learned / total * 100 + '%';
  byId('remainingBar').style.width = (total - learned) / total * 100 + '%';
  byId('faceLabel').textContent = flipped ? 'Vietnamese' : 'English';
  flip.parentElement.hidden = !card;
  flip.hidden = !card;
  byId('deck-empty').hidden = Boolean(card);
  byId('card-count').textContent = card ? `${cardIndex + 1} of ${cards.length}` : '0 cards to review';
  byId('previous').disabled = cardIndex === 0;
  byId('next').disabled = cardIndex + 1 >= cards.length;
  byId('pronounce').disabled = !card;
  byId('known').disabled = !card;
  if (!card) return;

  const [word, ipa, meaning, example, exampleVi] = card;
  flip.dataset.back = String(flipped);
  flip.innerHTML = flipped
    ? `<strong lang="vi">${meaning}</strong><span>${word} · <span class="back-ipa">${ipa}</span></span><span>${example}</span><span class="example-translation" lang="vi">${exampleVi}</span><small>Flip to word</small>`
    : `<strong>${word}</strong><span class="ipa">${ipa}</span><small>Flip to meaning</small>`;
  const known = Boolean(progress.known[word]);
  byId('known').setAttribute('aria-pressed', String(known));
  byId('known').textContent = known ? 'Still learning' : 'Mark as known';
}

function shuffleItems(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function updateDeck(shuffle = false) {
  cards = decks[deckSelect.value].cards.filter(([word]) => !byId('review-only').checked || !progress.known[word]);
  if (shuffle) shuffleItems(cards);
  cardIndex = 0;
  flipped = false;
  showCard();
}

function searchKey(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').trim();
}

const wordList = byId('word-list');
for (const [word, ipa, meaning, example, exampleVi] of vocabulary) {
  const row = wordList.insertRow();
  for (const [index, value] of [word, ipa, meaning, example].entries()) {
    const cell = row.insertCell();
    cell.textContent = value;
    if (index === 2) cell.lang = 'vi';
    if (index === 3) cell.append(makeExampleTranslation(exampleVi));
  }
}
byId('word-search').oninput = event => {
  const query = searchKey(event.target.value);
  let count = 0;
  for (const [index, row] of [...wordList.rows].entries()) {
    const [word, , meaning] = vocabulary[index];
    row.hidden = !searchKey(word + ' ' + meaning).includes(query);
    if (!row.hidden) count++;
  }
  byId('word-search-status').textContent = `${count} of ${vocabulary.length} entries`;
};
byId('word-search-status').textContent = `${vocabulary.length} entries`;

deckSelect.onchange = byId('review-only').onchange = () => updateDeck();
byId('shuffle').onclick = () => updateDeck(true);
byId('flip').onclick = () => { flipped = !flipped; showCard(); };
byId('previous').onclick = () => { cardIndex--; flipped = false; showCard(); };
byId('next').onclick = () => { cardIndex++; flipped = false; showCard(); };
byId('known').onclick = () => {
  const [word] = cards[cardIndex];
  progress.known[word] = !progress.known[word];
  save();
  if (byId('review-only').checked) {
    cards.splice(cardIndex, 1);
    cardIndex = Math.max(0, Math.min(cardIndex, cards.length - 1));
    flipped = false;
  }
  showCard();
};
showCard();

const listening = [
  ['What is Friends mainly about?', ['A team in a sports programme', 'A trip in a documentary', 'Six friends in a sitcom'], 2, 'It introduces a sitcom about six friends in New York.'],
  ['How many seasons did it run for?', ['Two', 'Ten', 'Twenty'], 1, 'It ran for ten seasons.'],
  ['Where do the friends meet besides their flats?', ['At a coffee shop', 'In a hospital', 'At a police station'], 0, 'They meet in their flats and at a coffee shop.'],
  ['What does Rachel hope to do?', ['Move away from New York for good', 'Train to be a doctor', 'Begin a new life'], 2, 'Rachel wants a fresh start.'],
  ['What are Phoebe’s comments often like?', ['Formal', 'Boring', 'Unexpected'], 2, 'She often says things that surprise people.'],
  ['What kinds of problems are common in the show?', ['Small problems from everyday life', 'Events from world history', 'Serious crimes'], 0, 'The episodes deal with ordinary problems, such as bad dates and arguments.'],
  ['What shows that the friends aren’t perfect?', ['They get things wrong', 'They never talk', 'They always agree'], 0, 'They sometimes make mistakes.'],
  ['When does humour change, according to the speaker?', ['Every morning', 'As time passes', 'Only in New York'], 1, 'What people find funny changes over time.']
];

const reading = [
  ['Helena says the friends have different personalities.', true, 'They react in their own ways.'],
  ['Helena thinks only big events are funny.', false, 'She gives small examples like a bad date.'],
  ['Ravi thinks people still laugh at the show.', true, 'He says many viewers still laugh at it.'],
  ['Ravi thinks all the jokes still feel modern.', false, 'Some jokes feel old-fashioned to him.'],
  ['Amira watches the show for comfort.', true, 'The world of the show feels familiar to her.'],
  ['Amira says the friends always get things right.', false, 'She says they get things wrong sometimes.'],
  ['All three readers describe the show as perfect.', false, 'Ravi points out that some jokes have aged.']
].map(([question, answer, note]) => [question, ['True', 'False'], answer ? 0 : 1, note]);

const sentences = [
  ['I watched a new ___ last night.', ['friendship', 'episode', 'flat'], 1, 'An episode is one part of a TV series.'],
  ['That joke sounded ___, but my grandparents loved it.', ['old-fashioned', 'coffee shop', 'character'], 0, 'Use the adjective old-fashioned after sounded.'],
  ['That scene about moving away ___ with me.', ['showed its age', 'stood the test of time', 'struck a chord'], 2, 'It made you feel something because the experience was familiar.'],
  ['A well-written comedy can ___ and still make people laugh decades later.', ['stand the test of time', 'stands the test of time', 'standing the test of time'], 0, 'Use the base verb after can.'],
  ['The special effects are dated. The film really ___.', ['show its age', 'shows its age', 'showing its age'], 1, 'The film is singular, so use shows.'],
  ['Choose the natural sentence.', ['Her jokes always make we laugh.', 'Her jokes always make us to laugh.', 'Her jokes always make us laugh.'], 2, 'Use make + object + base verb.']
];

function mountQuiz(id, questions, afterCheck) {
  const form = byId(id + '-quiz');
  const state = progress.answers[id] ??= {};
  form.innerHTML = questions.map(([question, choices], i) => `
    <fieldset>
      <legend>${i + 1}. ${question}</legend>
      ${choices.map((choice, j) => `<label class="option"><input type="radio" name="q${i}" value="${j}" ${state.values?.[i] === j ? 'checked' : ''} required><span>${choice}</span></label>`).join('')}
      <p class="feedback" hidden></p>
    </fieldset>`).join('') + `<button class="primary" type="submit">Check answers</button><p class="status" role="status"></p>`;
  const status = form.querySelector('[role=status]');
  const feedback = [...form.querySelectorAll('.feedback')];

  function showResults() {
    let score = 0;
    questions.forEach(([, choices, correct, note], i) => {
      const right = state.values[i] === correct;
      score += Number(right);
      feedback[i].hidden = false;
      feedback[i].className = 'feedback ' + (right ? 'correct' : 'incorrect');
      feedback[i].textContent = `${right ? 'Correct.' : 'Answer: ' + choices[correct] + '.'} ${note}`;
    });
    status.textContent = `Score: ${score} / ${questions.length}`;
    afterCheck?.(true);
  }

  form.onchange = () => {
    state.values = questions.map((_, i) => {
      const selected = form.querySelector(`[name=q${i}]:checked`);
      return selected ? Number(selected.value) : null;
    });
    state.checked = false;
    status.textContent = '';
    feedback.forEach(item => { item.hidden = true; });
    afterCheck?.(false);
    save();
  };
  form.onsubmit = event => {
    event.preventDefault();
    state.checked = true;
    save();
    showResults();
  };
  if (state.checked && state.values?.length === questions.length) showResults();
}
mountQuiz('listening', listening, shown => { byId('transcript').hidden = !shown; });
mountQuiz('reading', reading);
mountQuiz('sentence', sentences);

const script = [
  'Friends is a sitcom about six friends who live in New York City.',
  'The show ran for ten seasons. The friends often get together in their flats or at a coffee shop.',
  'Rachel wants a fresh start. Phoebe often surprises the group with the things she says.',
  'Many episodes are about small problems from everyday life, like a bad date or an argument.',
  'The friends sometimes get things wrong. They usually say sorry and make up.',
  'People remember the jokes, the familiar places and the feeling of being part of the group.',
  'A few jokes may feel old-fashioned now. What people find funny changes over time.'
];
byId('script').innerHTML = script.map(part => `<p>${part}</p>`).join('');
byId('official-transcript').href = byId('official-audio').href;

const synth = window.speechSynthesis;
let run = null;
let voiceRequest = 0;

function speak(text, rate, onEnd, onError) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-GB';
  utterance.rate = rate;
  const britishVoice = synth.getVoices().find(voice => voice.lang.toLowerCase() === 'en-gb');
  if (britishVoice) utterance.voice = britishVoice;
  utterance.onend = onEnd;
  utterance.onerror = onError;
  synth.speak(utterance);
}

function updateAudio(text) {
  const remaining = Math.max(0, 2 - progress.plays);
  byId('play').disabled = !synth || Boolean(run) || !remaining;
  byId('stop').disabled = !run;
  byId('speed').disabled = Boolean(run);
  byId('audio-status').textContent = text || (synth
    ? `${remaining} of 2 practice plays remaining.`
    : 'Browser voice is unavailable. Use the official audio above.');
}

function stopAudio(message) {
  if (!run) return;
  run = null;
  synth.cancel();
  updateAudio(message);
}

byId('play').onclick = () => {
  const current = {};
  run = current;
  voiceRequest++;
  synth.cancel();
  byId('audio-progress').value = 0;
  updateAudio('Playing practice audio…');

  function readPart(i) {
    if (run !== current) return;
    if (i === script.length) {
      run = null;
      progress.plays++;
      save();
      updateAudio();
      return;
    }
    speak(script[i], Number(byId('speed').value), () => {
      if (run !== current) return;
      byId('audio-progress').value = i + 1;
      readPart(i + 1);
    }, () => {
      if (run === current) stopAudio('Playback was interrupted. Your remaining plays are available.');
    });
  }

  readPart(0);
};

byId('stop').onclick = () => {
  stopAudio();
  byId('audio-progress').value = 0;
};

byId('pronounce').onclick = () => {
  const status = byId('voice-status');
  if (!synth) {
    status.textContent = 'Pronunciation audio is unavailable in this browser.';
    return;
  }
  stopAudio();
  const request = ++voiceRequest;
  synth.cancel();
  status.textContent = '';
  speak(cards[cardIndex][0], 0.8, null, () => {
    if (request === voiceRequest) status.textContent = 'Could not play the word. Try again.';
  });
};
updateAudio();

mountVocabularyPractice(byId('vocabulary-practice'), {
  progress: progress.vocabularyPractice,
  save,
  shuffle: shuffleItems,
  playWord: synth ? (term, onError) => {
    stopAudio();
    const request = ++voiceRequest;
    synth.cancel();
    speak(term, 0.8, null, () => {
      if (request === voiceRequest) onError();
    });
  } : null
});

const prompts = {
  sentence: [
    ['Talk about a show you watch.', 'I watch … because …', 'I watch cooking shows because I like trying new recipes.'],
    ['Describe a character using funny.', '… is funny because …', 'Nina is funny because she always makes up silly songs.'],
    ['Use coffee shop and friendship in the same sentence.', 'Our friendship started at …', 'Our friendship started at a coffee shop near our office.'],
    ['Describe a story you relate to. Use strike a chord.', '… struck a chord with me because …', 'The story struck a chord with me because I also moved to a new city alone.'],
    ['Use show its age to say which part of an older film feels dated.', 'The … in this film really shows its age.', 'The computer animation in this film really shows its age.']
  ],
  speaking: [
    ['What do you watch when you want to relax?', 'I usually watch … because …', 'I usually watch a sitcom because it helps me relax after work.', 'When did you last watch it?'],
    ['Which kind of character do you prefer, a funny one or a kind one?', 'I prefer … because … For example, …', 'I prefer funny characters. They can turn a boring day into something interesting.', 'Can you name a character like that?'],
    ['Can you enjoy a show and still dislike some of its jokes?', 'I think so because … / I don’t think so because …', 'Yes. I can enjoy the story even if a few jokes feel old-fashioned.', 'What do you still enjoy about the show?'],
    ['Tell me about a small problem that could be funny on TV.', 'One day, … The funny part is that …', 'A man takes the wrong bag at a café. He opens it at work and finds a toy rabbit.', 'What happens next?'],
    ['Why should friends say sorry when they make a mistake?', 'I think friends should say sorry because …', 'It shows that they care about each other. It also helps them talk about what went wrong.', 'What could you say after forgetting a friend’s birthday?'],
    ['Which Friends character would you follow for one episode?', 'I would choose … because …', 'I would choose Phoebe because she often surprises people.', 'What would happen in your episode?']
  ]
};

for (const [section, items] of Object.entries(prompts)) {
  byId(section + '-prompts').innerHTML = items.map(([question, frame, model, followUp], i) => {
    const id = `${section}-draft-${i}`;
    return `<div class="card">
      <h3><label for="${id}">${i + 1}. ${question}</label></h3>
      <details><summary>Sentence starter</summary><p>${frame}</p></details>
      <textarea id="${id}" data-draft rows="2" maxlength="1000" placeholder="Write a sentence or jot down speaking notes"></textarea>
      <details><summary>Sample answer</summary><p>${model}</p></details>
      ${followUp ? `<p><strong>Follow-up</strong> ${followUp}</p>` : ''}
    </div>`;
  }).join('');
}
for (const area of document.querySelectorAll('[data-draft]')) {
  area.value = progress.drafts[area.id] || '';
  area.oninput = () => {
    progress.drafts[area.id] = area.value;
    save();
  };
}

const home = progress.home;
const challenge = {
  count: byId('challenge-count'),
  clue: byId('challenge-clue'),
  round: byId('challenge-round'),
  options: byId('challenge-options'),
  feedback: byId('challenge-feedback'),
  next: byId('challenge-next'),
  restart: byId('challenge-restart')
};

function showChallenge(focus = false) {
  const current = home.words;
  const finished = current === starterVocabulary.length;
  challenge.count.textContent = finished
    ? `${current} / ${starterVocabulary.length} words completed`
    : `Word ${current + 1} of ${starterVocabulary.length}`;
  challenge.round.hidden = finished;
  challenge.next.hidden = true;
  challenge.restart.hidden = !finished;
  challenge.feedback.textContent = finished ? 'Well done! You matched every word.' : '';
  if (finished) {
    if (focus) challenge.restart.focus();
    return;
  }

  const [word, , meaning, example, exampleVi] = starterVocabulary[current];
  const distractors = shuffleItems(starterVocabulary.map(([term]) => term).filter(term => term !== word)).slice(0, 3);
  challenge.clue.textContent = meaning;
  challenge.options.replaceChildren(...shuffleItems([word, ...distractors]).map(term => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = term;
    button.onclick = () => {
      if (term !== word) {
        button.disabled = true;
        challenge.feedback.textContent = `${term} doesn’t match this clue. Try another word.`;
        challenge.options.querySelector('button:enabled')?.focus();
        return;
      }
      home.words++;
      save();
      for (const choice of challenge.options.children) choice.disabled = true;
      button.classList.add('chosen');
      challenge.feedback.replaceChildren(`Correct! ${example}`, makeExampleTranslation(exampleVi));
      challenge.next.textContent = home.words === starterVocabulary.length ? 'Finish challenge' : 'Next word →';
      challenge.next.hidden = false;
      challenge.next.focus();
    };
    return button;
  }));
  if (focus) challenge.clue.focus();
}
challenge.next.onclick = () => showChallenge(true);
challenge.restart.onclick = () => { home.words = 0; save(); showChallenge(true); };
showChallenge();

const builds = [
  ['Say why you watch a sitcom.', ['I watch a sitcom', 'because', 'it helps me', 'relax after work.'], 'Put the reason after because.'],
  ['Say who your favourite character is.', ['My favourite character', 'is Mia', 'because she', 'makes me laugh.'], 'Start with the person you are describing.'],
  ['Say what you watched last night.', ['I watched', 'an episode', 'of my favourite series', 'last night.'], 'Use watched + what you watched + time.'],
  ['Describe a joke that seems dated.', ['That joke', 'sounds', 'old-fashioned', 'now.'], 'Put the adjective after sounds.'],
  ['Say why the story felt familiar.', ['The story', 'struck a chord', 'with me', 'because I miss my old friends.'], 'Use strike a chord with someone.'],
  ['Say that a comedy stayed popular for years.', ['A good comedy', 'can stand', 'the test of time', 'and still make us laugh.'], 'Use the base form stand after can.']
];
const builder = {
  count: byId('builder-count'),
  clue: byId('builder-clue'),
  round: byId('builder-round'),
  answer: byId('builder-answer'),
  bank: byId('builder-bank'),
  check: byId('builder-check'),
  clear: byId('builder-clear'),
  feedback: byId('builder-feedback'),
  next: byId('builder-next'),
  restart: byId('builder-restart')
};
let buildStep = 0;
let bankOrder = [];
let selectedChunks = [];

function showBuild(focus = false) {
  buildStep = home.sentences;
  const finished = buildStep === builds.length;
  builder.count.textContent = finished
    ? `${buildStep} / ${builds.length} sentences completed`
    : `Sentence ${buildStep + 1} of ${builds.length}`;
  builder.round.hidden = finished;
  builder.next.hidden = true;
  builder.restart.hidden = !finished;
  builder.feedback.textContent = finished ? 'Well done! Now try using one pattern in your own sentence.' : '';
  if (finished) {
    if (focus) builder.restart.focus();
    return;
  }
  const [clue, chunks] = builds[buildStep];
  builder.clue.textContent = clue;
  bankOrder = shuffleItems(chunks.map((_, i) => i));
  if (bankOrder.every((index, i) => index === i)) bankOrder.push(bankOrder.shift());
  selectedChunks = [];
  drawChunks();
  if (focus) builder.clue.focus();
}

function drawChunks() {
  const chunks = builds[buildStep][1];
  const available = bankOrder.filter(index => !selectedChunks.includes(index));
  builder.check.disabled = available.length > 0;
  builder.clear.disabled = selectedChunks.length === 0;
  builder.feedback.textContent = '';

  function chunkButton(index, inAnswer) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = chunks[index];
    button.setAttribute('aria-label', `${inAnswer ? 'Remove' : 'Add'}: ${chunks[index]}`);
    button.onclick = () => {
      if (inAnswer) selectedChunks = selectedChunks.filter(item => item !== index);
      else selectedChunks.push(index);
      drawChunks();
      (builder.bank.firstElementChild || builder.check).focus();
    };
    return button;
  }

  builder.bank.replaceChildren(...available.map(index => chunkButton(index, false)));
  builder.answer.replaceChildren(...selectedChunks.map(index => chunkButton(index, true)));
  if (!selectedChunks.length) builder.answer.textContent = 'Tap a chunk below to start.';
}

builder.check.onclick = () => {
  if (selectedChunks.some((index, i) => index !== i)) {
    builder.feedback.textContent = `Try a different order. ${builds[buildStep][2]}`;
    return;
  }
  home.sentences++;
  save();
  for (const button of builder.round.querySelectorAll('button')) button.disabled = true;
  builder.feedback.textContent = `Correct! ${builds[buildStep][1].join(' ')}`;
  builder.next.textContent = home.sentences === builds.length ? 'Finish builder' : 'Next sentence →';
  builder.next.hidden = false;
  builder.next.focus();
};
builder.clear.onclick = () => {
  selectedChunks = [];
  drawChunks();
  builder.bank.firstElementChild.focus();
};
builder.next.onclick = () => showBuild(true);
builder.restart.onclick = () => { home.sentences = 0; save(); showBuild(true); };
showBuild();

const timerButton = byId('speaking-timer');
const timerDisplay = byId('speaking-time');
const timerStatus = byId('speaking-timer-status');
let timerInterval = null;
function resetTimer(finished = false) {
  clearInterval(timerInterval);
  timerInterval = null;
  timerDisplay.textContent = finished ? '0:00' : '0:30';
  timerButton.textContent = 'Start 30-second timer';
  timerStatus.textContent = finished ? 'Time’s up. Use the checklist below to review your answer.' : '';
}
timerButton.onclick = () => {
  if (timerInterval !== null) {
    resetTimer();
    return;
  }
  const deadline = Date.now() + 30000;
  timerDisplay.textContent = '0:30';
  timerButton.textContent = 'Stop timer';
  timerStatus.textContent = 'Start speaking.';
  timerInterval = setInterval(() => {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    timerDisplay.textContent = '0:' + String(seconds).padStart(2, '0');
    if (!seconds) resetTimer(true);
  }, 200);
};
for (const checkbox of document.querySelectorAll('[data-self-check]')) {
  const key = checkbox.dataset.selfCheck;
  checkbox.checked = Boolean(home.selfCheck[key]);
  checkbox.onchange = () => {
    home.selfCheck[key] = checkbox.checked;
    save();
  };
}

const recording='https://www.linguahouse.com/linguafiles/md5/68671a87e4bfc852f48a7af08b8472ae';
const passages=[["Friends is an American sitcom.", "A sitcom is a funny TV series about everyday life."], ["Friends was on TV from 1994 to 2004.", "It has ten seasons.", "The series is about six friends in Manhattan, New York City.", "Their names are Rachel, Monica, Phoebe, Joey, Chandler and Ross.", "They spend time together in their flats and in a coffee shop.", "They talk, laugh, argue and help each other."], ["Each character is different.", "Rachel wants to start a new life and become more independent.", "Monica is organised and likes to do things well.", "Phoebe is unusual and often says surprising things.", "Joey is warm, friendly and sometimes a little naive.", "Chandler often uses jokes and sarcasm.", "Ross is intelligent, but he can be awkward and worried."], ["Many stories in Friends are about small everyday problems.", "A character has a bad date, a difficult job interview, an argument with a friend or an embarrassing moment.", "These problems are not usually very serious, but they are easy to understand.", "That is one reason many people like the series."], ["The programme is also famous for its humour.", "Some jokes come from the characters’ different personalities.", "Some jokes come from misunderstandings.", "Joey’s greeting, often written as “How you doin’?”, became a famous catchphrase.", "A catchphrase is a short phrase that people remember and repeat."], ["For many fans, Friends is comfort TV.", "The coffee shop, the flats and the group of friends feel familiar.", "Viewers can watch the same episodes again and again.", "The characters are not perfect.", "They make mistakes, say the wrong thing and sometimes behave badly.", "But they usually say sorry, forgive each other and stay friends."], ["Today, some jokes in Friends may feel old-fashioned.", "This is normal because the series began in the 1990s.", "We can enjoy the programme and also talk about how humour changes over time."]];
const cuts=[0, 2.17, 6.16, 10.78, 13.0, 17.73, 24.3, 28.18, 32.44, 34.83, 39.15, 43.02, 47.65, 52.55, 56.31, 61.14, 66.2, 74.23, 79.67, 83.45, 86.71, 90.79, 94.0, 100.74, 105.64, 109.62, 114.41, 118.67, 121.27, 126.75, 131.71, 136.13, 140.57, 145.71];
const names=['What is a sitcom?','Six friends in New York','Personalities','Everyday problems','Humour & catchphrases','Comfort TV','Changing tastes'];
const lines=passages.flat();
const state=progress.shadow??={index:0,done:[],hard:[]};
const $=byId;
const player=new Audio();
player.preload='none';
player.src=recording;
$('full').src=recording;
$('source').href=$('official-audio').href;
$('full').onplay=()=>stopAudio();
$('play').addEventListener('click',()=>$('full').pause());
$('part').replaceChildren(...names.map((s,i)=>new Option((i+1)+' · '+s,i)));
let token=0, interval, pending, recorder, limit, hiddenText=false;
const takes=new Map();
function notice(s){$('notice').textContent=s}
function quiet(){
  token++;
  clearInterval(interval);
  clearTimeout(pending);
  player.pause();
  $('mine').pause();
  $('full').pause();
  notice('');
}
function finish(){
  clearTimeout(limit);
  if(recorder?.state==='recording') recorder.stop();
  recorder?.stream.getTracks().forEach(t=>t.stop());
  recorder=null;
  $('mic').textContent='● Record';
}
function leave(){quiet();finish()}
function take(){
  const url=takes.get(state.index);
  $('mine').hidden=!url;
  if(url) $('mine').src=url;
  else $('mine').removeAttribute('src');
}
const startOf=i=>passages.slice(0,i).flat().length;
function status(){
  $('done').textContent=state.done.length+' / 33 practised';
  $('meter').value=state.done.length;
  $('mark').textContent=state.done.includes(state.index)?'✓ Practised':'Mark practised';
  $('retry').textContent=state.hard.includes(state.index)?'★ Saved':'☆ Save for review';
  $('difficult').hidden=!state.hard.length;
  $('difficult').replaceChildren(new Option('Review ('+state.hard.length+')',''),...state.hard.map(i=>new Option('Sentence '+(i+1),i)));
  save();
}
function caption(){
  $('caption').textContent=hiddenText?'Listen for the stressed words.':lines[state.index];
  $('reveal').textContent=hiddenText?'Show text':'Hide text';
}
function choose(i){
  leave();
  state.index=i;
  const part=passages.findIndex((_,p)=>i<startOf(p+1));
  $('part').value=part;
  $('line').replaceChildren(...passages[part].map((_,j)=>new Option('Sentence '+(startOf(part)+j+1),startOf(part)+j)));
  $('line').value=i;
  $('back').disabled=i===0;
  $('forward').disabled=i===lines.length-1;
  $('dictate').value=$('result').textContent='';
  caption();take();status();
}
$('part').onchange=e=>choose(startOf(+e.target.value));
$('line').onchange=e=>choose(+e.target.value);
$('back').onclick=()=>choose(state.index-1);
$('forward').onclick=()=>choose(state.index+1);
$('reveal').onclick=()=>{hiddenText=!hiddenText;caption()};
$('halt').onclick=leave;
$('mine').onplay=()=>{if(!recorder){clearInterval(interval);clearTimeout(pending);token++;player.pause();notice('Your recording')}};
$('hear').onclick=()=>{
  leave();
  const id=token, i=state.index, total=+$('loops').value;
  const fail=()=>{if(id===token){quiet();notice('Audio unavailable. Open Linguahouse below or check your connection.')}};
  function play(n){
    if(id!==token)return;
    notice('Playing '+n+' / '+total);
    player.currentTime=cuts[i];
    player.playbackRate=+$('pace').value;
    player.play().then(()=>{
      if(id!==token)return;
      interval=setInterval(()=>{
        if(player.seeking||(!player.ended&&player.currentTime<cuts[i+1]))return;
        player.pause();
        clearInterval(interval);
        notice('Your turn · Copy the rhythm and stress.');
        const pause=$('gap').value;
        if(n<total) pending=setTimeout(()=>play(n+1),1000*(pause==='auto'?(cuts[i+1]-cuts[i])/player.playbackRate:+pause));
      },20);
    }).catch(fail);
  }
  play(1);
};
$('pace').onchange=()=>player.playbackRate=+$('pace').value;
$('mic').onclick=async()=>{
  if(recorder){finish();return}
  quiet();
  const id=token,i=state.index;
  let stream;
  try{
    notice('Allow microphone access to begin.');
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(id!==token){stream.getTracks().forEach(t=>t.stop());return}
    const r=new MediaRecorder(stream),chunks=[];
    recorder=r;
    r.ondataavailable=e=>{if(e.data.size) chunks.push(e.data)};
    r.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());
      if(!chunks.length)return;
      if(takes.has(i))URL.revokeObjectURL(takes.get(i));
      takes.set(i,URL.createObjectURL(new Blob(chunks,{type:r.mimeType})));
      if(i===state.index){take();notice('Compare your voice with the original.')}
    };
    r.start();
    $('mine').hidden=true;
    notice('Recording · up to 30 seconds');
    $('mic').textContent='■ Finish';
    limit=setTimeout(finish,30000);
  }catch{
    stream?.getTracks().forEach(t=>t.stop());
    finish();
    if(id===token)notice('Microphone unavailable. Check browser permissions or practise aloud.');
  }
};
for(const [id,key] of [['mark','done'],['retry','hard']]){
  $(id).onclick=()=>{
    const list=state[key], idx=list.indexOf(state.index);
    if(idx<0)list.push(state.index);else list.splice(idx,1);
    status();
  };
}
$('difficult').onchange=e=>{if(e.target.value!=='')choose(+e.target.value)};
const clean=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
$('compare').onclick=()=>{
  const text=clean($('dictate').value);
  const line=lines[state.index];
  $('result').textContent=!text?'Type your sentence first.':text===clean(line)?'Correct! Now say it without looking.':'Compare with the original — '+line;
};
$('writing').addEventListener('input',countWriting);
function countWriting(){
  const words=clean($('writing').value);
  const used=vocabulary.filter(([term])=>(' '+words+' ').includes(' '+clean(term)+' '));
  $('count').textContent=(words?words.split(' ').length:0)+' / 80–100 words · Exact vocabulary matches ('+used.length+'/5) '+used.map(a=>a[0]).join(', ');
}
countWriting();
choose(state.index);
window.addEventListener('hashchange',leave);
window.addEventListener('pagehide',leave);
$('dictate').closest('details').addEventListener('toggle',e=>{
  if(e.target.open){hiddenText=true;caption()}
});
$('full-rate').onchange=e=>$('full').playbackRate=+e.target.value;

const links = [...document.querySelectorAll('.steps a')];
const sections = links.map(link => byId(link.hash.slice(1)));
function showSection(focus = false) {
  const requested = location.hash.slice(1) || (progress.afterListening ? progress.section : "reading");
  progress.afterListening=true;
  const active = sections.find(section => section.id === requested) || byId('reading');
  if (active.id !== 'listening') stopAudio();
  if (active.id !== 'home-practice' && timerInterval !== null) resetTimer();
  sections.forEach(section => { section.hidden = section !== active; });
  links.forEach((link, i) => {
    if (sections[i] === active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const nav = document.querySelector('.steps');
  const currentLink = links[sections.indexOf(active)];
  nav.scrollLeft = currentLink.offsetLeft - nav.offsetLeft - (nav.clientWidth - currentLink.offsetWidth)/2;
  progress.section = active.id;
  save();
  if (focus) active.querySelector('h2').focus({ preventScroll: true });
}
window.addEventListener('hashchange', () => showSection(true));
window.addEventListener('pagehide', () => {
  run = null;
  voiceRequest++;
  synth?.cancel();
  if (timerInterval !== null) resetTimer();
});
showSection();
