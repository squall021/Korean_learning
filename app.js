import { readingLessons, readingSteps } from "./content/hangul.js";
import { letterLessons, letterSteps, ruleLessons, ruleSteps } from "./content/hangul-path.js";
import { vocabularyLessons, vocabularySteps } from "./content/vocabulary.js";
import { conversationLessons, conversationSteps } from "./content/conversation.js";
import { guideRoutes } from "./content/guide.js";
import { writingGroups, writingIntro, writingStrokes } from "./content/writing.js";
import { bindHandwritingPad, handwritingPad } from "./handwriting.js";
import { conversationTopics } from "./content/study-tools.js";
import { showStudyPage, studyTitle } from "./study-tools.js";
import { checkWriting, escape, icon, ko, playButton, questionForm, rich, updateFeedback } from "./ui.js";
import { initials, vowels, finals, letters, mixedVowels, doubleFinals, simpleFinalSounds,
  vowelLayout, composeSyllable, splitSyllable } from "./content/letters.js";

import { createStore, activity, answer } from "./records.js";
import { favoriteButton, makeCatalog, showLearning, tasks } from "./learning.js";

const writingRoute = "writing";
const writingTitle = "韓文字母書寫";
const writingLabel = `${writingTitle}（選練）`;
const strokeLegend = "數字表示筆序，空心圓點是起點，箭頭表示書寫方向。";
const groups = [
  { id: "reading", title: "拼讀起步", description: "先拼出一格字，再試著聽出收音。", steps: readingSteps, icon: "book", lessons: readingLessons },
  { id: "letters", title: "學完整字母", description: "逐組學完 19 個初聲和 21 個母音。", steps: letterSteps, icon: "book", lessons: letterLessons },
  { id: "endings", title: "收音與音變", description: "把 27 種收音拼寫帶進單字和連讀。", steps: ruleSteps, icon: "sound", lessons: ruleLessons },
  { id: "vocabulary", title: "基本單字", description: "練習人物、物品、餐點和場所，再用一句話說出來。", steps: vocabularySteps, icon: "book", lessons: vocabularyLessons },
  { id: "conversation", title: "生活會話", description: "在日常情境裡開口說", steps: conversationSteps, icon: "chat", lessons: conversationLessons },
];
const lessons = groups.flatMap(group => group.lessons.map(lesson => ({ ...lesson, group })));
const lessonsById = new Map(lessons.map(lesson => [lesson.id, lesson]));
const catalog = makeCatalog(lessons);
const store = createStore(message => {
  const warning = document.getElementById("save-warning");
  warning.hidden = false;
  warning.textContent = message;
}, catalog);
const profile = () => store.data.$study ?? {};
const favorite = id => favoriteButton(id, profile(), catalog.cards.get(id));
const lessonTopic = new Map(conversationTopics.flatMap(topic => topic.lessons.map(id => [id, topic.id])));
const topicOptions = [{ id: "", label: "全部" }, ...conversationTopics];
let selectedTopic = "";
let returnToList;
const main = document.querySelector("main");
const navLinks = document.querySelectorAll(".site-nav [data-nav]");
const headerProgress = document.querySelector("#header-progress");
function numbered(number) {
  return String(number).padStart(2, "0");
}

function lessonLink(lesson, step) {
  return `#lesson/${lesson.id}${step === undefined ? "" : `/${step + 1}`}`;
}

function record(lesson) {
  const entry = store.data[lesson.id];
  const count = lesson.group.steps.length;
  return {
    step: Number.isInteger(entry?.step) && entry.step >= 0 && entry.step < count ? entry.step : 0,
    done: Array.isArray(entry?.done) ? [...new Set(entry.done.filter(index =>
      Number.isInteger(index) && index >= 0 && index < count))] : [],
  };
}

function save(lesson, step, finished, questionId, passed) {
  store.update((data,study) => {
    const entry = data[lesson.id] ?? {};
    const done = record(lesson).done;
    if (finished !== undefined) {
      if (!done.includes(finished)) done.push(finished);
      activity(study).steps++;
    }
    const next = { ...entry, step, done, lastVisited: Date.now() };
    if (questionId) {
      const ids = Array.isArray(entry.attempted) ? entry.attempted : [];
      next.attempted = [...new Set([...ids,questionId])];
      answer(study,questionId,passed,false);
    }
    data[lesson.id] = next;
  });
}

function updateHeader() {
  headerProgress.textContent = `${completedCount()} / ${lessons.length}`;
}

function complete(lesson) {
  return record(lesson).done.length === lesson.group.steps.length;
}

function completedCount() {
  return lessons.filter(complete).length;
}

function lastStudiedLesson() {
  let recent;
  let lastVisited = 0;
  for (const [id, entry] of Object.entries(store.data)) {
    const lesson = lessonsById.get(id);
    if (!lesson) continue;
    const { step, done } = record(lesson);
    if (entry?.step !== step && done.length === 0) continue;
    const visited = Number.isFinite(entry.lastVisited) ? entry.lastVisited : 0;
    if (visited >= lastVisited) {
      recent = lesson;
      lastVisited = visited;
    }
  }
  return recent;
}

function courseName(lesson) {
  return `第 ${lessons.indexOf(lesson) + 1} 課 ${lesson.title}`;
}

function guideLink(id) {
  return `#guide/${id}`;
}

function guideLessonLink(id, step = 0) {
  const lesson = lessonsById.get(id);
  const label = courseName(lesson) + (step ? ` · ${lesson.group.steps[step]}` : "");
  return `<a href="${lessonLink(lesson, step)}">${rich(label)}</a>`;
}

function startPoints() {
  const routeIcons = {
    start: ko("가"),
    build: icon("blocks"),
    sound: icon("waveform"),
    speak: icon("bubbles"),
  };
  return `<section class="start-points" id="start">
    <div class="curriculum-heading">
      <div><h2 tabindex="-1">選你的學習起點</h2><p>選一句最像你的描述，也可以直接挑課。</p></div>
    </div>
    <ul class="start-grid" role="list">${guideRoutes.map(route => `<li>
      <a class="start-card" data-route="${route.id}" href="${guideLink(route.id)}"
        aria-labelledby="start-${route.id}-label start-${route.id}-title"
        aria-describedby="start-${route.id}-example start-${route.id}-entry">
        <article>
          <div class="start-card-label">
            <span class="start-card-icon" aria-hidden="true">${routeIcons[route.id]}</span>
            <span id="start-${route.id}-label">${escape(route.short)}</span>
          </div>
          <h3 id="start-${route.id}-title">${escape(route.title)}</h3>
          <p id="start-${route.id}-example">${rich(route.example)}</p>
          <div class="start-card-entry" id="start-${route.id}-entry">
            <strong>${rich(courseName(lessonsById.get(route.start)))} ${icon("arrow")}</strong>
            ${route.cardNote ? `<p>${rich(route.cardNote)}</p>` : ""}
          </div>
        </article>
      </a>
    </li>`).join("")}</ul>
    <a class="guide-catalog" href="#courses">查看全部課程 ${icon("arrow")}</a>
  </section>`;
}

