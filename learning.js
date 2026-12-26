import { dayKey, levels, mergeRecords, parseBackup } from "./records.js";
import { icon, escape, rich, ko, playButton } from "./ui.js";
import { shortReadings, reviewQuestions } from "./content/study-tools.js";

export function makeCatalog(lessons) {
  const bank = reviewQuestions(lessons);
  const cards = new Map();
  for (const lesson of lessons) {
    if (lesson.group.id === "vocabulary") {
      for (const word of lesson.examples) {
        cards.set(word.audio, { ...word, kind: "單字", lesson, step: 0 });
      }
    }
    if (lesson.pattern) {
      cards.set(lesson.id, { text: lesson.pattern.title, note: lesson.pattern.note,
        kind: "句型", lesson, step: 2, audio: lesson.pattern.examples[0].audio, example: lesson.pattern.examples[0].text });
      for (const example of lesson.pattern.examples) {
        cards.set(example.audio, { ...example, note: example.translation, kind: "例句", lesson, step: 2 });
      }
      const practice = lesson.practice;
      bank.push({ id: practice.id, lesson, step: 3, writing: practice.writing,
        prompt: practice.writing.label, explanation: practice.writing.explanation });
    }
  }
  for (const reading of shortReadings) {
    for (const q of reading.questions) bank.push({ ...q, reading });
  }
  return {
    lessons: new Map(lessons.map(l => [l.id,l])),
    cards, bank, questions: new Map(bank.map(q => [q.id,q])),
  };
}

export function favoriteButton(id, profile, item) {
  const active = profile.favorites?.includes(id) ?? false;
  return `<button type="button" class="button bookmark" aria-label="收藏${item.kind} ${escape(item.text)}" data-favorite="${escape(id)}" aria-pressed="${active}">
    ${icon("bookmark")}<span>${active ? "已收藏" : "收藏"}</span></button>`;
}

