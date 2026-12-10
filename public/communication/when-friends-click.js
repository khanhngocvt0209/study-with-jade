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

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    byId('storage-note').textContent = 'Changes are available until you close or reload this page.';
  }
}

const vocabulary = [
  ['sitcom', '/ˈsɪtkɒm/', 'phim hài tình huống', 'We watch a sitcom after dinner.'],
  ['catchphrase', '/ˈkætʃfreɪz/', 'câu nói đặc trưng dễ nhớ', 'The character says the same catchphrase in every episode.'],
  ['episode', '/ˈepɪsəʊd/', 'tập phim', 'I watched the first episode last night.'],
  ['character', '/ˈkærəktə/', 'nhân vật', 'My favourite character is the woman who runs the café.'],
  ['TV series', '/ˌtiː ˈviː ˈsɪəriːz/', 'phim hoặc chương trình truyền hình nhiều tập', 'What TV series are you watching?'],
  ['funny', '/ˈfʌni/', 'hài hước, buồn cười', 'I like funny stories about everyday life.'],
  ['friendship', '/ˈfrendʃɪp/', 'tình bạn', 'Their friendship started at school.'],
  ['coffee shop', '/ˈkɒfi ʃɒp/', 'quán cà phê', 'Let’s meet at the coffee shop next to the station.'],
  ['flat', '/flæt/', 'căn hộ', 'She shares a flat with her best friend.'],
  ['joke', '/dʒəʊk/', 'câu nói đùa', 'He told a joke and everyone laughed.'],
  ['old-fashioned', '/ˌəʊld ˈfæʃənd/', 'lỗi thời, kiểu cũ', 'Some jokes in that show sound old-fashioned today.'],
  ['strike a chord', '/straɪk ə kɔːd/', 'tạo sự đồng cảm, chạm đến cảm xúc', 'That story struck a chord with me.'],
  ['stand the test of time', '/stænd ðə test əv taɪm/', 'vẫn hay hoặc có giá trị theo thời gian', 'A good story can stand the test of time.'],
  ['show its age', '/ʃəʊ ɪts eɪdʒ/', 'bắt đầu lộ vẻ lỗi thời', 'The old special effects are starting to show their age.']
];
const decks = { core: vocabulary.slice(0, 11), expressions: vocabulary.slice(11), all: vocabulary };
let cards = [...decks.core];
let cardIndex = 0;
let flipped = false;

function showCard() {
  const card = cards[cardIndex];
  const flip = byId('flip');
  flip.hidden = !card;
  byId('deck-empty').hidden = Boolean(card);
  byId('card-count').textContent = card ? `${cardIndex + 1} of ${cards.length}` : '0 cards to review';
  byId('previous').disabled = cardIndex === 0;
  byId('next').disabled = cardIndex + 1 >= cards.length;
  byId('pronounce').disabled = !card;
  byId('known').disabled = !card;
  if (!card) return;

  const [word, ipa, meaning, example] = card;
  flip.dataset.back = String(flipped);
  flip.innerHTML = flipped
    ? `<strong lang="vi">${meaning}</strong><span>${word} · ${ipa}</span><span>${example}</span><small>Flip to word</small>`
    : `<strong>${word}</strong><small>Flip to meaning</small>`;
  const known = Boolean(progress.known[word]);
  byId('known').setAttribute('aria-pressed', String(known));
  byId('known').textContent = known ? 'Mark as still learning' : 'Mark as known';
}

function updateDeck(shuffle = false, keepPosition = false) {
  cards = decks[byId('deck').value].filter(([word]) => !byId('review-only').checked || !progress.known[word]);
  if (shuffle) {
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
  }
  cardIndex = keepPosition ? Math.max(0, Math.min(cardIndex, cards.length - 1)) : 0;
  flipped = false;
  showCard();
}

byId('deck').onchange = byId('review-only').onchange = () => updateDeck();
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
    ['Why should friends say sorry when they make a mistake?', 'I think friends should say sorry because …', 'It shows that they care about each other. It also helps them talk about what went wrong.', 'What could you say after forgetting a friend’s birthday?']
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

const links = [...document.querySelectorAll('.steps a')];
const sections = links.map(link => byId(link.hash.slice(1)));
function showSection(focus = false) {
  const requested = location.hash.slice(1) || progress.section;
  const active = sections.find(section => section.id === requested) || byId('listening');
  if (active.id !== 'listening') stopAudio();
  sections.forEach(section => { section.hidden = section !== active; });
  links.forEach((link, i) => {
    if (sections[i] === active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  progress.section = active.id;
  save();
  if (focus) active.querySelector('h2').focus({ preventScroll: true });
}
window.addEventListener('hashchange', () => showSection(true));
window.addEventListener('pagehide', () => {
  run = null;
  voiceRequest++;
  synth?.cancel();
});
showSection();