function guidePage(route) {
  const start = lessonsById.get(route.start);
  return `<div class="guide-shell">
    <nav class="breadcrumbs" aria-label="目前位置">
      <a href="#home">首頁</a>${icon("chevron")}<span aria-current="page">使用指南</span>
    </nav>
    <header class="lesson-intro">
      <h1 tabindex="-1">使用指南</h1>
      <p>選最像你的路線。你可以隨時切換，也可以自由選課。</p>
    </header>
    <nav class="guide-nav" aria-label="切換學習路線">
      <ul>${guideRoutes.map(option => `<li>
        <a class="button secondary" href="${guideLink(option.id)}"${option === route ? ' aria-current="page"' : ""}>${escape(option.short)}</a>
      </li>`).join("")}</ul>
    </nav>
    <div class="guide-grid">
      <div class="guide-column">
        <section class="guide-panel guide-start">
          <p class="guide-route-name">${escape(route.title)}</p>
          <h2>從這課開始</h2>
          <p>${rich(route.intro)}</p>
          <a class="button primary" href="${lessonLink(start, 0)}">開始${rich(courseName(start))} ${icon("arrow")}</a>
          ${route.direct ? `<h3>${escape(route.directTitle)}</h3>
            <ul class="guide-links" role="list">${route.direct.map(id => `<li>${guideLessonLink(id)}</li>`).join("")}</ul>` : ""}
        </section>
        <section class="guide-panel">
          <h2>接下來怎麼學</h2>
          <ol class="guide-list">${route.next.map(([description, ids]) => `<li>
            <p>${rich(description)}</p>
            <ul class="guide-links" role="list">${ids.map(id => `<li>${id === writingRoute
              ? `<a href="#${writingRoute}">${writingLabel}</a>` : guideLessonLink(id)}</li>`).join("")}</ul>
          </li>`).join("")}</ol>
        </section>
      </div>
      <div class="guide-column">
        <section class="guide-panel">
          <h2>卡住時回哪一課</h2>
          <ul class="guide-list">${route.review.map(([hint, id, step]) => `<li>
            <p>${rich(hint)}</p>${guideLessonLink(id, step)}
          </li>`).join("")}</ul>
        </section>
        <section class="guide-panel">
          <h2>今天先練 10 分鐘</h2>
          <ol class="guide-minutes" role="list">${route.minutes.map((instruction, index) => `<li>
            <strong>${[3, 4, 3][index]} 分鐘</strong><span>${rich(instruction)}</span>
          </li>`).join("")}</ol>
        </section>
      </div>
    </div>
    <a class="guide-catalog" href="#courses">查看全部課程 ${icon("arrow")}</a>
  </div>`;
}

function nextCourse(lesson) {
  if (lesson && !complete(lesson)) return lesson;
  const index = lessons.indexOf(lesson);
  return lessons.slice(index + 1).find(l => !complete(l)) ?? lessons.find(l => !complete(l));
}

function courseGroup(group, open) {
  const courses = lessons.filter(lesson => lesson.group === group);
  const conversation = group.id === "conversation";
  return `<section class="course-group ${group.id}" id="${group.id}">
    <h3 class="stage-heading"><button class="group-heading" type="button" aria-expanded="${open}" aria-controls="list-${group.id}">
      <span class="group-icon">${icon(group.icon)}</span>
      <span class="group-title">${group.title}<small>${group.description}</small></span>
      <span class="group-count">${courses.filter(complete).length} / ${courses.length} 堂
        <progress aria-label="${group.title}進度" value="${courses.filter(complete).length}" max="${courses.length}"></progress>
      </span>${icon("chevron")}
    </button></h3>
    <div class="stage-list" id="list-${group.id}"${open ? "" : " hidden"}>
    ${conversation ? `<div class="topic-filter" role="group" aria-label="依會話情境篩選">
      ${topicOptions.map(topic => `<button class="button secondary" type="button" data-topic="${topic.id}"
        aria-pressed="${topic.id === selectedTopic}" aria-controls="conversation-courses">${topic.label}</button>`).join("")}
    </div><p class="topic-count" role="status">顯示 ${courses.filter(course =>
      !selectedTopic || lessonTopic.get(course.id) === selectedTopic).length} 堂會話</p>` : ""}
    <ol class="course-list"${conversation ? ' id="conversation-courses"' : ""} start="${lessons.findIndex(lesson => lesson.id === group.lessons[0]?.id) + 1}">
      ${courses.map(course => {
        const index = lessons.indexOf(course);
        const started = record(course).done.length > 0;
        const topic = lessonTopic.get(course.id);
        return `<li${conversation ? ` value="${index + 1}" data-course-topic="${topic}"${selectedTopic && topic !== selectedTopic ? " hidden" : ""}` : ""}><a class="course-row" href="${lessonLink(course)}">
          <span class="course-number">${numbered(index + 1)}</span>
          <span class="course-label"><strong>${rich(course.title)}</strong><small>${rich(course.summary)}</small></span>
          ${ko(course.preview, "course-preview")}
          <span class="course-action">${complete(course) ? '<span class="sr-only">已完成</span>' + icon("check") : (started ? '<span class="sr-only">學習中</span>' : "") + icon("chevron")}</span>
        </a></li>`;
      }).join("")}
    </ol>
    ${group.id === "reading" ? `<div class="course-tools">
      <a href="#alphabet">查完整字母表 ${icon("arrow")}</a>
      <a href="#${writingRoute}">${writingLabel} ${icon("arrow")}</a>
    </div>` : ""}
    <div class="study-links"><a href="#review/stage/${group.id}">${group.title}・階段複習</a></div>
    </div>
  </section>`;
}

function setStage(button, open) {
  button.setAttribute("aria-expanded",String(open));
  document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
}