export function tasks(profile, resume) {
  const day = profile.days?.[dayKey()];
  const reviews = day?.reviews ?? 0;
  const steps = day?.steps ?? 0;
  const due = Object.values(profile.stats ?? {}).filter(s => s.due <= dayKey()).length;
  return `<aside class="today" aria-label="今日任務">
    <h2>${steps && reviews >= 3 ? "今日任務完成" : "今日任務"}</h2>
    <p>${steps ? icon("check") : icon("book")} 完成課程步驟 <strong>${Math.min(steps,1)} / 1</strong></p>
    <a href="#review">${reviews >= 3 ? icon("check") : icon("repeat")} 複習題目 <strong>${Math.min(reviews,3)} / 3</strong></a>
    ${resume ? `<a class="today-link" href="${resume}">前往課程 ${icon("arrow")}</a>`
      : `<a class="today-link" href="${due ? "#review/due" : "#learning"}">${due ? `今天有 ${due} 題待複習` : "查看我的學習"} ${icon("arrow")}</a>`}
  </aside>`;
}

export function solution(q) {
  return q.writing ? q.writing.answers[0] : q.choices[q.answer];
}

export function origin(q, context) {
  return q.reading ? `<a href="#short-reading/${q.reading.id}">${escape(q.reading.title)}</a>`
    : context.courseLink(q.lesson.id, undefined, q.step);
}

function wrongItem(q, stat, context) {
  return `<li class="notebook-item">
    <p class="item-meta">${origin(q, context)} · 答錯 ${stat.wrong} 次 · ${levels[stat.level]}</p>
    <strong>${rich(q.prompt)}</strong>
    ${q.audio ? playButton(q.audio, null, "聽題目") : ""}
    <details><summary>查看答案與解析</summary><p>${rich(solution(q))}</p><p>${rich(q.explanation)}</p></details>
  </li>`;
}

function favoriteItem(id, context) {
  const item = context.catalog.cards.get(id);
  return `<li class="notebook-item">
    <div class="library-heading"><span class="item-meta">${item.kind} · ${context.courseLink(item.lesson.id,"回原課",item.step)}</span>
      ${context.favorite(id)}</div>
    <strong>${rich(item.text)}</strong><p>${rich(item.note)}</p>
    ${item.example ? `<p>${ko(item.example)}</p>` : ""}
    ${playButton(item.audio,item.example ?? item.text,item.example ? "聽例句" : "播放")}
  </li>`;
}

function backupSection(profile) {
  return `<section class="lesson-panel backup" id="backup">
    <h2>備份與還原</h2><p>資料只存在這個瀏覽器。換裝置或清除瀏覽資料前，請先下載備份。</p>
    <p id="backup-date" class="item-meta">${profile.backup ? "上次匯出　" + new Date(profile.backup).toLocaleString("zh-TW") : "尚未匯出備份"}</p>
    <div class="form-actions"><button type="button" class="button primary" id="export-data">匯出學習紀錄</button>
      <button type="button" class="button secondary" id="choose-data">匯入備份</button>
      <input type="file" hidden accept=".json,application/json" id="import-data"></div>
    <div id="import-preview" aria-live="polite"></div>
    <details class="clear-data"><summary>清除這個瀏覽器的學習紀錄</summary>
      <p>清除會移除所有進度、答題紀錄及收藏，無法復原。請先匯出備份。</p>
      <button class="button secondary" id="prepare-reset">我要清除紀錄</button>
      <form hidden id="reset-form"><label>請輸入「清除紀錄」確認<input autocomplete="off" required pattern="清除紀錄"></label>
        <button class="button primary" type="submit">確認永久清除</button>
        <button class="button secondary cancel" type="button">取消</button></form>
    </details>
  </section>`;
}

export function showLearning(main, context, section = "") {
  const { store, catalog, groups, completed, complete } = context;
  const profile = store.data.$study ?? {};
  const stats = profile.stats ?? {};
  const today = dayKey();
  const entries = catalog.bank.filter(q => stats[q.id]);
  const wrong = entries.filter(q => stats[q.id].wrong).sort((a,b) => stats[a.id].level - stats[b.id].level || stats[b.id].updated - stats[a.id].updated);
  const pending = wrong.filter(q => !stats[q.id].level);
  const due = entries.filter(q => stats[q.id].due <= today);
  const upcoming = entries.map(q => stats[q.id].due).filter(date => date > today).sort()[0];
  const favorites = (profile.favorites ?? []).filter(id => catalog.cards.has(id));
  const values = entries.map(q => stats[q.id]);
  const correct = values.reduce((sum,s) => sum + s.right,0);
  const total = correct + values.reduce((sum,s) => sum + s.wrong,0);
  const days = Object.keys(profile.days ?? {}).length;
  const tabs = [["","學習成果"],["mistakes","錯題本"],["favorites","我的收藏"],["backup","備份還原"]];
  const tab = tabs.some(([id]) => id === section) ? section : "";
  const page = {
    "": () => `<div class="overview">
      <section class="lesson-panel"><h2>學習成果</h2>
        <p class="result-total"><strong>${completed}</strong> / ${catalog.lessons.size} 堂已完成</p>
        <progress aria-label="課程完成度" value="${completed}" max="${catalog.lessons.size}"></progress>
        <p>學習 ${days} 天 · 答對 ${correct} / ${total} 次${total ? `（${Math.round(100 * correct / total)}%）` : ""}</p>
        <p class="item-meta">天數與答題統計從新版開始記錄。</p>
        <div class="study-links"><a href="#courses">課程地圖</a><a href="#guide">使用指南</a></div>
      </section>${tasks(profile,context.resume)}</div>
      <section class="lesson-panel">
        <h2>複習安排</h2><p>今天到期 ${due.length} 題，含待訂正 ${pending.length} 題。${upcoming ? `下次複習 ${upcoming}。` : ""}</p>
        <div class="form-actions"><a class="button primary" href="${due.length ? "#review/due" : "#review"}">${due.length ? "複習到期題" : "綜合複習"}</a>
        ${pending.length ? '<a class="button secondary" href="#review/mistakes">訂正錯題</a>' : ""}
        <a href="#learning/mistakes">錯題本（${wrong.length}）</a></div>
        <details><summary>熟悉程度與複習間隔</summary>
          <p>到期後答對，依序隔 1、3、7、14、30 天再練。提前答對不跳級，答錯則回到待訂正。</p>
          <ul>${levels.map((label,i)=>`<li>${label}　${values.filter(s=>s.level === i).length} 題</li>`).join("")}</ul>
          ${entries.map(q => `<p class="schedule-entry">${origin(q,context)} · ${rich(q.prompt)}　${levels[stats[q.id].level]} · ${stats[q.id].due}</p>`).join("")}
        </details>
      </section>
      <section class="lesson-panel"><h2>階段成果</h2>
        ${groups.map(g => {
          const courses = [...catalog.lessons.values()].filter(l => l.group === g);
          const count = courses.filter(complete).length;
          return `<div class="stage-result"><a href="#${g.id}">${g.title}</a><span>${count} / ${courses.length} 堂</span>
            <a href="#review/stage/${g.id}">階段複習</a></div>`;
        }).join("")}</section>
      <div class="study-links"><a href="#learning/favorites">我的收藏（${favorites.length}）</a><a href="#learning/backup">備份與還原</a></div>`,
    mistakes: () => `<section class="lesson-panel"><h2>錯題本</h2>
      <p>待訂正 ${pending.length} 題 · 已訂正 ${wrong.length - pending.length} 題</p>
      <div class="form-actions">${pending.length ? '<a class="button primary" href="#review/mistakes">訂正錯題</a>' : ""}
      ${wrong.length ? '<a class="button secondary" href="#review/history">重練曾錯題</a>' : '<a href="#review">開始練習</a>'}</div>
      <ul class="notebook">${wrong.map(q => wrongItem(q,stats[q.id],context)).join("")}</ul>
      ${wrong.length ? "" : "<p>還沒有錯題。課內作答和複習時答錯的題目都會留在這裡。</p>"}</section>`,
    favorites: () => `<section class="lesson-panel"><h2>我的收藏</h2>
      <p>在基本單字、會話句型和例句旁按「收藏」，就能在這裡重聽。</p>
      <div class="study-links"><a href="#vocabulary">基本單字</a><a href="#patterns">句型索引</a><a href="#conversation">生活會話</a></div>
      <p id="favorite-count" role="status">共 ${favorites.length} 筆收藏</p>
      <ul class="notebook">${favorites.map(id => favoriteItem(id,context)).join("")}</ul></section>`,
    backup: () => backupSection(profile),
  };
  main.innerHTML = `<div class="lesson-shell study-page learning">
    <nav class="breadcrumbs" aria-label="目前位置"><a href="#home">首頁</a></nav>
    <header class="lesson-intro"><h1 tabindex="-1">我的學習</h1></header>
    <nav class="study-switcher" aria-label="學習工具">${tabs.map(([id,label]) =>
      `<a class="button secondary" href="#learning${id ? "/"+id : ""}"${tab === id ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
    <p id="learning-status" role="status"></p><p id="audio-status" class="audio-status" role="status"></p>
    ${page[tab]()}</div>`;
  main.querySelector(".learning").addEventListener("click", event => {
    const button = event.target.closest("[data-audio]");
    if (button) context.play(button);
  });
  if (tab === "backup") bindBackup(main,context);
}

function bindBackup(main, context) {
  const { store, catalog } = context;
  const select = id => main.querySelector("#" + id);
  const input = select("import-data");
  const preview = select("import-preview");
  const reset = select("reset-form");
  const conflict = "紀錄已變動或無法寫入。原資料尚未變更，請重新整理再操作。";
  let request = 0;
  let resetSnapshot;
  function cancel() {
    request++;
    preview.replaceChildren();
    input.value = "";
    reset.hidden = true;
    reset.reset();
    select("prepare-reset").hidden = false;
  }
  function apply(data, expected, message) {
    if (!store.replace(data,expected)) {
      cancel();
      preview.textContent = conflict;
      return;
    }
    context.updateHeader();
    showLearning(main,context,"backup");
    select("learning-status").textContent = message;
    select("learning-status").setAttribute("tabindex","-1");
    select("learning-status").focus();
  }

  select("export-data").onclick = () => {
    cancel();
    store.refresh();
    const now = new Date();
    const data = Object.keys(store.data).length ? store.data : { $study: {} };
    const text = JSON.stringify({ app:"韓文小學堂", version:1, exportedAt:now.getTime(), data },null,2);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text],{type:"application/json"}));
    link.download = `韓文小學堂-${dayKey(now)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),30000);
    if (store.update((_,profile) => { profile.backup = now.getTime(); })) {
      select("backup-date").textContent = "上次匯出　" + now.toLocaleString("zh-TW");
    }
    preview.textContent = "已要求下載，請確認檔案已儲存。";
  };
  select("choose-data").onclick = () => { cancel(); input.click(); };
  input.onchange = async () => {
    const file = input.files[0];
    cancel();
    if (!file) return;
    const token = request;
    try {
      if (file.size > 8000000) throw new Error("備份超過 8 MB，請確認檔案。");
      const incoming = parseBackup(await file.text(),catalog);
      if (request !== token || !preview.isConnected) return;
      store.refresh();
      const expected = JSON.stringify(store.data);
      const merged = mergeRecords(store.data,incoming);
      const summary = data => {
        const count = [...catalog.lessons].filter(([id,l]) => new Set(data[id]?.done).size === l.group.steps.length).length;
        return `完成 ${count} 堂 · 收藏 ${data.$study?.favorites?.length ?? 0} 筆 · 答過 ${Object.keys(data.$study?.stats ?? {}).length} 題`;
      };
      preview.innerHTML = `<h3>確認匯入</h3><p>目前　${summary(store.data)}</p>
        <p>備份　${summary(incoming)}</p><p>合併後　${summary(merged)}</p>
        <p>保留兩邊已完成的步驟和收藏。接續位置與複習排程採較新紀錄，同日任務和同題對錯次數取較高值。</p>
        <div class="form-actions"><button class="button primary" id="confirm-import">確認合併</button>
        <button class="button secondary cancel">取消</button></div>`;
      select("confirm-import").onclick = () => apply(merged,expected,"已合併學習紀錄。");
      preview.querySelector(".cancel").onclick = cancel;
    } catch (error) {
      if (request === token) preview.textContent = error.message + " 未變更原有紀錄。";
    }
  };
  select("prepare-reset").onclick = () => {
    cancel();
    store.refresh();
    resetSnapshot = JSON.stringify(store.data);
    select("prepare-reset").hidden = true;
    reset.hidden = false;
    reset.querySelector("input").focus();
  };
  reset.querySelector(".cancel").onclick = cancel;
  reset.onsubmit = event => {
    event.preventDefault();
    if (!reset.hidden && reset.querySelector("input").value === "清除紀錄") {
      apply({ $study:{reset:Date.now()} },resetSnapshot,"已清除此瀏覽器的學習紀錄。");
    }
  };
}
