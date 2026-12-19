'use strict';
(() => {
  const verbs = [
    ['be','was / were','been','là, ở'], ['begin','began','begun','bắt đầu'],
    ['bring','brought','brought','mang đến'], ['buy','bought','bought','mua'],
    ['choose','chose','chosen','chọn'], ['come','came','come','đến'],
    ['do','did','done','làm'], ['find','found','found','tìm thấy, phát hiện'],
    ['get','got','got','nhận, có được'], ['give','gave','given','đưa, cung cấp'],
    ['go','went','gone','đi'], ['have','had','had','có'],
    ['keep','kept','kept','giữ, lưu'], ['leave','left','left','rời đi, để lại'],
    ['make','made','made','làm, tạo'], ['pay','paid','paid','trả tiền'],
    ['read','read','read','đọc (V1 /riːd/, V2 và V3 /red/)'],
    ['say','said','said','nói'], ['send','sent','sent','gửi'],
    ['speak','spoke','spoken','nói chuyện'], ['take','took','taken','lấy, chụp'],
    ['tell','told','told','nói, báo cho ai'], ['think','thought','thought','nghĩ'],
    ['write','wrote','written','viết'],
  ];
  const families = [
    ['apply','application / applicant','applicable','—','nộp đơn / đơn / ứng viên / có thể áp dụng'],
    ['approve','approval','approved','—','phê duyệt / sự phê duyệt / đã được duyệt'],
    ['compete','competition / competitor','competitive','competitively','cạnh tranh / cuộc cạnh tranh / đối thủ / có tính cạnh tranh'],
    ['deliver','delivery','deliverable','—','giao / việc giao hàng / có thể giao được'],
    ['employ','employment / employee / employer','employed','—','tuyển dụng / việc làm / nhân viên / người sử dụng lao động'],
    ['inform','information','informative','—','thông báo / thông tin / cung cấp nhiều thông tin'],
    ['inspect','inspection / inspector','—','—','kiểm tra / cuộc kiểm tra / người kiểm tra'],
    ['protect','protection','protective','—','bảo vệ / sự bảo vệ / có tính bảo vệ'],
    ['qualify','qualification','qualified','—','đủ điều kiện / bằng cấp, tiêu chuẩn / đủ năng lực'],
    ['replace','replacement','replaceable','—','thay thế / vật, người thay thế / có thể thay thế'],
    ['succeed','success','successful','successfully','thành công / sự thành công / thành công / một cách thành công'],
    ['—','effect','effective','effectively','hiệu quả hoặc tác động tùy dạng và ngữ cảnh'],
    ['—','accuracy','accurate','accurately','độ chính xác / chính xác / một cách chính xác'],
    ['care','care','careful','carefully','chú ý / sự cẩn thận / cẩn thận / một cách cẩn thận'],
  ];

  const verbQuiz = [
    ['We ___ eight defective jackets yesterday. (find)','found','Yesterday chỉ thời điểm quá khứ. Find → found.'],
    ['The supplier ___ five replacements last Friday. (send)','sent','Send → sent.'],
    ['I ___ photos of the labels this morning. (take)','took','Câu kể việc đã hoàn tất. Take → took.'],
    ['The buyer ___ a different carrier last week. (choose)','chose','Choose → chose.'],
    ['We didn’t ___ any defective items in the first carton. (find)','find','Sau didn’t dùng V1.'],
    ['Did you ___ the batch number in the report? (write)','write','Sau Did + chủ ngữ, dùng V1.'],
    ['The manager ___ for the replacements yesterday. (pay)','paid','Pay → paid.'],
    ['Three cartons ___ damaged when they arrived. (be)','were','Three cartons là số nhiều. Be ở quá khứ là were.'],
  ];

  const familyQuiz = [
    ['Nhận diện từ loại của “qualified” trong “a qualified technician”.',['Danh từ','Động từ','Tính từ','Trạng từ'],'Tính từ','Qualified bổ nghĩa cho technician.'],
    ['Nhận diện từ loại của “accurately” trong “record the figures accurately”.',['Danh từ','Động từ','Tính từ','Trạng từ'],'Trạng từ','Accurately cho biết cách ghi số liệu.'],
    ['Nhận diện từ loại của “approval” trong “We need approval”.',['Danh từ','Động từ','Tính từ','Trạng từ'],'Danh từ','Approval làm tân ngữ của need.'],
    ['Điền dạng thích hợp của APPROVE: The return requires written ___.','approval','Cần danh từ làm tân ngữ, sau tính từ written.'],
    ['Điền dạng thích hợp của INSPECT: The ___ took an hour.','inspection','Cần danh từ làm chủ ngữ của took.'],
    ['Điền dạng thích hợp của ACCURATE: Please enter the quantity ___.','accurately','Cần trạng từ bổ nghĩa cho enter.'],
    ['Part 5 · Each ___ must submit a résumé by Friday.',['apply','applicant','applicable','applying'],'applicant','Each cần danh từ đếm được số ít. Ngữ cảnh cần người nộp hồ sơ.'],
    ['Part 5 · Could you ___ the damaged items?',['replacement','replaceable','replacing','replace'],'replace','Sau could dùng động từ nguyên mẫu.'],
    ['Part 5 · Wear ___ gloves when opening the cartons.',['protect','protection','protective','protectively'],'protective','Trước gloves cần tính từ mô tả găng tay.'],
    ['Part 5 · The carrier ___ delivered the goods on time.',['succeed','successfully','successful','success'],'successfully','Cần trạng từ bổ nghĩa cho delivered.'],
    ['Part 5 · The manager asked for more ___ about the delay.',['inform','informative','informed','information'],'information','More information là cụm danh từ.'],
    ['Sửa từ sai “effectively”: The team needs an effectively solution.','effective','Trước danh từ solution cần tính từ effective.'],
  ];

  const node = (tag, text) => {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    return element;
  };
  const normalise = text => text.trim().toLowerCase().replace(/\s+/g, ' ');
  function fillTable(id, rows) {
    const table = document.getElementById(id);
    for (const values of rows) {
      const row = node('tr');
      values.forEach((value, index) => {
        const cell = node('td', value);
        if (index < values.length - 1) cell.lang = 'en';
        row.append(cell);
      });
      table.append(row);
    }
  }
  function makeQuiz(id, questions) {
    const form = document.getElementById(id);
    const score = node('output');
    score.setAttribute('aria-live', 'polite');
    const questionsUI = questions.map(([prompt, options, value, reason], index) => {
      const multi = Array.isArray(options);
      const answer = multi ? value : options;
      const explanation = multi ? reason : value;
      const name = id + '-' + index;
      const row = node('fieldset');
      row.append(node('legend', (index + 1) + '. ' + prompt));
      if (multi) {
        for (const option of options) {
          const label = node('label');
          const input = node('input');
          Object.assign(input, {type:'radio',name,value:option,required:true});
          label.append(input, ' ' + option);
          row.append(label);
        }
      } else {
        const input = node('input');
        Object.assign(input, {type:'text',name,required:true,spellcheck:false,autocomplete:'off',lang:'en'});
        input.setAttribute('aria-label', 'Câu ' + (index + 1));
        row.append(input);
      }
      const feedback = node('p');
      feedback.className = 'feedback';
      row.append(feedback);
      form.append(row);
      return {name,answer,explanation,feedback};
    });
    const submit = node('button','Chấm bài');
    submit.type = 'submit';
    const reset = node('button','Làm lại');
    reset.type = 'reset';
    const status = node('p');
    status.setAttribute('role','status');
    form.append(submit, ' ', reset, score, status);
    const storage = 'vqa-l5-language-v1:' + id;
    let current = {};
    try { current = JSON.parse(localStorage.getItem(storage)) || {}; } catch {}
    function persist() {
      try { localStorage.setItem(storage,JSON.stringify(current)); }
      catch { status.textContent = 'Trình duyệt không lưu được bài làm trong phiên này.'; }
    }
    function grade() {
      let right = 0;
      for (const q of questionsUI) {
        const correct = normalise(current.answers[q.name] || '') === normalise(q.answer);
        if (correct) right++;
        q.feedback.textContent = (correct ? 'Đúng. ' : 'Đáp án: ' + q.answer + '. ') + q.explanation;
      }
      score.textContent = 'Kết quả: ' + right + '/' + questionsUI.length;
    }
    for (const [name, answer] of Object.entries(current.answers || {})) {
      const input = form.elements.namedItem(name);
      if (input) input.value = answer;
    }
    if (current.graded && current.answers) grade();
    form.addEventListener('submit', event => {
      event.preventDefault();
      const answers = Object.fromEntries(new FormData(form));
      if (questionsUI.some(q => !normalise(answers[q.name] || ''))) {
        score.textContent = 'Điền đủ đáp án trước khi chấm.';
        return;
      }
      current = {answers,graded:true};
      persist();
      grade();
    });
    form.addEventListener('reset', () => {
      current = {};
      persist();
      score.textContent = '';
      for (const q of questionsUI) q.feedback.textContent = '';
    });
  }
  fillTable('verb-list', verbs);
  fillTable('family-list', families);
  makeQuiz('verb-quiz', verbQuiz);
  makeQuiz('family-quiz', familyQuiz);
})();