function bindCourseFilter() {
  const stages = [...main.querySelectorAll(".group-heading")];
  const toggle = main.querySelector("#toggle-all");
  function label() {
    toggle.textContent = stages.every(el => el.getAttribute("aria-expanded") === "true") ? "全部收合" : "全部展開";
  }
  label();
  toggle.onclick = () => {
    const open = stages.some(el => el.getAttribute("aria-expanded") !== "true");
    stages.forEach(el => setStage(el,open));
    label();
  };
  stages.forEach(el => el.onclick = () => {
    setStage(el,el.getAttribute("aria-expanded") !== "true");
    label();
  });
  main.querySelector(".course-grid").addEventListener("click", event => {
    const row = event.target.closest(".course-row");
    if (!row || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    returnToList = {
      topic:selectedTopic, link:row.hash, top:row.getBoundingClientRect().top,
      open:stages.filter(el => el.getAttribute("aria-expanded") === "true").map(el => el.closest("section").id),
    };
    history.replaceState({ catalog:returnToList }, "");
  });
  const section = main.querySelector("#conversation");
  section.querySelector(".topic-filter").addEventListener("click", event => {
    const button = event.target.closest("button[data-topic]");
    if (!button || button.dataset.topic === selectedTopic) return;
    selectedTopic = button.dataset.topic;
    section.querySelectorAll("[data-topic]").forEach(option =>
      option.setAttribute("aria-pressed", String(option === button)));
    const rows = [...section.querySelectorAll("[data-course-topic]")];
    rows.forEach(row => { row.hidden = Boolean(selectedTopic && row.dataset.courseTopic !== selectedTopic); });
    section.querySelector(".topic-count").textContent = `顯示 ${rows.filter(row => !row.hidden).length} 堂會話`;
  });
}

function home(fragment, saved) {
  const recent = lastStudiedLesson();
  const next = nextCourse(recent);
  const done = recent && complete(recent);
  const number = lessons.indexOf(next) + 1;
  const start = next ? lessonLink(next,record(next).step) : "#review";
  const label = !next ? "綜合複習" : !recent || done ? `開始第 ${number} 課` : "繼續學習";
  const active = groups.some(g => g.id === fragment) ? fragment : next?.group.id ?? "reading";
  const returning = recent || Object.keys(profile().stats ?? {}).length;
  return `<section class="hero${returning ? " returning" : ""}">
    <div class="hero-copy">
      ${recent ? `<p class="eyebrow"><span></span>已完成 ${completedCount()} / ${lessons.length} 堂</p>
        <h1 tabindex="-1">${!next ? "全部課程已完成" : done ? "接著學下一課" : "今天繼續學韓語"}</h1>
        <p class="hero-description">${next ? rich(courseName(next)) : "回顧學過的句型與單字，練習容易答錯的題目。"}</p>
        ${next ? `<p class="resume-step">步驟 ${record(next).step + 1} / ${next.group.steps.length} · ${next.group.steps[record(next).step]}</p>` : ""}`
        : `<h1 tabindex="-1">從讀懂韓文，<br><em>到開口說韓語</em></h1>
        <p class="hero-description">從拼讀和收音開始，練到點餐、問路與日常對話。</p>`}
      <div class="hero-actions">
        <a class="button primary" href="${start}">${label} ${icon("arrow")}</a>
        ${done ? `<a class="button secondary" href="${lessonLink(recent,0)}">複習第 ${lessons.indexOf(recent)+1} 課</a>`
          : '<a class="button secondary" href="#review">複習 3 題</a>'}
      </div>
      <div class="hero-quick-links">
        <a href="#${recent ? "courses" : "start"}">${recent ? "課程地圖" : "選我的起點"}</a>
        <a href="#conversation">按情境找會話</a><a href="#guide">使用指南</a>
      </div>
    </div>
    ${returning ? tasks(profile()) : `<figure class="hero-figure">
      <div class="glyph-equation">
        <div class="hero-tile initial">${ko("ㄱ")}<span class="tile-label">子音</span></div>
        <span class="equation-symbol" aria-hidden="true">+</span>
        <div class="hero-tile vowel">${ko("ㅏ")}<span class="tile-label">母音</span></div>
        <span class="equation-symbol" aria-hidden="true">=</span>
        <div class="hero-tile result">${ko("가")}<span class="tile-label">音節</span></div>
      </div>
      <figcaption><span></span> 子音和母音，拼成同一格字 <span></span></figcaption>
    </figure>`}
  </section>
  <nav class="study-shortcuts" aria-label="教材查閱">
    <a href="#alphabet" class="shortcut-letters">${icon("book")}字母表 ${icon("chevron")}</a>
    <a href="#patterns" class="shortcut-patterns">${icon("chat")}句型索引 ${icon("chevron")}</a>
    <a href="#short-reading" class="shortcut-reading">${icon("book")}韓語短閱讀 ${icon("chevron")}</a>
  </nav>
  ${startPoints()}
  <section class="curriculum" id="courses">
    <div class="curriculum-heading">
      <div><h2 tabindex="-1">課程地圖</h2><p>依序學拼讀、收音與音變，再把單字用進會話。</p></div>
      <div class="home-progress"><label for="course-progress">已完成 <strong>${completedCount()} / ${lessons.length}</strong> 堂</label>
        <progress id="course-progress" value="${completedCount()}" max="${lessons.length}"></progress>
      </div>
    </div>
    <button type="button" class="button secondary" id="toggle-all">全部展開</button>
    <div class="course-grid">${groups.map(group => courseGroup(group, saved ? saved.open.includes(group.id) : group.id === active)).join("")}</div>
  </section>`;
}

const partLabels = ["子音", "母音", "收音"];
const partStyles = ["initial", "vowel", "final"];

function partBlock(parts, shown = parts) {
  const vowel = shown[1] || parts[1];
  const orientation = vowelLayout(vowel);
  const hasFinal = Boolean(parts[2]);
  if (orientation === "mixed") {
    const [bottom, right] = shown[1] ? mixedVowels[vowel] : ["□", "□"];
    return `<div class="part-grid mixed${hasFinal ? " with-final" : ""}">
      <div class="part initial">${ko(shown[0] || "□", "part-glyph")}<span class="part-position">左上 · 子音</span></div>
      <span class="sr-only">母音 ${ko(shown[1] || "□")}，在下方與右側。</span>
      <div class="part vowel vowel-bottom" aria-hidden="true">${ko(bottom, "part-glyph")}<span class="part-position">下 · 母音</span></div>
      <div class="part vowel vowel-right" aria-hidden="true">${ko(right, "part-glyph")}<span class="part-position">右 · 母音</span></div>
      ${hasFinal ? `<div class="part final">${ko(shown[2] || "□", "part-glyph")}<span class="part-position">底部 · 收音</span></div>` : ""}
    </div>`;
  }
  const positions = orientation === "stacked" ? ["上", "下", "底部"] : ["左", "右", "底部"];
  return `<div class="part-grid ${orientation}${parts[2] ? " with-final" : ""}">
    ${parts.map((_, index) => `<div class="part ${partStyles[index]}">
      ${ko(shown[index] || "□", "part-glyph")}<span class="part-position">${positions[index]} · ${partLabels[index]}</span>
    </div>`).join("")}
  </div>`;
}

function shapeStep(lesson) {
  return `<h2 id="step-title" tabindex="-1">${escape(lesson.core)}</h2>
    <p class="step-lead">${rich(lesson.shapeNote)}</p>
    <div class="example-grid">${lesson.examples.map(example => `<div class="example">
      <div class="example-diagram">${partBlock(example.parts)}<span class="equation-symbol" aria-hidden="true">→</span>${ko(example.text, "example-result")}</div>
      <p>${rich(example.note)}</p>${playButton(example.audio, example.text, "聽音節")}
    </div>`).join("")}</div>
    ${lesson.letters.length ? `<h3>本課字母</h3><div class="letter-grid">${lesson.letters.map(character => {
      const letter = letters[character];
      const role = letter.role === "vowel" ? "母音" : "子音";
      return `<div class="letter-card ${letter.role}">
        ${ko(character, "letter-glyph")}<div><span>${role}名稱</span> ${ko(letter.name)}<p>${rich(lesson.letterHints?.[character] ?? letter.hint)}</p></div>
      </div>`;
    }).join("")}</div>` : ""}
    ${lesson.id === "hangul-basics" ? '<a class="review-link" href="#alphabet">查完整字母表</a>' : ""}`;
}

function soundStep(lesson) {
  return `<h2 id="step-title" tabindex="-1">聽示範，再跟讀</h2>
    <p class="step-lead">${rich(lesson.soundNote ?? "點選播放，先聽一遍，再跟著念。")}</p>
    <div class="sound-list">${lesson.demos.map(demo => `<div class="sound-row">
      ${ko(demo.text, "sample-glyph")}<p>${demo.pronunciation ? `示範讀法 ${ko(demo.pronunciation)}<br>` : ""}${rich(demo.note)}</p>${lesson.group.id === "vocabulary"
        ? `<div class="item-actions">${playButton(demo.audio,demo.text)}${favorite(demo.audio)}</div>` : playButton(demo.audio, demo.text)}
    </div>`).join("")}</div>
    ${lesson.letters?.length ? `<details class="disclosure"><summary>另外聽字母名稱</summary>
      <div class="name-list">${lesson.letters.map(character => {
        const letter = letters[character];
        return `<div>${ko(character)} <span aria-hidden="true">→</span> ${ko(letter.name)} ${playButton(letter.audio, letter.name)}</div>`;
      }).join("")}</div></details>` : ""}`;
}

function strokeDiagram(strokes, step) {
  const active = step === undefined ? strokes : [strokes[step]];
  return `<svg class="stroke-diagram" viewBox="0 0 144 108" aria-hidden="true">
    ${step === undefined ? "" : strokes.map(({ path }) =>
      `<path class="stroke-line stroke-guide-line" d="${escape(path)}"/>`).join("")}
    ${active.map(({ path }) => `<path class="stroke-line" d="${escape(path)}"/>`).join("")}
    ${active.map(({ arrows, start: [x, y] }, index) => {
      const badgeX = Math.max(x - 21, 13);
      return `<g>
        <path class="stroke-arrows" d="${escape(arrows)}"/>
        <circle class="stroke-start" cx="${x}" cy="${y}" r="3.6"/>
        <circle class="stroke-badge" cx="${badgeX}" cy="${y}" r="10"/>
        <text class="stroke-number" x="${badgeX}" y="${y}" text-anchor="middle" dominant-baseline="central">${(step ?? index) + 1}</text>
      </g>`;
    }).join("")}
  </svg>`;
}

function strokeGrid(examples) {
  return `<div class="stroke-grid">${examples.map(({ character, strokes }) => `<div class="stroke-card">
    <h3>${ko(character)} · ${strokes.length} 筆</h3>
    ${strokeDiagram(strokes)}
    <ol>${strokes.map(({ instruction }) => `<li>${rich(instruction)}</li>`).join("")}</ol>
  </div>`).join("")}</div>`;
}

function strokeOrderDisclosure({ letters: examples, practice }) {
  return `<details class="disclosure stroke-order">
    <summary>看筆順（選讀）</summary>
    <p>${strokeLegend}</p>
    ${strokeGrid(examples)}
    <p class="stroke-practice">${rich(practice)}</p>
    ${handwritingPad("lesson-handwriting")}
    <a class="guide-catalog" href="#${writingRoute}">練更多字母書寫 ${icon("arrow")}</a>
  </details>`;
}

function writingSyllable(syllable, shapeNote) {
  const { parts } = splitSyllable(syllable);
  const [initial, vowel] = parts;
  const layout = vowelLayout(vowel);
  const note = layout === "mixed"
    ? `把 ${initial} 寫在左上，${vowel} 的 ${mixedVowels[vowel][0]} 在下方、${mixedVowels[vowel][1]} 在右側。`
    : layout === "stacked" ? `把 ${initial} 寫在上面、${vowel} 寫在下面。`
      : `把 ${initial} 寫在左邊、${vowel} 寫在右邊。`;
  return `<div class="writing-syllable">
    <div class="example-diagram">${partBlock(parts)}<span class="equation-symbol" aria-hidden="true">→</span>${ko(syllable, "example-result")}</div>
    <p>${rich(shapeNote ?? `${note}合在同一格，寫成 ${syllable}。`)}</p>
  </div>`;
}

function writingChoices({ characters }, selected) {
  return characters.map(character => `<button class="choice ${letters[character].role}" type="button"
    data-letter="${character}" aria-pressed="${character === selected}" aria-controls="writing-letter"
    >${ko(character)}</button>`).join("");
}

function writingLetter(character) {
  const strokes = writingStrokes[character];
  return `<h3 class="writing-glyph-heading" id="writing-letter-heading">${ko(character, "writing-glyph")}
    <span>${letters[character].role === "initial" ? ko(letters[character].name) : "母音"} · ${strokes.length} 筆</span>
  </h3>
  <ol class="writing-strokes" role="list">${strokes.map(({ instruction }, index) => `<li class="stroke-card">
    ${strokeDiagram(strokes, index)}
    <p><span class="sr-only">第 ${index + 1} 筆。</span>${rich(instruction)}</p>
  </li>`).join("")}</ol>`;
}

function writingPractice({ example }) {
  return `<h3>組成 ${ko(example)}</h3>
    ${writingSyllable(example)}
    <button type="button" class="button secondary writing-example-button" data-example="${example}">
      練習整格 ${ko(example)}
    </button>`;
}

function writingPage(requestedLetter) {
  const group = writingGroups.find(option => option.characters.includes(requestedLetter)) ?? writingGroups[0];
  const character = group.characters.includes(requestedLetter) ? requestedLetter : group.characters[0];
  const basics = lessonsById.get("hangul-basics");
  const layout = lessonsById.get("hangul-layout");
  return `<div class="lesson-shell writing-page">
    <nav class="breadcrumbs" aria-label="目前位置">
      <a href="#home">首頁</a>${icon("chevron")}<a href="#courses">課程地圖</a>${icon("chevron")}
      <span aria-current="page">${writingTitle}</span>
    </nav>
    <header class="lesson-intro">
      <p class="step-kicker">選練 · 網頁手寫</p>
      <h1 tabindex="-1">${writingTitle}</h1>
      <p>先跟寫第 1 課拼過的 ${ko("가")}，再按類別練習 19 個初聲子音和 21 個母音。</p>
      <div class="form-actions">
        <a class="button secondary" href="${lessonLink(basics, 2)}">回第 1 課拆解與組字</a>
        <a class="button secondary" href="${lessonLink(layout, 0)}">繼續第 2 課左右與上下組字 ${icon("arrow")}</a>
      </div>
    </header>
    <section class="lesson-panel">
      <h2>跟寫 ${ko("가")}</h2>
      <p class="stroke-practice">${rich(writingIntro.practice)}</p>
      ${handwritingPad("first-handwriting")}
      ${writingSyllable("가", "看整格的 가，左邊 ㄱ 的尾端略往左下收。")}
      <details class="disclosure">
        <summary>分開看 ${ko("ㄱ")}、${ko("ㅏ")} 的筆順</summary>
        <p>${strokeLegend}</p>
        ${strokeGrid(writingIntro.letters)}
      </details>
    </section>
    <section class="lesson-panel">
      <h2 id="writing-practice-heading" tabindex="-1">按類別選字練習</h2>
      <div class="select-grid writing-category">
        <div><label for="writing-category">字母類別</label><select id="writing-category">
          ${writingGroups.map((option, index) => `<option value="${index}"${option === group ? " selected" : ""}>${escape(option.title)}</option>`).join("")}
        </select></div>
      </div>
      <fieldset>
        <legend>選一個字母</legend>
        <div class="choice-row" id="writing-letters">${writingChoices(group, character)}</div>
      </fieldset>
      <div class="stroke-practice writing-practice" id="writing-practice">${writingPractice(group)}</div>
      ${handwritingPad("letter-handwriting")}
      <p class="writing-hint" id="writing-stroke-help">每格依序顯示一筆。深色線是這一筆，淺色線是完整字形。</p>
      <section id="writing-letter" aria-labelledby="writing-letter-heading" aria-describedby="writing-stroke-help">
        ${writingLetter(character)}
      </section>
      <p class="sr-only" id="writing-selection" role="status"></p>
    </section>
  </div>`;
}

function bindWriting() {
  const category = main.querySelector("#writing-category");
  const choices = main.querySelector("#writing-letters");
  const panel = main.querySelector("#writing-letter");
  const practice = main.querySelector("#writing-practice");
  const selection = main.querySelector("#writing-selection");
  bindHandwritingPad(main.querySelector("#first-handwriting"), "가");
  const selected = choices.querySelector('[aria-pressed="true"]').dataset.letter;
  const handwriting = bindHandwritingPad(main.querySelector("#letter-handwriting"), selected);

  const showLetter = character => {
    handwriting.setTarget(character);
    panel.innerHTML = writingLetter(character);
    selection.innerHTML = `已顯示 ${ko(character)} 的筆順，共 ${writingStrokes[character].length} 筆。`;
  };
  category.addEventListener("change", () => {
    const group = writingGroups[category.value];
    const character = group.characters[0];
    choices.innerHTML = writingChoices(group, character);
    practice.innerHTML = writingPractice(group);
    showLetter(character);
  });
  choices.addEventListener("click", event => {
    const button = event.target.closest("button[data-letter]");
    if (!button) return;
    choices.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    showLetter(button.dataset.letter);
  });
  practice.addEventListener("click", event => {
    const button = event.target.closest("button[data-example]");
    if (button) handwriting.setTarget(button.dataset.example);
  });
}

function buildStep({ build, examples, strokeOrder }) {
  const example = examples.find(item => item.text === build.target);
  return `<h2 id="step-title" tabindex="-1">拆解與組字</h2>
    <p class="step-lead">用下方的字母，拼出 ${ko(build.target)}。再按一次已選的字母可以撤回。</p>
    <div class="build-target">
      <div id="build-diagram">${partBlock(build.parts, [])}</div>
      <span class="equation-symbol" aria-hidden="true">→</span><span class="example-result" id="build-result" lang="ko">—</span>
      ${playButton(example.audio, build.target, "聽目標音節")}
    </div>
    <p class="sr-only" id="build-selection" role="status"></p>
    <form id="build-form" data-question="${build.id}">
      <div class="choice-groups">${build.choices.map((options, index) => `<fieldset>
        <legend>${partLabels[index]}</legend>
        <div class="choice-row">${options.map(part => `<button type="button" class="choice ${partStyles[index]}" data-part="${index}" data-value="${part}" aria-pressed="false">${ko(part)}</button>`).join("")}</div>
      </fieldset>`).join("")}</div>
      <div class="form-actions">
        <button type="submit" class="button primary">檢查組字</button>
        <button type="button" class="button secondary" id="clear-build">清除選取</button>
      </div>
      <p class="feedback" role="status"></p>
    </form>
    ${strokeOrder ? strokeOrderDisclosure(strokeOrder) : ""}`;
}

function listenStep({ listen }) {
  return `<h2 id="step-title" tabindex="-1">聽音選字</h2>${listeningQuestion(listen)}`;
}

function listeningQuestion(listen) {
  const transcript = listen.transcript ?? listen.answer;
  return `<p class="step-lead" id="listen-prompt">${rich(listen.prompt ?? "先播放音訊，再選出你聽到的音節。")}</p>
    <div class="listen-actions">
      ${playButton(listen.audio, null, "播放題目音訊")}
      <button type="button" class="button secondary" id="visual-mode" aria-pressed="false">${escape(listen.alternateLabel ?? "用字形練習")}</button>
    </div>
    <details class="disclosure" id="listen-transcript" hidden><summary>查看音訊原文</summary><p>${ko(transcript)}</p></details>
    <form id="listen-form" data-question="${listen.id}">
      <fieldset><legend>${escape(listen.legend ?? "選一個音節")}</legend>
        <div class="choice-row radios">${listen.choices.map(choice => `<label class="choice">
          <input type="radio" name="answer" value="${escape(choice)}" required><span>${rich(choice)}</span>
        </label>`).join("")}</div>
      </fieldset>
      <div class="form-actions"><button type="submit" class="button primary">確認答案</button></div>
      <p class="feedback" role="status"></p>
    </form>`;
}

function readStep({ read, group }) {
  const vocabulary = group.id === "vocabulary";
  const rules = group.id === "endings";
  return `<h2 id="step-title" tabindex="-1">${vocabulary ? "放進一句話" : rules ? "試讀與核對" : "試讀新音節"}</h2>
    <p class="step-lead">${rich(read.prompt)}</p>
    <div class="read-sample">${ko(read.text, "new-glyph")}</div>
    <details class="disclosure" id="read-answer" data-question="${read.id}">
      <summary>${rules || vocabulary ? "我試讀了，核對示範" : "我試讀了，查看拆解"}</summary>
      <p>${rich(read.explanation)}</p>${playButton(read.audio, read.text, rules || vocabulary ? "聽示範" : "聽音節")}
    </details>`;
}

const readingViews = [shapeStep, soundStep, buildStep, listenStep, readStep];

function conversationAudio(lesson) {
  return `<h2 id="step-title" tabindex="-1">聽短對話</h2>
    <div class="scene">
      <h3>${escape(lesson.scene)}</h3><p>${rich(lesson.setup)}</p>
      ${playButton(`${lesson.id}-full`, null, "播放整段對話")}
    </div>
    <details class="disclosure" id="dialogue-transcript">
      <summary>查看對話原文</summary>
      <ol class="transcript-list">${lesson.dialogue.map(line => `<li><span>${escape(line.speaker)}</span> ${ko(line.text)}</li>`).join("")}</ol>
    </details>`;
}

function conversationText(lesson) {
  return `<h2 id="step-title" tabindex="-1">對照原文與翻譯</h2>
    <p class="step-lead">${rich(lesson.bridge)}</p>
    <ol class="dialogue-list">${lesson.dialogue.map(line => `<li class="dialogue-line">
      <div class="dialogue-content">
        <p class="speaker">${escape(line.speaker)}</p>
        <p lang="ko" class="dialogue-ko">${escape(line.text)}</p>
      </div>
      ${playButton(line.audio, line.text, "播放這句")}
      <details class="disclosure"><summary>繁中翻譯</summary><p>${rich(line.translation)}</p></details>
    </li>`).join("")}</ol>`;
}

function conversationPattern({ pattern, id }) {
  return `<h2 id="step-title" tabindex="-1">${rich(pattern.title)}</h2>
    <p class="step-lead">${rich(pattern.note)}</p>
    <div class="save-pattern">收藏本課句型 ${favorite(id)}</div>
    <div class="pattern-examples">${pattern.examples.map(example => `<div class="pattern-example">
      <div><p class="dialogue-ko" lang="ko">${escape(example.text)}</p><p class="translation">${rich(example.translation)}</p></div>
      <div class="item-actions">${playButton(example.audio, example.text)}${favorite(example.audio)}</div>
    </div>`).join("")}</div>
    ${pattern.listen ? `<h3>${rich(pattern.listen.heading)}</h3>${listeningQuestion(pattern.listen)}` : questionForm(pattern.quiz)}`;
}

function menuCard(menu) {
  return `<div class="menu-card">
    <h3>情境菜單</h3>
    <ul>${menu.map(dish => `<li>
      <div>${ko(dish.item, "menu-item")}<p>${escape(dish.translation)}</p></div>
      <div class="menu-price"><strong>${escape(dish.price)}</strong> ${ko(dish.reading)}</div>
      ${playButton(dish.audio, dish.reading, "聽價格")}
    </li>`).join("")}</ul>
  </div>`;
}

function sample(option) {
  return `<div><p lang="ko" class="dialogue-ko">${escape(option.text)}</p>
    <p class="translation">${rich(option.translation)}</p></div>
    ${playButton(option.audio, option.text, "聽示範")}`;
}

function practiceChoices(practice) {
  if (practice.slots) {
    return `<fieldset id="practice-choices"><legend>組合你的邀約</legend>
      <div class="select-grid">${practice.slots.map((slot, index) => `<div>
        <label for="practice-slot-${index}">${escape(slot.label)}</label>
        <select lang="ko" id="practice-slot-${index}" data-practice-slot>
          ${slot.options.map(([value]) => `<option value="${escape(value)}">${escape(value)}</option>`).join("")}
        </select></div>`).join("")}</div>
    </fieldset>`;
  }
  return `<fieldset id="practice-choices"><legend>選一個詞</legend><div class="choice-row radios">${practice.options.map((option, index) => `<label class="choice">
    <input type="radio" data-sample="${index}" name="replacement" ${index === 0 ? "checked" : ""}>${ko(option.label)}
  </label>`).join("")}</div></fieldset>`;
}

function conversationPractice({ practice, menu }) {
  return `<h2 id="step-title" tabindex="-1">換詞開口</h2>
    <p class="step-lead">${rich(practice.prompt)}</p>
    ${menu ? menuCard(menu) : ""}
    ${practiceChoices(practice)}
    <div class="practice-example">
      <div class="pattern-example" id="practice-example">${sample(practice.options[0])}</div>
      <p class="sr-only" role="status" id="practice-sample-status"></p>
    </div>
    <p class="feedback" role="status" id="speaking-result"></p>
    <button class="button secondary" type="button" id="speaking-done">我已開口練習</button>
    <details class="disclosure typing">
      <summary>加練韓文輸入</summary>
      <form id="writing-form" data-question="${practice.id}">
        <label for="writing-answer">${rich(practice.writing.label)}</label>
        <p id="writing-hint">請照示範留空格，句末標點可省略。</p>
        <textarea lang="ko" id="writing-answer" name="answer" rows="2" required aria-describedby="writing-hint" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
        <div class="form-actions"><button type="submit" class="button primary">檢查韓文</button></div>
        <p class="feedback" role="status"></p>
      </form>
    </details>`;
}

const conversationViews = [conversationAudio, conversationText, conversationPattern, conversationPractice];
const lessonViews = {
  reading: readingViews,
  letters: [shapeStep, soundStep, buildStep, studyQuiz, readStep],
  endings: [studyOverview, soundStep, studyQuiz, readStep],
  vocabulary: [studyOverview, soundStep, studyQuiz, readStep],
  conversation: conversationViews,
};

function studyOverview(lesson) {
  const vocabulary = lesson.group.id === "vocabulary";
  return `<h2 id="step-title" tabindex="-1">${vocabulary ? "認識本課單字" : "看拼寫和讀音"}</h2>
    <p class="step-lead">${rich(lesson.note)}</p>
    <ul class="study-examples">${lesson.examples.map(example => `<li class="pattern-example">
      <div>
        <p class="dialogue-ko" lang="ko">${escape(example.text)}</p>
        ${example.pronunciation ? `<p class="pronunciation">示範讀法 ${ko(example.pronunciation)}</p>` : ""}
        <p class="translation">${rich(example.note)}</p>
      </div>
      <div class="item-actions">${playButton(example.audio, example.text)}${vocabulary ? favorite(example.audio) : ""}</div>
    </li>`).join("")}</ul>`;
}

function studyQuiz(lesson) {
  const title = lesson.group.id === "vocabulary" ? "意思配對"
    : lesson.group.id === "letters" ? "辨認新字" : "練習判斷";
  return `<h2 id="step-title" tabindex="-1">${title}</h2>${questionForm(lesson.quiz)}`;
}

function lessonPage(lesson, step) {
  const index = lessons.indexOf(lesson);
  const done = record(lesson).done;
  const lastStep = step === lesson.group.steps.length - 1;
  const renderStep = lessonViews[lesson.group.id][step];
  return `<div class="lesson-shell">
    <nav class="breadcrumbs" aria-label="目前位置">
      <a href="#home">首頁</a>${icon("chevron")}<a href="#${lesson.group.id}">${lesson.group.title}</a>
    </nav>
    <div class="lesson-intro">
      <p class="eyebrow"><span></span> 第 ${numbered(index + 1)} 課 · ${lesson.group.title}</p>
      <h1 tabindex="-1">${rich(lesson.title)}</h1><p>${rich(lesson.goal)}</p>
    </div>
    <div class="lesson-layout">
      <nav class="step-nav" aria-label="本課步驟">
        <h2>本課步驟</h2>
        <ol>${lesson.group.steps.map((label, position) => `<li><a href="${lessonLink(lesson, position)}"${position === step ? ' aria-current="step"' : ""}>
          <span class="step-number">${done.includes(position) ? icon("check") + '<span class="sr-only">已完成</span>' : position + 1}</span>${label}
        </a></li>`).join("")}</ol>
      </nav>
      <div class="lesson-main">
        <section class="lesson-panel">
          <p class="step-kicker">步驟 ${step + 1} / ${lesson.group.steps.length}</p>
          ${renderStep(lesson)}
          <p class="audio-status" role="status" id="audio-status"></p>
        </section>
        <p class="step-status" id="step-status" role="status"></p>
        <div class="lesson-actions">
          ${step > 0 ? `<a class="button secondary" href="${lessonLink(lesson, step - 1)}">${icon("back")} 上一步</a>` : ""}
          <button class="button primary" type="button" id="advance">${lastStep ? "完成本課" : "下一步"} ${icon(lastStep ? "check" : "arrow")}</button>
        </div>
      </div>
    </div>
  </div>`;
}

function finishedPage(lesson) {
  const next = nextCourse(lesson);
  return `<section class="finish-panel">
    <span class="finish-icon">${icon("check")}</span>
    <h1 tabindex="-1">完成本課</h1>
    <p>你已完成「${rich(lesson.title)}」。</p>
    <div class="form-actions">
      ${lesson.id === "hangul-basics" ? `<a class="button secondary" href="#${writingRoute}">${writingLabel}</a>` : ""}
      ${next ? `<a class="button primary" href="${lessonLink(next)}"><span>下一課 ${rich(next.title)}</span> ${icon("arrow")}</a>` : '<a class="button primary" href="#review">綜合複習</a>'}
      ${lessons.filter(item => item.group === lesson.group).every(complete) ? `<a class="button secondary" href="#review/stage/${lesson.group.id}">階段複習</a>` : ""}
      <a class="button secondary" href="#courses">回課程地圖</a>
    </div>
    <a class="review-link" href="${lessonLink(lesson, 0)}">複習本課</a>
  </section>`;
}

function syllableSelect(id, label, values) {
  return `<div><label for="${id}">${label}</label>
    <select id="${id}" lang="ko">${values.map(value => value
      ? `<option value="${value}">${value} · ${letters[value]?.name ?? doubleFinals[value]?.join(" ＋ ") ?? value}</option>`
      : '<option value="" lang="zh-Hant">無收音</option>').join("")}
    </select></div>`;
}

function syllableExplorer() {
  return `<div class="lesson-shell explorer-shell">
    <nav class="breadcrumbs" aria-label="目前位置"><a href="#home">首頁</a>${icon("chevron")}<a href="#reading">拼讀課程</a></nav>
    <div class="lesson-intro">
      <h1 tabindex="-1">音節查詢</h1>
      <p>選 19 種初聲、21 種母音和 28 種收音選項（含無收音），可組成 11,172 個現代韓文音節。</p>
    </div>
    <div class="explorer-layout">
      <section class="lesson-panel">
        <h2>選字母，看看怎麼排</h2>
        <fieldset class="syllable-fields">
          <legend>按位置選擇字母</legend>
          <div class="select-grid">
            ${syllableSelect("explorer-initial", "初聲", initials)}
            ${syllableSelect("explorer-vowel", "母音", vowels)}
            ${syllableSelect("explorer-final", "收音", finals)}
          </div>
        </fieldset>
        <div class="build-target explorer-result">
          <div id="explorer-diagram"></div><span class="equation-symbol" aria-hidden="true">→</span>
          <span id="explorer-syllable" class="example-result" lang="ko"></span>
        </div>
        <p class="sr-only" id="explorer-status" role="status"></p>
        <div id="explorer-sample" class="listen-actions"></div>
        <p class="audio-status" role="status" id="audio-status"></p>
        <p class="explorer-note">有教材音檔的音節可播放示範。這裡也包含只用來觀察字形的組合。</p>
      </section>
      <section class="lesson-panel">
        <h2>輸入音節，看字母位置</h2>
        <form id="explorer-form">
          <label for="explorer-input">輸入一個韓文音節</label>
          <p id="explorer-hint" class="explorer-note">例如 ${ko("한")}、${ko("글")} 或 ${ko("괜")}。</p>
          <textarea rows="1" required spellcheck="false" lang="ko" id="explorer-input" aria-describedby="explorer-hint explorer-feedback"></textarea>
          <div class="form-actions"><button type="submit" class="button primary">拆解音節</button></div>
          <p class="feedback" role="status" id="explorer-feedback"></p>
        </form>
      </section>
    </div>
    <details class="disclosure explorer-reference">
      <summary>查看單收音的七種讀法</summary>
      <p class="explorer-note">以下用單獨成詞的收尾形式分類。後面接助詞、語尾或另一個字時，讀法會受相鄰的音影響。</p>
      <table class="final-table">
        <caption class="sr-only">單收音拼寫和詞尾的代表音</caption>
        <thead><tr><th scope="col">詞尾代表音</th><th scope="col">收音拼寫</th></tr></thead>
        <tbody>${Object.entries(simpleFinalSounds).map(([sound, spelling]) =>
          `<tr><th scope="row">${ko(sound)}</th><td>${ko([...spelling].join("、"))}</td></tr>`).join("")}</tbody>
      </table>
      <a class="review-link" href="#endings">到收音與音變課練習</a>
    </details>
  </div>`;
}

function bindExplorer() {
  const selects = ["initial", "vowel", "final"].map(part => main.querySelector(`#explorer-${part}`));
  const diagram = main.querySelector("#explorer-diagram");
  const result = main.querySelector("#explorer-syllable");
  const status = main.querySelector("#explorer-status");
  const feedback = main.querySelector("#explorer-feedback");
  const sampleSlot = main.querySelector("#explorer-sample");
  const form = main.querySelector("#explorer-form");
  const input = main.querySelector("#explorer-input");
  const recordings = [
    ...lessons.flatMap(lesson => [...(lesson.examples ?? []), ...(lesson.demos ?? []), ...(lesson.read ? [lesson.read] : [])]),
    ...vowels.map(vowel => ({ text: letters[vowel].name, audio: letters[vowel].audio })),
  ];

  function update(announce) {
    stopAudio();
    main.querySelector("#audio-status").textContent = "";
    const parts = selects.map(select => select.value);
    const syllable = composeSyllable(parts);
    result.textContent = syllable;
    diagram.innerHTML = partBlock(parts[2] ? parts : parts.slice(0, 2));
    const recording = recordings.find(example => example.text === syllable);
    sampleSlot.innerHTML = recording ? playButton(recording.audio, syllable, "聽音節") : "";
    if (announce) {
      status.innerHTML = `組成 ${ko(syllable)}。初聲 ${ko(parts[0])}，母音 ${ko(parts[1])}，${parts[2] ? `收音 ${ko(parts[2])}` : "無收音"}。`;
    }
  }

  selects.forEach(select => select.addEventListener("change", () => update(true)));
  input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    feedback.textContent = "";
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const parsed = splitSyllable(input.value);
    if (!parsed) {
      input.setAttribute("aria-invalid", "true");
      updateFeedback(feedback, "請輸入一個完整的現代韓文音節，例如 한。", "retry");
      input.focus();
      return;
    }
    input.removeAttribute("aria-invalid");
    feedback.textContent = "";
    selects.forEach((select, index) => { select.value = parsed.parts[index] ?? ""; });
    update(true);
    result.setAttribute("tabindex", "-1");
    result.focus();
  });
  sampleSlot.addEventListener("click", event => {
    const button = event.target.closest("button[data-audio]");
    if (button) play(button);
  });
  update(false);
}

