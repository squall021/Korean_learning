const icons = {
  bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
  repeat: '<path d="M20 9a8 8 0 1 0 0 6M20 4v5h-5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  home: '<path d="m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9"/>',
  book: '<path d="M12 6v15m0-15c-2.5-2-6.3-2.5-10-1.4v14c3.7-1.1 7.5-.6 10 1.4 2.5-2 6.3-2.5 10-1.4v-14c-3.7-1.1-7.5-.6-10 1.4Z"/>',
  blocks: '<path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h16v7H4z"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.6-3.6A8.5 8.5 0 1 1 21 11.5Z"/><path d="M9 11.5h.01m3.5 0h.01m3.5 0h.01"/>',
  bubbles: '<path d="M4 5h12a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-6l-5 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><path d="M21 9v7a2 2 0 0 1-2 2h-1v3l-4-3h-3"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-1.8 5.2-5.2 1.8 1.8-5.2Z"/>',
  chart: '<path d="M4 19h16M7 15v-4m5 4V8m5 7V5"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4Zm13-.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>',
  waveform: '<path d="M3 12h3l2-4 3 8 3-12 3 16 2-8h2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
};

export function icon(name) {
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

export function escape(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

export function ko(value, className = "") {
  return `<span lang="ko" class="${className}">${escape(value)}</span>`;
}

export function rich(value) {
  return escape(value).replace(/[ㄱ-ㆎ가-힣]+(?:[ …/＋]+[ㄱ-ㆎ가-힣]+)*/gu, match => `<span lang="ko">${match}</span>`);
}

export function playButton(audio, spoken, label = "播放") {
  return `<button class="button play-button" type="button" data-audio="${escape(audio)}" aria-pressed="false">
    ${icon("sound")}<span>${escape(label)}</span>${spoken ? `<span class="sr-only"> ${ko(spoken)}</span>` : ""}
  </button>`;
}

export function questionForm(quiz, id = "pattern-form") {
  return `<form class="pattern-form" id="${escape(id)}" data-question="${escape(quiz.id)}">
      <fieldset><legend>${rich(quiz.prompt)}</legend>
        <div class="pattern-choices">${quiz.choices.map((choice, index) => `<label class="choice">
          <input type="radio" name="expression" value="${index}" required><span>${rich(choice)}</span>
        </label>`).join("")}</div>
      </fieldset>
      <div class="form-actions"><button type="submit" class="button primary">確認答案</button></div>
      <p class="feedback" role="status"></p>
    </form>`;
}

export function checkWriting(input, writing) {
  const answer = input.normalize("NFC").trim().replace(/[.!?。！？]+$/u, "").trimEnd();
  return writing.answers.includes(answer);
}

export function updateFeedback(element, message, state) {
  element.innerHTML = rich(message);
  element.dataset.state = state;
}
