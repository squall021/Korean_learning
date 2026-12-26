import { finals, initials, letters, vowels } from "./content/letters.js";
import { readingLessons } from "./content/hangul.js";
import { letterLessons, ruleLessons } from "./content/hangul-path.js";
import { writingGroups } from "./content/writing.js";
import { finalExamples, initialExamples, patternIndex, shortReadings } from "./content/study-tools.js";
import { pickRound, dayKey, levels } from "./records.js";
import { solution, origin } from "./learning.js";
import { checkWriting, escape, ko, playButton, questionForm, rich, updateFeedback } from "./ui.js";

const titles = {
  alphabet: "韓文字母表",
  review: "複習",
  patterns: "句型索引",
  "short-reading": "韓語短閱讀",
};

export function studyTitle(fragment) {
  const [page, ...parts] = fragment.split("/");
  if (!Object.hasOwn(titles, page)) return null;
  if (page === "short-reading") return shortReadings.find(reading => reading.id === parts[0])?.title ?? titles[page];
  return titles[page];
}

function studyShell(title, description, body, parent = "") {
  return `<div class="lesson-shell study-page">
    <nav class="breadcrumbs" aria-label="目前位置"><a href="#home">首頁</a>${parent}</nav>
    <header class="lesson-intro"><h1 tabindex="-1">${escape(title)}</h1><p>${rich(description)}</p></header>
    ${body}
  </div>`;
}

const alphabetSections = [
  ["initial", `子音 ${initials.length}`],
  ["vowel", `母音 ${vowels.length}`],
  ["final", `收音 ${finals.length - 1}`],
];

const tenseInitials = "ㄲㄸㅃㅆㅉ";
const letterGroups = {
  initial: [
    { title: "基本子音", characters: initials.filter(character => !tenseInitials.includes(character)) },
    { title: "雙寫的緊音", characters: [...tenseInitials] },
  ],
  vowel: writingGroups.map(({ title, characters }) => ({
    title, characters: characters.filter(character => vowels.includes(character)),
  })).filter(group => group.characters.length),
};

function alphabetLetter(character, context) {
  const letter = letters[character];
  const initial = letter.role === "initial";
  const example = initial ? initialExamples[character] : { text: letter.name, audio: letter.audio };
  const source = [...readingLessons, ...letterLessons].find(lesson => lesson.letters.includes(character));
  return `<div class="letter-reference-detail" id="letter-reference-detail">
    <h3>${ko(character)} ${initial ? ko(letter.name) : `組成 ${ko(example.text)}`}</h3>
    <p>${rich(letter.hint)}</p>
    ${initial ? `<p class="pronunciation">例音節 ${ko(example.text)}</p>` : ""}
    <div class="form-actions">
      ${initial ? playButton(letter.audio, letter.name, "聽字母名稱") : ""}
      ${playButton(example.audio, example.text, "聽音節")}
    </div>
    <div class="study-links">
      ${context.courseLink(source.id, "看對應課程", 0)}
      <a href="#writing/${character}">看 ${ko(character)} 的筆順</a>
    </div>
  </div>`;
}

function finalExample(character, context) {
  const example = finalExamples[character];
  return `<li class="final-example">
    ${ko(character, "reference-glyph")}
    <div><p>${ko(example.text)} <span class="pronunciation">讀作 ${ko(example.pronunciation)}</span></p>
      <p>${rich(example.note)}</p>${context.courseLink(example.lesson, "看對應課程", 0)}</div>
    ${playButton(example.audio, example.text, "聽例詞")}
  </li>`;
}

function finalTable(context) {
  const representatives = ruleLessons[0].examples.map(example => example.parts[2]);
  return `<section class="lesson-panel">
    <h2>七個詞尾代表音</h2>
    <p class="explorer-note">先聽單獨念的詞尾。遇到後面的助詞、語尾或子音，讀法會隨相鄰的音改變。</p>
    <ul class="final-examples">${representatives.map(character => finalExample(character, context)).join("")}</ul>
  </section>
  <details class="lesson-panel disclosure final-disclosure">
    <summary>展開完整 27 種收音拼寫</summary>
    <p class="explorer-note">例詞保留原本的拼寫，旁邊標出這個詞的讀法。雙收音與帶 ㅎ 的組合先配例詞記。</p>
    <ul class="final-examples">${finals.slice(1).map(character => finalExample(character, context)).join("")}</ul>
  </details>`;
}