const audioPlayer = new Audio();
let activePlayback = null;

function stopAudio() {
  if (!activePlayback) return;
  activePlayback.button.setAttribute("aria-pressed", "false");
  activePlayback.controller.abort();
  activePlayback = null;
  audioPlayer.pause();
  audioPlayer.removeAttribute("src");
  audioPlayer.load();
}

function play(button, fallback) {
  const same = activePlayback?.button === button;
  stopAudio();
  const status = document.querySelector("#audio-status");
  if (same) {
    status.textContent = "已停止播放。";
    return;
  }
  const controller = new AbortController();
  const playback = { button, controller };
  activePlayback = playback;
  button.setAttribute("aria-pressed", "true");
  status.textContent = "準備播放音訊…";

  const finish = failed => {
    if (activePlayback !== playback) return;
    stopAudio();
    status.textContent = failed
      ? (fallback?.() ?? "音訊無法播放。可查看畫面的韓文原文，並依照字形或對話跟讀。")
      : "播放完畢。";
  };

  audioPlayer.addEventListener("playing", () => { status.textContent = "播放中。再按一次可停止。"; }, { signal: controller.signal });
  audioPlayer.addEventListener("ended", () => finish(false), { signal: controller.signal });
  audioPlayer.addEventListener("error", () => finish(true), { signal: controller.signal });
  audioPlayer.src = new URL(`./assets/audio/${button.dataset.audio}.mp3`, import.meta.url).href;
  audioPlayer.play().catch(() => finish(true));
}

