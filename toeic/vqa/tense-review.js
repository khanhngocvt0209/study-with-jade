'use strict';

(() => {
  const storageKey = 'vqa-tense-review-v1';
  const bank = window.tenseBank;
  const mixedQuestions = window.tenseMix;
  const notes = document.querySelector('#tense-notes');
  const practice = document.querySelector('#tense-practice');
  const mixSettings = document.querySelector('#mix-settings');
  const mixTypes = document.querySelector('#mix-types');
  const mixCount = document.querySelector('#mix-count');
  const mixStatus = document.querySelector('#mix-status');
  const mixQuiz = document.querySelector('#mix-quiz');
  const byId = new Map();
  const catalog = bank.map(tense => {
    const entry = (question, index) => {
      const [prompt, correct, ...tail] = question;
      const id = tense.id + '-' + index;
      const explanation = tail.pop();
      const item = {id, tense: tense.name, prompt, options: [correct, ...tail], explanation};
      byId.set(id, item);
      return item;
    };
    return {
      ...tense,
      practice: tense.questions.map(entry),
      mixed: mixedQuestions[tense.id].map((question, index) => entry(question, tense.questions.length + index))
    };
  });
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {}

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
    } catch {}
  }

  function shuffle(values) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[j], result[i]] = [result[i], result[j]];
    }
    return result;
  }

  // Give each quiz a stable option order across reloads.
  function optionOrder(item, index) {
    const offset = (item.prompt.length + index) % 4;
    const order = [0, 1, 2, 3];
    return order.slice(offset).concat(order.slice(0, offset));
  }

  function renderQuiz(container, items, key, showTense = false) {
    const form = document.createElement('form');
    form.innerHTML = items.map((item, index) => {
      const name = key + '-' + index;
      const label = (n, letter) => '<label lang="en"><input type="radio" name="' + name +
        '" value="' + n + '" required><span>' + letter + '. ' + item.options[n] + '</span></label>';
      return '<fieldset><legend lang="en">' + (index + 1) + '. ' + item.prompt +
        '</legend><div class="tense-choices">' + optionOrder(item, index)
          .map((n, i) => label(n, 'ABCD'[i])).join('') +
        '</div><p class="tense-feedback"></p></fieldset>';
    }).join('') + '<div class="tense-actions"><button class="primary" type="submit">Chấm điểm</button>' +
      '<button type="reset">Làm lại</button></div><output class="tense-status" aria-live="polite" tabindex="-1"></output>';
    const score = form.querySelector('output');
    const submit = form.querySelector('button[type=submit]');
    const feedback = [...form.querySelectorAll('.tense-feedback')];

    function grade(answers) {
      let correct = 0;
      items.forEach((item, index) => {
        const right = answers[index] === '0';
        correct += Number(right);
        feedback[index].textContent = (right ? 'Đúng' : 'Đáp án: ' + item.options[0]) +
          (showTense ? ' · ' + item.tense : '') + '. ' + item.explanation;
      });
      form.querySelectorAll('input').forEach(input => { input.disabled = true; });
      submit.hidden = true;
      score.textContent = 'Kết quả: ' + correct + '/' + items.length;
    }

    const previous = saved[key];
    if (Array.isArray(previous) && previous.length === items.length &&
        previous.every(answer => /^[0-3]$/.test(answer))) {
      previous.forEach((answer, index) => {
        form.elements[key + '-' + index].value = answer;
      });
      grade(previous);
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity() || submit.hidden) return;
      const answers = items.map((_, index) => form.elements[key + '-' + index].value);
      grade(answers);
      saved[key] = answers;
      save();
      score.focus();
    });
    form.addEventListener('reset', () => {
      delete saved[key];
      save();
      form.querySelectorAll('input').forEach(input => { input.disabled = false; });
      submit.hidden = false;
      feedback.forEach(element => { element.textContent = ''; });
      score.textContent = '';
    });
    container.replaceChildren(form);
  }

  notes.innerHTML = catalog.map((tense, index) => (
    '<details id="learn-' + tense.id + '"' + (index === 0 ? ' open' : '') + '><summary>' +
    tense.name + ' <span lang="en">' + tense.english + '</span></summary><div class="tense-notes">' +
    '<p><strong>Cách dùng</strong> · ' + tense.use + '</p>' +
    '<dl class="tense-grid">' + ['Khẳng định', 'Phủ định', 'Câu hỏi'].map((label, i) =>
      '<div><dt>' + label + '</dt><dd>' + tense.form[i] + '</dd></div>').join('') + '</dl>' +
    (tense.be ? '<p>' + tense.be + '</p>' : '') +
    '<p><strong>Dấu hiệu thường gặp</strong> · ' + tense.clues + '</p>' +
    '<div class="tense-example"><p lang="en"><strong>' + tense.example + '</strong></p><p>' +
    tense.meaning + '</p></div><p class="tense-compare"><strong>So sánh</strong> · ' + tense.compare +
    '</p><a href="#practice-' + tense.id + '">Luyện ' + tense.name.toLowerCase() + ' →</a></div></details>'
  )).join('');

  practice.innerHTML = catalog.map(tense => '<details id="practice-' + tense.id + '"><summary>' + tense.name +
    ' <span>6 câu</span></summary><div id="quiz-' + tense.id + '"></div></details>').join('');
  catalog.forEach(tense => {
    renderQuiz(document.querySelector('#quiz-' + tense.id), tense.practice, tense.id);
  });

  function openPracticeLink() {
    if (!location.hash.startsWith('#practice-')) return;
    const details = document.getElementById(location.hash.slice(1));
    if (details) details.open = true;
  }
  window.addEventListener('hashchange', openPracticeLink);
  notes.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#practice-"]');
    if (link) document.getElementById(link.hash.slice(1)).open = true;
  });
  openPracticeLink();

  const defaultTypes = ['present-simple', 'past-simple', 'present-perfect', 'future-simple'];
  const savedTypes = Array.isArray(saved.mixTypes) ? saved.mixTypes : defaultTypes;
  mixTypes.innerHTML = catalog.map(tense => '<label><input type="checkbox" name="tense" value="' +
    tense.id + '"' + (savedTypes.includes(tense.id) ? ' checked' : '') + '>' + tense.name + '</label>').join('');

  function selectedTenses() {
    const selected = new Set(new FormData(mixSettings).getAll('tense'));
    return catalog.filter(tense => selected.has(tense.id));
  }

  function updateCounts(preference = 10) {
    const selected = selectedTenses();
    const available = selected.reduce((sum, tense) => sum + tense.practice.length + tense.mixed.length, 0);
    const counts = [5, 10, 15, 20].filter(count => count >= selected.length && count <= available);
    mixCount.innerHTML = counts.map(count => '<option value="' + count + '">' + count + ' câu</option>').join('');
    mixCount.disabled = counts.length === 0;
    mixCount.value = String(counts.includes(preference) ? preference : counts[0] ?? '');
  }
  mixTypes.addEventListener('change', () => {
    updateCounts(Number(mixCount.value) || 10);
    mixStatus.textContent = '';
  });
  updateCounts(saved.mixCount);

  function showMix(items, announce = false) {
    renderQuiz(mixQuiz, items, 'mixAnswers', true);
    mixStatus.textContent = 'Bài trộn · ' + items.length + ' câu từ ' +
      new Set(items.map(item => item.tense)).size + ' thì.';
    if (announce) mixQuiz.querySelector('input').focus();
  }

  const restored = Array.isArray(saved.mixIds) ? saved.mixIds.map(id => byId.get(id)) : [];
  if (restored.length && restored.every(Boolean)) showMix(restored);

  mixSettings.addEventListener('submit', event => {
    event.preventDefault();
    const selected = selectedTenses();
    if (selected.length < 2) {
      mixStatus.textContent = 'Chọn ít nhất 2 thì để tạo bài trộn.';
      mixTypes.querySelector('input:not(:checked)').focus();
      return;
    }
    const groups = shuffle(selected).map(tense => [...shuffle(tense.mixed), ...shuffle(tense.practice)]);
    const count = Number(mixCount.value);
    const drawn = [];
    for (let i = 0; i < count; i++) {
      drawn.push(groups[i % groups.length].shift());
    }
    const items = shuffle(drawn);
    delete saved.mixAnswers;
    saved.mixTypes = selected.map(tense => tense.id);
    saved.mixCount = count;
    saved.mixIds = items.map(item => item.id);
    save();
    showMix(items, true);
  });
})();
