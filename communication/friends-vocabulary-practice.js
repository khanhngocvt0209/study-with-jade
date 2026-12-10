import { contextItems, decks, vocabulary } from './friends-vocabulary.js?v=4';

const spellingAlternatives = {
  organised: ['organized'],
  naive: ['naïve'],
  cosy: ['cozy'],
  criticise: ['criticize'],
  humour: ['humor'],
  programme: ['program']
};

function spellingKey(text) {
  return text.trim().toLowerCase().normalize('NFC').replace(/[‐‑–-]/g, ' ').replace(/\s+/g, ' ').replace(/[.!?]$/, '');
}

export function makeExampleTranslation(text) {
  const translation = document.createElement('span');
  translation.className = 'example-translation';
  translation.lang = 'vi';
  translation.textContent = text;
  return translation;
}

export function mountVocabularyPractice(section, { progress, save, shuffle, playWord }) {
  const get = id => section.querySelector('#' + id);
  const mode = get('vocab-mode');
  const deck = get('vocab-deck');
  const round = get('vocab-round');
  const reviewCount = get('vocab-review-count');
  const match = get('vocab-match');
  const words = get('match-words');
  const meanings = get('match-meanings');
  const clue = get('vocab-clue');
  const options = get('vocab-options');
  const typeForm = get('vocab-type');
  const answer = get('vocab-answer');
  const hear = get('vocab-hear');
  const reveal = get('vocab-reveal');
  const feedback = get('vocab-feedback');
  const next = get('vocab-next');
  deck.replaceChildren(...Object.entries(decks).map(([id, item]) => new Option(item.label, id)), new Option('Missed words', 'missed'));
  mode.querySelector('[value=listen]').disabled = !playWord;

  let session;
  let index;
  let firstTry;
  let missedThisItem;
  let selectedWord;
  let remaining;
  let matchErrors;

  function updateReviewCount() {
    reviewCount.textContent = `Missed words to review: ${progress.missed.length}`;
  }
  function changeMissed(term, missed) {
    const hasTerm = progress.missed.includes(term);
    if (missed === hasTerm) return;
    if (missed) progress.missed.push(term);
    else progress.missed = progress.missed.filter(item => item !== term);
    save();
    updateReviewCount();
  }
  function clearRound() {
    for (const panel of [match, clue, options, typeForm, next]) panel.hidden = true;
    feedback.textContent = '';
    round.textContent = '';
  }
  function button(label, action) {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = label;
    item.onclick = () => action(item);
    return item;
  }
  function finish(total, score) {
    clearRound();
    round.textContent = `Round complete. ${score} of ${total} correct on the first try.`;
    feedback.textContent = progress.missed.length ? 'Choose Missed words for another round with those terms.' : 'All caught up. Start another round for more practice.';
    round.focus();
  }

  function drawMatch() {
    selectedWord = null;
    remaining = new Set(session.items.map(([term]) => term));
    matchErrors = new Set();
    const wordButtons = new Map();
    const meaningButtons = new Map();
    round.textContent = `0 of ${remaining.size} pairs. Select an English word, then its Vietnamese meaning.`;
    match.hidden = false;
    words.replaceChildren(...session.items.map(([term]) => {
      const item = button(term, () => {
        selectedWord = term;
        for (const [word, choice] of wordButtons) choice.setAttribute('aria-pressed', String(word === term));
        feedback.textContent = 'Now select its Vietnamese meaning.';
      });
      item.setAttribute('aria-pressed', 'false');
      wordButtons.set(term, item);
      return item;
    }));
    meanings.replaceChildren(...shuffle([...session.items]).map(([term, , meaning]) => {
      const item = button(meaning, () => {
        if (!selectedWord) {
          feedback.textContent = 'Select an English word first.';
          return;
        }
        if (selectedWord !== term) {
          matchErrors.add(selectedWord);
          changeMissed(selectedWord, true);
          feedback.textContent = 'Those don’t match. Try a different meaning.';
          return;
        }

        if (session.deck === 'missed' && !matchErrors.has(term)) changeMissed(term, false);
        remaining.delete(term);
        const wordButton = wordButtons.get(term);
        wordButton.setAttribute('aria-pressed', 'false');
        for (const choice of [wordButton, meaningButtons.get(term)]) {
          choice.disabled = true;
          choice.classList.add('matched');
        }
        selectedWord = null;
        if (!remaining.size) {
          finish(session.items.length, session.items.length - matchErrors.size);
          return;
        }
        round.textContent = `${session.items.length - remaining.size} of ${session.items.length} pairs matched.`;
        feedback.textContent = 'Correct! Select another word.';
        words.querySelector('button:enabled')?.focus();
      });
      meaningButtons.set(term, item);
      return item;
    }));
    round.focus();
  }

  function showItem() {
    clearRound();
    missedThisItem = false;
    if (index === session.items.length) {
      finish(session.items.length, firstTry);
      return;
    }
    round.textContent = `Question ${index + 1} of ${session.items.length}`;
    if (session.mode === 'context') {
      const [prompt, correct, wrong, term] = session.items[index];
      clue.lang = 'en';
      clue.textContent = prompt;
      clue.hidden = false;
      options.hidden = false;
      options.replaceChildren(...shuffle([correct, ...wrong]).map(choice => button(choice, item => {
        if (choice !== correct) {
          missedThisItem = true;
          changeMissed(term, true);
          item.disabled = true;
          feedback.textContent = 'Read the whole sentence and try another answer.';
          options.querySelector('button:enabled')?.focus();
          return;
        }
        for (const choice of options.children) choice.disabled = true;
        accept(term, true, `Correct! ${prompt.replace('___', correct)}`);
      })));
      clue.focus();
      return;
    }
    const listening = session.mode === 'listen';
    clue.lang = listening ? 'en' : 'vi';
    clue.textContent = listening ? 'Play the word or phrase, then type what you hear.' : session.items[index][2];
    clue.hidden = false;
    typeForm.hidden = false;
    hear.hidden = !listening;
    for (const control of typeForm.elements) control.disabled = false;
    answer.value = '';
    (listening ? hear : clue).focus();
  }

  function accept(term, correct, message, exampleVi) {
    if (correct && !missedThisItem) {
      firstTry++;
      if (session.deck === 'missed') changeMissed(term, false);
    } else {
      changeMissed(term, true);
    }
    for (const control of typeForm.elements) control.disabled = true;
    feedback.textContent = message;
    if (exampleVi) feedback.append(makeExampleTranslation(exampleVi));
    next.textContent = index + 1 === session.items.length ? 'Finish round' : 'Next →';
    next.hidden = false;
    next.focus();
  }

  mode.onchange = () => { deck.disabled = mode.value === 'context'; };
  mode.onchange();
  get('vocab-settings').onsubmit = event => {
    event.preventDefault();
    clearRound();
    const group = mode.value === 'context' ? 'all' : deck.value;
    const pool = group === 'missed'
      ? vocabulary.filter(([word]) => progress.missed.includes(word))
      : decks[group].cards;
    const items = mode.value === 'context'
      ? shuffle([...contextItems])
      : shuffle([...pool]).slice(0, mode.value === 'match' ? 6 : 8);
    if (!items.length) {
      feedback.textContent = 'No missed words yet. Pick a word group and start a round first.';
      return;
    }
    session = { mode: mode.value, deck: group, items };
    index = 0;
    firstTry = 0;
    if (session.mode === 'match') drawMatch();
    else showItem();
  };
  typeForm.onsubmit = event => {
    event.preventDefault();
    const [term, , , example, exampleVi] = session.items[index];
    const expected = [term, ...(spellingAlternatives[term] || [])].map(spellingKey);
    if (!expected.includes(spellingKey(answer.value))) {
      missedThisItem = true;
      changeMissed(term, true);
      feedback.textContent = 'Check your spelling and try again. Use Show answer if you’re stuck.';
      answer.select();
      return;
    }
    accept(term, true, `Correct! ${example}`, exampleVi);
  };
  reveal.onclick = () => {
    const [term, , , example, exampleVi] = session.items[index];
    accept(term, false, `Answer: ${term}. ${example}`, exampleVi);
  };
  hear.onclick = () => {
    const item = session.items[index];
    feedback.textContent = '';
    playWord(item[0], () => {
      if (session.mode === 'listen' && item === session.items[index] && !hear.disabled) {
        feedback.textContent = 'Audio could not play in this browser. Try again or choose Read and type.';
      }
    });
  };
  next.onclick = () => { index++; showItem(); };
  updateReviewCount();
}