function bindBuild(lesson, verify, rememberQuestion) {
  const form = document.querySelector("#build-form");
  const selected = lesson.build.parts.map(() => "");
  const choices = [...form.querySelectorAll("[data-part]")];
  const diagram = document.querySelector("#build-diagram");
  const result = document.querySelector("#build-result");
  const selection = document.querySelector("#build-selection");
  const feedback = form.querySelector(".feedback");
  const clear = document.querySelector("#clear-build");

  const update = () => {
    const ready = selected.every(Boolean);
    choices.forEach(choice => choice.setAttribute("aria-pressed", String(selected[Number(choice.dataset.part)] === choice.dataset.value)));
    diagram.innerHTML = partBlock(lesson.build.parts, selected);
    result.textContent = ready ? composeSyllable(selected) : "—";
    selection.innerHTML = selected.map((part, index) => `${partLabels[index]} ${part ? ko(part) : "未選"}。`).join("") +
      (ready ? `組成 ${ko(result.textContent)}。` : "");
    feedback.textContent = "";
    verify(false);
  };

  choices.forEach(choice => choice.addEventListener("click", () => {
    const index = Number(choice.dataset.part);
    const value = choice.dataset.value;
    selected[index] = selected[index] === value ? "" : value;
    update();
  }));
  clear.addEventListener("click", () => { selected.fill(""); update(); });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const ready = selected.every(Boolean);
    const correct = ready && composeSyllable(selected) === lesson.build.target;
    if (ready) rememberQuestion(lesson.build.id,correct,selected.join(""));
    verify(correct);
    updateFeedback(feedback, correct ? `答對了！${lesson.build.explanation}`
      : ready ? `你拼的是 ${result.textContent}。對照目標字，換一個字母再試。` : "請為每個位置選一個字母。", correct ? "success" : "retry");
  });
}