function alphabetPage(section, character, context) {
  const kind = alphabetSections.some(([id]) => id === section) ? section : "initial";
  const groups = letterGroups[kind];
  const selected = groups?.some(group => group.characters.includes(character)) ? character : groups?.[0].characters[0];
  const navigation = `<nav class="study-switcher" aria-label="字母表分類">${alphabetSections.map(([id, label]) =>
    `<a class="button secondary" href="#alphabet/${id}" data-alphabet-section="${id}"${kind === id ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>`;
  const layoutExamples = kind === "vowel" ? `<ul class="vowel-layout-examples" aria-label="母音在音節裡的位置">
    <li>${ko("가")} 直式在右</li><li>${ko("고")} 橫式在下</li><li>${ko("과")} 混合在下及右</li>
  </ul>` : "";
  const body = kind === "final" ? finalTable(context) : `<div class="letter-reference-groups">${groups.map(group =>
    `<section class="lesson-panel letter-reference-group">
      <h2>${rich(group.title)}</h2>
      <div class="glyph-choices">${group.characters.map(glyph => `<a class="choice" href="#alphabet/${kind}/${glyph}"
        data-alphabet-glyph="${glyph}"${glyph === selected ? ' aria-current="true"' : ""}>${ko(glyph)}</a>`).join("")}</div>
      ${group.characters.includes(selected) ? alphabetLetter(selected, context) : ""}
    </section>`).join("")}</div>`;
  return studyShell(titles.alphabet, "選字母聽示範，或回到課程練習音節位置。", `${navigation}${layoutExamples}
    <p class="audio-status" id="audio-status" role="status"></p>${body}
    <nav class="study-links" aria-label="延伸拼讀練習"><a href="#syllables">音節查詢</a><a href="#writing">韓文字母書寫</a></nav>`,
  '<span aria-hidden="true">›</span><a href="#reading">韓文拼讀</a>');
}

function patternsPage(context) {
  return studyShell(titles.patterns, "用韓文句型或中文意思查找，點回原課練習。", `
    <div class="pattern-search"><label for="pattern-search">搜尋句型</label>
      <input id="pattern-search" type="search"><p id="pattern-count" role="status">共 ${patternIndex.length} 個句型</p></div>
    <p class="audio-status" id="audio-status" role="status"></p>
    <div class="study-stack">${patternIndex.map(pattern => `<section class="lesson-panel pattern-entry">
      <div class="library-heading"><h2>${rich(pattern.form)}</h2>${context.favorite(pattern.lesson)}</div><p><strong>${rich(pattern.meaning)}</strong></p>
      <p class="step-lead">${rich(pattern.note)}</p>
      <div class="pattern-examples">${pattern.examples.map(index => {
        const example = context.lessonsById.get(pattern.lesson).pattern.examples[index];
        return `<div class="pattern-example"><div>${ko(example.text, "dialogue-ko")}<p class="translation">${rich(example.translation)}</p></div>
          <div class="item-actions">${playButton(example.audio, example.text, "聽例句")}${context.favorite(example.audio)}</div></div>`;
      }).join("")}</div>
      <p class="study-links">${context.courseLink(pattern.lesson, "回課程練句型", 2)}</p>
    </section>`).join("")}</div>`);
}

function readingsPage(reading, context) {
  if (!reading) {
    return studyShell(titles["short-reading"], "讀完生活裡的一小段韓文，再回答兩道理解題。", `
      <ul class="reading-catalog">${shortReadings.map(entry => `<li><a href="#short-reading/${entry.id}">
        ${ko(entry.korean, "reading-ko")}<strong>${escape(entry.title)}</strong><span>${escape(entry.goal)}</span>
      </a></li>`).join("")}</ul>`);
  }
  return studyShell(reading.title, reading.goal, `
    <section class="lesson-panel">
      <h2>${ko(reading.korean)}</h2>
      <div class="reading-lines">${reading.lines.map(([text]) => `<p>${ko(text)}</p>`).join("")}</div>
      <details class="disclosure"><summary>查看繁中翻譯</summary>
        <ol class="reading-translation">${reading.lines.map(([, translation]) => `<li>${escape(translation)}</li>`).join("")}</ol>
      </details>
    </section>
    <section class="lesson-panel">
      <h2>閱讀理解</h2>
      ${reading.questions.map((question, index) => questionForm({
        ...question, prompt: `${index + 1}. ${question.prompt}`,
      }, `reading-${question.id}`)).join("")}
    </section>
    <nav class="study-links reading-related" aria-label="相關課程">
      ${reading.lessons.map(id => context.courseLink(id)).join("")}
    </nav>`, '<span aria-hidden="true">›</span><a href="#short-reading">韓語短閱讀</a>');
}

const starterIds = ["basics-build-ga", "layout-listen-ga", "batchim-build-gan"];

function beginReview(context, mode, group, size) {
  const { catalog, store, hasAttempted } = context;
  store.refresh();
  const stats = store.data.$study?.stats ?? {};
  const pool = catalog.bank.filter(q => {
    const stat = stats[q.id];
    if (mode === "due") return stat?.due <= dayKey();
    if (mode === "mistakes") return stat?.level === 0;
    if (mode === "history") return stat?.wrong;
    if (mode === "stage" && group) return q.lesson?.group === group && (!q.writing || stat);
    return stat || hasAttempted(q);
  });
  if (!mode) {
    for (const q of [...starterIds.map(id => catalog.questions.get(id)),...catalog.bank]) {
      if (pool.length >= size) break;
      if (!pool.includes(q) && !q.writing && !q.reading) pool.push(q);
    }
  }
  return { questions: pickRound(pool,stats,hasAttempted,size) };
}

function bindReview(main, context, mode, group) {
  const panel = main.querySelector("#review-panel");
  const sizes = main.querySelector(".round-size");
  let size = 3;
  let round, position, missed;

  function start() {
    context.stopAudio();
    sizes.hidden = false;
    round = beginReview(context,mode,group,size);
    position = 0;
    missed = [];
    sizes.querySelectorAll("button").forEach(button => { button.disabled = false; });
    if (round.questions.length) showQuestion();
    else panel.innerHTML = `<h2 tabindex="-1">目前沒有待練的題目</h2>
      <div class="study-links"><a href="#review">綜合複習</a><a href="#learning">我的學習</a></div>`;
  }

  sizes.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || size === Number(button.value)) return;
    size = Number(button.value);
    sizes.querySelectorAll("button").forEach(el => el.setAttribute("aria-pressed",String(el === button)));
    start();
  });

  function showQuestion() {
    const question = round.questions[position];
    const stat = context.store.data.$study?.stats?.[question.id];
    const description = stat ? levels[stat.level] : context.hasAttempted(question) ? "練過的題目" : "試練";
    panel.innerHTML = `<h2 tabindex="-1">第 ${position + 1} / ${round.questions.length} 題</h2>
      <p class="step-lead">${description} · ${question.reading?.title ?? question.lesson.group.title}
        ${round.questions.length < size ? " · 本次依可用題數練習" : ""}</p>
      ${question.reading ? `<div class="reading-lines">${question.reading.lines.map(([line]) => `<p>${ko(line)}</p>`).join("")}</div>` : ""}
      ${question.audio ? `<div class="listen-actions">
        ${playButton(question.audio, null, "播放題目音訊")}
        <button class="button secondary" type="button" id="review-text-toggle" aria-expanded="false" aria-controls="review-text">${escape(question.alternateLabel ?? "用字形練習")}</button>
      </div>
      <p id="review-text" class="step-lead" hidden>${rich([question.visual, question.transcript].filter(Boolean).join(" "))}</p>` : ""}
      <p class="audio-status" role="status" id="audio-status"></p>
      ${question.writing ? `<form id="writing-form"><fieldset>
        <legend>加練韓文輸入</legend><label for="writing-answer">${rich(question.prompt)}</label>
        <textarea lang="ko" name="answer" id="writing-answer" required rows="2"></textarea></fieldset>
        <button type="submit" class="button primary">檢查韓文</button><p class="feedback" role="status"></p></form>`
        : questionForm(question,"review-answer")}
      <div id="review-next" class="form-actions" hidden>${origin(question,context)}
        <button class="button primary" type="button">${position + 1 === round.questions.length ? "查看結果" : "下一題"}</button></div>`;
    const textToggle = panel.querySelector("#review-text-toggle");
    const visual = panel.querySelector("#review-text");
    const showVisual = enabled => {
      visual.hidden = !enabled;
      textToggle.setAttribute("aria-expanded", String(enabled));
    };
    if (textToggle) {
      textToggle.addEventListener("click", () => showVisual(visual.hidden));
      panel.querySelector("button[data-audio]").addEventListener("click", event => context.play(event.currentTarget, () => {
        showVisual(true);
        return "音訊無法播放，已展開文字練習。";
      }));
    }

    const form = panel.querySelector("form");
    const next = panel.querySelector("#review-next");
    const submit = form.querySelector("button[type=submit]");
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (submit.getAttribute("aria-disabled") === "true") return;
      const data = new FormData(form);
      const passed = question.writing ? checkWriting(data.get("answer"),question.writing)
        : Number(data.get("expression")) === question.answer;
      if (!passed) missed.push(question);
      context.assess(question.id,passed,true);
      sizes.querySelectorAll("button").forEach(button => { button.disabled = true; });
      updateFeedback(form.querySelector(".feedback"),
        `${passed ? "答對了！" : `正解是 ${solution(question)}。`}${question.explanation}`, passed ? "success" : "retry");
      next.hidden = false;
      form.querySelector("fieldset").disabled = true;
      // 讓原本按下確認的焦點留在原位，下一次按 Tab 可從解析後前往下一題。
      submit.textContent = "已作答";
      submit.setAttribute("aria-disabled", "true");
      next.scrollIntoView({block:"nearest"});
    });
    next.querySelector("button").addEventListener("click", () => {
      context.stopAudio();
      position += 1;
      if (position === round.questions.length) showResult();
      else showQuestion();
      panel.querySelector("h2").focus();
    });
  }

  function showResult() {
    sizes.hidden = true;
    panel.innerHTML = `<h2 tabindex="-1">答對 ${round.questions.length - missed.length} / ${round.questions.length} 題</h2>
      ${missed.length ? `<h3>這次的錯題</h3>
        <ul class="notebook">${missed.map(q => `<li><strong>${rich(q.prompt)}</strong>
          <p>正解　${rich(solution(q))}</p><p>${rich(q.explanation)}</p>${origin(q,context)}</li>`).join("")}</ul>`
        : "<p>全部答對！下次到期時，再練一次加深印象。</p>"}
      <div class="form-actions"><button class="button primary" type="button">再練一輪</button>
        <a href="#learning/mistakes">查看錯題本</a><a href="#learning">學習成果</a></div>`;
    panel.querySelector("button").addEventListener("click", () => {
      start();
      panel.querySelector("h2").focus();
    });
  }
  start();
}

export function showStudyPage(main, fragment, context) {
  const [page, section, character] = fragment.split("/");
  if (page === "review") {
    const group = context.groups.find(g => g.id === character);
    const names = new Map([["history","曾錯題複習"],["mistakes","錯題訂正"],["due","到期複習"]]);
    if (group) names.set("stage",group.title + "・階段複習");
    const title = names.get(section) ?? "綜合複習";
    main.innerHTML = studyShell(title, names.has(section) ? "可選擇題量，題目不足時會依實際題數練習。" :
      "先練錯題與到期題，題目不足時會補入門試練。",
      `<div class="round-size" role="group" aria-label="每輪題數">${[3,5,10].map(size =>
        `<button type="button" class="button secondary" value="${size}" aria-pressed="${size === 3}">${size} 題</button>`).join("")}</div>
       <section class="lesson-panel" id="review-panel"></section>`, '<span aria-hidden="true">›</span><a href="#learning">我的學習</a>');
    bindReview(main,context,names.has(section) ? section : "",group);
    return;
  }

  const reading = shortReadings.find(entry => entry.id === section);
  if (page === "alphabet") main.innerHTML = alphabetPage(section, character, context);
  if (page === "patterns") main.innerHTML = patternsPage(context);
  if (page === "short-reading") main.innerHTML = readingsPage(reading, context);
  const shell = main.querySelector(".study-page");
  shell.addEventListener("click", event => {
    const button = event.target.closest("button[data-audio]");
    if (button) context.play(button);
  });
  if (page === "patterns") {
    const forms = [...shell.querySelectorAll(".pattern-entry")];
    const count = shell.querySelector("#pattern-count");
    shell.querySelector("#pattern-search").addEventListener("input", event => {
      const term = event.target.value.trim().normalize("NFC").toLocaleLowerCase();
      forms.forEach(form => { form.hidden = !form.textContent.normalize("NFC").toLocaleLowerCase().includes(term); });
      count.textContent = `共 ${forms.filter(form => !form.hidden).length} 個句型`;
      context.stopAudio();
      shell.querySelector("#audio-status").textContent = "";
    });
  }
  if (page === "short-reading" && reading) {
    for (const question of reading.questions) {
      const form = shell.querySelector(`#reading-${question.id}`);
      let previous;
      form.addEventListener("submit", event => {
        event.preventDefault();
        const value = Number(new FormData(form).get("expression"));
        const correct = value === question.answer;
        if (value !== previous) context.assess(question.id,correct);
        previous = value;
        updateFeedback(form.querySelector(".feedback"),
          correct ? `答對了！${question.explanation}` : `再試一次。${question.explanation}`, correct ? "success" : "retry");
      });
    }
  }
}