function bindListen(listen, verify, rememberQuestion) {
  const form = document.querySelector("#listen-form");
  const mode = document.querySelector("#visual-mode");
  const prompt = document.querySelector("#listen-prompt");
  const transcript = document.querySelector("#listen-transcript");
  const feedback = form.querySelector(".feedback");

  function setVisual(enabled) {
    mode.setAttribute("aria-pressed", String(enabled));
    prompt.innerHTML = rich(enabled ? listen.visual : listen.prompt ?? "先播放音訊，再選出你聽到的音節。");
    transcript.hidden = !enabled;
    if (!enabled || listen.alternateLabel) transcript.open = enabled;
  }

  mode.addEventListener("click", () => setVisual(mode.getAttribute("aria-pressed") !== "true"));
  form.addEventListener("change", () => { verify(false); feedback.textContent = ""; });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const value = new FormData(form).get("answer");
    const correct = value === listen.answer;
    rememberQuestion(listen.id,correct,value);
    verify(correct);
    updateFeedback(feedback, correct ? `答對了！${listen.explanation}` : "再試一次。注意題目提示，也可以重播音訊。", correct ? "success" : "retry");
    if (correct) transcript.hidden = false;
  });
  return () => {
    setVisual(true);
    return listen.alternateLabel ? "音訊無法播放，已展開原文供閱讀練習。"
      : "音訊無法播放，已改用字形練習。可展開查看原文。";
  };
}

function bindPattern(quiz, verify, rememberQuestion) {
  const form = document.querySelector("#pattern-form");
  const feedback = form.querySelector(".feedback");
  form.addEventListener("change", () => { verify(false); feedback.textContent = ""; });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const value = new FormData(form).get("expression");
    const correct = value === String(quiz.answer);
    rememberQuestion(quiz.id,correct,value);
    verify(correct);
    updateFeedback(feedback, correct ? `答對了！${quiz.explanation}` : "再看一次題目和本課例句。", correct ? "success" : "retry");
  });
}

function bindPractice({ practice }, verify, rememberQuestion) {
  const example = document.querySelector("#practice-example");
  const status = document.querySelector("#practice-sample-status");
  const form = document.querySelector("#writing-form");
  const feedback = form.querySelector(".feedback");
  const speakingResult = document.querySelector("#speaking-result");
  const choices = document.querySelector("#practice-choices");
  const slots = [...choices.querySelectorAll("[data-practice-slot]")];

  choices.addEventListener("change", event => {
    const option = slots.length
      ? practice.options.find(item => slots.every((slot, index) => item.values[index] === slot.value))
      : practice.options[Number(event.target.dataset.sample)];
    if (activePlayback?.button.closest("#practice-example")) {
      stopAudio();
      document.querySelector("#audio-status").textContent = "";
    }
    example.innerHTML = sample(option);
    status.innerHTML = `${ko(option.text)} ${rich(option.translation)}`;
  });

  document.querySelector("#speaking-done").addEventListener("click", () => {
    verify(true);
    updateFeedback(speakingResult, "已記錄開口練習。", "success");
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const value = new FormData(form).get("answer").normalize("NFC").trim();
    const correct = checkWriting(value,practice.writing);
    rememberQuestion(practice.id,correct,value);
    updateFeedback(feedback, correct ? `答對了！${practice.writing.explanation}`
      : `參考寫法：${practice.writing.answers[0]}。${practice.writing.explanation}`, correct ? "success" : "retry");
    if (correct) verify(true);
  });
}

function bindLesson(lesson, step) {
  let verified = record(lesson).done.includes(step);
  const stepStatus = document.querySelector("#step-status");
  const verify = value => { verified = value; stepStatus.textContent = ""; };
  let lastAnswer;
  const rememberQuestion = (id,passed,value) => {
    if (value === lastAnswer) return;
    lastAnswer = value;
    save(lesson, step, undefined, id, passed);
  };
  const readAnswer = main.querySelector("#read-answer");
  const transcript = main.querySelector("#dialogue-transcript");
  const speaking = main.querySelector("#speaking-done");
  let fallback = null;

  if (main.querySelector("#build-form")) bindBuild(lesson, verify, rememberQuestion);
  const writingBoard = main.querySelector("#lesson-handwriting");
  if (writingBoard) {
    const disclosure = writingBoard.closest("details");
    let handwriting;
    disclosure.addEventListener("toggle", () => {
      if (disclosure.open) handwriting ??= bindHandwritingPad(writingBoard, lesson.build.target);
      else handwriting?.stop();
    });
  }
  if (main.querySelector("#listen-form")) fallback = bindListen(lesson.listen ?? lesson.pattern.listen, verify, rememberQuestion);
  if (main.querySelector("#pattern-form")) bindPattern(lesson.pattern?.quiz ?? lesson.quiz, verify, rememberQuestion);
  if (speaking) bindPractice(lesson, verify, rememberQuestion);
  if (readAnswer) readAnswer.addEventListener("toggle", () => {
    if (readAnswer.open) verify(true);
  });
  if (transcript) fallback = () => {
      transcript.open = true;
      return "音訊無法播放，已展開韓文對話原文。";
  };

  document.querySelector(".lesson-panel").addEventListener("click", event => {
    const button = event.target.closest("button[data-audio]");
    if (!button) return;
    play(button, fallback);
  });

  document.querySelector("#advance").addEventListener("click", () => {
    if (readAnswer?.open) verify(true);
    if (step >= 2 && !verified) {
      if (readAnswer) stepStatus.textContent = "先試讀，再展開核對。";
      else if (speaking) stepStatus.textContent = "先開口說一次，再按「我已開口練習」。";
      else stepStatus.textContent = "請先作答並確認答案。";
      return;
    }
    const done = [...new Set([...record(lesson).done, step])];
    const lastStep = step === lesson.group.steps.length - 1;
    const missing = Array.from(lesson.group.steps.keys()).find(index => !done.includes(index));
    const next = lastStep ? (missing ?? step) : step + 1;
    save(lesson, next, step);
    location.hash = lastStep && missing === undefined ? `#lesson/${lesson.id}/done` : lessonLink(lesson, next);
  });
}

function route({ initial = false } = {}) {
  stopAudio();
  store.refresh();
  let fragment = location.hash.slice(1);
  try { fragment = decodeURIComponent(fragment); } catch { /* 保留無法解碼的網址，交由預設頁處理。 */ }
  const [, id, requestedStep] = /^lesson\/([a-z0-9-]+)(?:\/([^/]+))?$/.exec(fragment) ?? [];
  const lesson = lessonsById.get(id);
  const guideMatch = /^guide(?:\/([^/]+))?$/.exec(fragment);
  const writingMatch = /^writing(?:\/([^/]+))?$/.exec(fragment);
  const study = studyTitle(fragment);
  const section = lesson?.group.id ?? (guideMatch ? "guide" : fragment.split("/")[0]);
  const current = ["reading", "letters", "endings", "alphabet", writingRoute].includes(section) ? "reading"
    : ["learning", "review"].includes(section) ? "learning"
    : section === "vocabulary" ? "courses"
    : ["conversation", "syllables", "guide", "courses"].includes(section) ? section : "home";
  document.title = lesson ? `${lesson.title}｜韓文小學堂`
    : section === "learning" ? "我的學習｜韓文小學堂"
    : section === "syllables" ? "音節查詢｜韓文小學堂"
    : writingMatch ? `${writingTitle}｜韓文小學堂`
    : study ? `${study}｜韓文小學堂`
    : guideMatch ? "使用指南｜韓文小學堂" : "韓文小學堂｜從拼讀到生活會話";
  navLinks.forEach(link => {
    if (link.dataset.nav === current) link.setAttribute("aria-current", (fragment || "home") === current ? "page" : "true");
    else link.removeAttribute("aria-current");
  });
  updateHeader();

  const target = nextCourse(lastStudiedLesson()) ?? lessons[0];
  const context = {
    resume: lessonLink(target,record(target).step),
    store, catalog, groups, complete, favorite, lessonsById, play, stopAudio, updateHeader,
    completed: completedCount(),
    courseLink(id,label,step) {
      const course = lessonsById.get(id);
      return `<a href="${lessonLink(course,step)}">${rich(label ?? courseName(course))}</a>`;
    },
    hasAttempted(question) {
      if (!question.lesson || question.writing) return false;
      const attempted = store.data[question.lesson.id]?.attempted;
      return record(question.lesson).done.includes(question.step) ||
        (Array.isArray(attempted) && attempted.includes(question.id));
    },
    assess(id,passed,reviewing = false) {
      store.update((_,study) => answer(study,id,passed,reviewing));
    },
  };
  if (section === "learning") {
    showLearning(main,context,fragment.split("/")[1]);
    window.scrollTo(0,0);
    if (!initial) main.querySelector("h1").focus({preventScroll:true});
    return;
  }

  if (guideMatch) {
    const switching = main.querySelector(".guide-nav")?.contains(document.activeElement);
    const guide = guideRoutes.find(option => option.id === guideMatch[1]) ?? guideRoutes[0];
    main.innerHTML = guidePage(guide);
    if (!initial) {
      if (switching) main.querySelector(".guide-nav [aria-current]").focus();
      else {
        window.scrollTo(0, 0);
        main.querySelector("h1").focus({ preventScroll: true });
      }
    }
    return;
  }

  if (study) {
    const active = document.activeElement;
    const glyph = active?.dataset.alphabetGlyph;
    const sectionLink = active?.dataset.alphabetSection;
    showStudyPage(main, fragment, context);
    if (!initial) {
      const control = glyph ? main.querySelector("[data-alphabet-glyph][aria-current]")
        : sectionLink ? main.querySelector("[data-alphabet-section][aria-current]") : null;
      if (control) control.focus();
      else {
        window.scrollTo(0, 0);
        main.querySelector("h1").focus({ preventScroll: true });
      }
    }
    return;
  }

  if (fragment === "syllables" || writingMatch) {
    if (writingMatch) {
      main.innerHTML = writingPage(writingMatch[1]);
      bindWriting();
    } else {
      main.innerHTML = syllableExplorer();
      bindExplorer();
    }
    if (writingMatch?.[1] && Object.hasOwn(writingStrokes, writingMatch[1])) {
      main.querySelector("#writing-practice-heading").focus();
    } else if (!initial) {
      main.querySelector("h1").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    return;
  }

  if (!lesson) {
    const saved = history.state?.catalog;
    returnToList = null;
    if (saved) selectedTopic = saved.topic;
    main.innerHTML = home(fragment,saved);
    bindCourseFilter();
    const row = saved && [...main.querySelectorAll(".course-row")].find(el => el.hash === saved.link);
    const destination = ["start","courses",...groups.map(group => group.id)].includes(fragment)
      ? document.getElementById(fragment).querySelector("h2,.group-heading") : null;
    if (row) {
      row.focus({preventScroll:true});
      const restore = () => {
        if (row.isConnected) window.scrollBy(0,row.getBoundingClientRect().top - saved.top);
      };
      restore();
      document.fonts.ready.then(restore);
    } else if (destination) {
      destination.focus({preventScroll:true});
      document.getElementById(fragment).scrollIntoView({block:"start"});
    } else if (!initial) {
      main.querySelector("h1").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    return;
  }

  if (history.state?.source) returnToList = history.state.source;
  if (returnToList?.link === lessonLink(lesson)) history.replaceState({source:returnToList},"");
  else returnToList = null;
  const index = Number(requestedStep) - 1;
  const count = lesson.group.steps.length;
  const step = Number.isInteger(index) && index >= 0 && index < count ? index : record(lesson).step;
  if (requestedStep === "done" && complete(lesson)) {
    main.innerHTML = finishedPage(lesson);
    main.querySelector("h1").focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return;
  }
  save(lesson, step);
  main.innerHTML = lessonPage(lesson, step);
  bindLesson(lesson, step);
  if (!initial) {
    if (requestedStep) document.querySelector("#step-title").focus();
    else {
      main.querySelector("h1").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
}

main.addEventListener("click", event => {
  const back = event.target.closest('.lesson-shell .breadcrumbs a, .finish-panel a[href="#courses"]');
  if (back && returnToList && back.hash !== "#home" && event.button === 0 &&
      !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    history.pushState({catalog:returnToList},"",back.hash);
    route();
    return;
  }
  const button = event.target.closest("[data-favorite]");
  if (!button) return;
  const id = button.dataset.favorite;
  const add = button.getAttribute("aria-pressed") !== "true";
  store.update((_,study) => {
    const ids = new Set(study.favorites);
    if (add) ids.add(id);
    else ids.delete(id);
    study.favorites = [...ids];
  });
  if (!add && main.querySelector("#favorite-count")) {
    stopAudio();
    const item = button.closest("li");
    const next = item.nextElementSibling ?? item.previousElementSibling;
    item.remove();
    main.querySelector("#favorite-count").textContent = `已取消收藏，還有 ${profile().favorites.length} 筆。`;
    (next?.querySelector("[data-favorite]") ?? main.querySelector(".study-switcher [aria-current]")).focus();
    return;
  }
  for (const control of main.querySelectorAll("[data-favorite]")) {
    if (control.dataset.favorite !== id) continue;
    control.setAttribute("aria-pressed",String(add));
    control.querySelector("span").textContent = add ? "已收藏" : "收藏";
  }
});

history.scrollRestoration = "manual";
document.querySelector(".skip-link").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
});
navLinks.forEach(link => {
  link.insertAdjacentHTML("afterbegin", icon(link.dataset.icon));

  link.addEventListener("click", event => {
    if (link.hash !== location.hash || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault();
    if (["home","guide","syllables","learning"].includes(link.dataset.nav)) {
      window.scrollTo(0,0);
      main.querySelector("h1").focus({preventScroll:true});
      return;
    }
    history.replaceState(null,"");
    route();
  });
});
window.addEventListener("hashchange", () => route());
route({ initial: true });
