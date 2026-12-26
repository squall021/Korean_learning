// 日曆以裝置所在地為準，跨日不依賴固定的毫秒數。
export const storageKey = "krean-learning.progress.v1";
export const intervals = [0, 1, 3, 7, 14, 30];
export const levels = ["待訂正", "初識", "練習中", "漸熟", "熟悉", "穩定"];

export function dayKey(date = new Date(), offset = 0) {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + offset)).toISOString().slice(0, 10);
}

export function activity(profile, date = new Date()) {
  profile.days ??= {};
  return profile.days[dayKey(date)] ??= { steps: 0, reviews: 0 };
}

export function answer(profile, id, correct, reviewing, date = new Date()) {
  profile.stats ??= {};
  const old = profile.stats[id];
  const today = dayKey(date);
  const level = !correct ? 0 : old?.level && old.due > today
    ? old.level : Math.min((old?.level ?? 0) + 1, intervals.length - 1);
  const due = correct && old?.level && old.due > today ? old.due : dayKey(date, intervals[level]);
  profile.stats[id] = {
    level, due, updated: date.getTime(),
    right: (old?.right ?? 0) + Number(correct),
    wrong: (old?.wrong ?? 0) + Number(!correct),
  };
  const day = activity(profile, date);
  if (reviewing) day.reviews++;
}

export function pickRound(bank, stats, attempted, size, today = dayKey()) {
  const priority = q => {
    const s = stats[q.id];
    if (s?.level === 0) return 0;
    if (s?.due <= today) return 1;
    if (s || attempted(q)) return 2;
    return 3;
  };
  // 同順位打散，未練過的題目依入門順序補齊。
  return bank.map((q,index) => {
    const rank = priority(q);
    return { q, rank, order: rank === 3 ? index : Math.random() };
  }).sort((a,b) => a.rank - b.rank || a.order - b.order)
    .slice(0,size).map(item => item.q);
}

const union = (a = [], b = []) => [...new Set([...a, ...b])];

export function mergeRecords(local, incoming) {
  const data = structuredClone(local);
  for (const [id, entry] of Object.entries(incoming)) {
    if (id === "$study") continue;
    const here = data[id];
    if (!here) {
      data[id] = structuredClone(entry);
      continue;
    }
    const latest = (entry.lastVisited ?? 0) > (here.lastVisited ?? 0) ? entry : here;
    data[id] = { ...here, ...latest, done: union(here.done,entry.done), attempted: union(here.attempted,entry.attempted) };
  }
  const profile = data.$study ??= {};
  const other = incoming.$study ?? {};
  profile.favorites = union(profile.favorites,other.favorites);
  profile.days ??= {};
  profile.stats ??= {};
  // 同日計數採較大值，避免將同一份備份重複累加。
  for (const [day,counts] of Object.entries(other.days ?? {})) {
    const prev = profile.days[day];
    profile.days[day] = {
      steps: Math.max(prev?.steps ?? 0, counts.steps),
      reviews: Math.max(prev?.reviews ?? 0, counts.reviews),
    };
  }
  for (const [id, stat] of Object.entries(other.stats ?? {})) {
    const prev = profile.stats[id];
    profile.stats[id] = {
      ...(prev && prev.updated >= stat.updated ? prev : stat),
      right: Math.max(prev?.right ?? 0,stat.right),
      wrong: Math.max(prev?.wrong ?? 0,stat.wrong),
    };
  }
  return data;
}

const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const count = value => Number.isSafeInteger(value) && value >= 0;
const timestamp = value => count(value) && value < 8640000000000000;
const validDay = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
function check(condition) {
  if (!condition) throw new Error("備份內容不完整或版本不相容，請選擇韓文小學堂匯出的 JSON 檔。");
}
function keys(item, allowed) {
  check(object(item) && Object.keys(item).every(key => allowed.includes(key)));
}

export function parseBackup(raw, catalog) {
  let payload;
  try { payload = JSON.parse(raw); } catch { throw new Error("無法讀取 JSON，請檢查檔案是否完整。"); }
  check(object(payload));
  if ("version" in payload) {
    check(payload.app === "韓文小學堂" && payload.version === 1 && timestamp(payload.exportedAt));
    payload = payload.data;
  }
  check(object(payload) && Object.keys(payload).length > 0);
  for (const [id,entry] of Object.entries(payload)) {
    if (id === "$study") continue;
    const lesson = catalog.lessons.get(id);
    check(lesson);
    keys(entry,["step","done","lastVisited","attempted"]);
    const step = value => count(value) && value < lesson.group.steps.length;
    check(step(entry.step) && Array.isArray(entry.done) && entry.done.every(step));
    if ("lastVisited" in entry) check(timestamp(entry.lastVisited));
    if ("attempted" in entry) check(Array.isArray(entry.attempted) &&
      entry.attempted.every(q => catalog.questions.get(q)?.lesson?.id === id));
  }
  if ("$study" in payload) {
    const profile = payload.$study;
    keys(profile,["favorites","days","stats","backup","reset"]);
    for (const field of ["reset","backup"]) if (field in profile) check(timestamp(profile[field]));
    if ("favorites" in profile) check(Array.isArray(profile.favorites) && profile.favorites.every(id => catalog.cards.has(id)));
    if ("days" in profile) {
      check(object(profile.days));
      for (const [day,value] of Object.entries(profile.days)) {
        keys(value,["steps","reviews"]);
        check(validDay(day) && count(value.steps) && count(value.reviews));
      }
    }
    if ("stats" in profile) {
      check(object(profile.stats));
      for (const [id,stat] of Object.entries(profile.stats)) {
        keys(stat,["updated","level","due","right","wrong"]);
        check(catalog.questions.has(id) && timestamp(stat.updated) && validDay(stat.due)
          && count(stat.level) && stat.level < intervals.length && count(stat.right) && count(stat.wrong)
          && (stat.level ? stat.right > 0 : stat.wrong > 0));
      }
    }
  }
  return payload;
}

// 所有資料同鍵一次寫入。損壞、寫入失敗或其他分頁清除時均不覆蓋舊資料。
export function createStore(warn, catalog) {
  let data = {};
  let blocked = false;
  let snapshot = null;
  function refresh() {
    if (blocked) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw === snapshot) return;
      const next = raw === null ? {} : JSON.parse(raw);
      if (!object(next)) throw new Error();
      if ("$study" in next) parseBackup(JSON.stringify({ $study: next.$study }),catalog);
      if (snapshot && (!raw || next.$study?.reset !== data.$study?.reset)) {
        blocked = true;
        warn("其他分頁已清除紀錄。請重新整理後繼續學習。");
        return;
      }
      snapshot = raw;
      data = next;
    } catch {
      blocked = true;
      warn("無法讀取原有紀錄。暫停寫入以保護資料，本次學習只保留在此分頁。");
    }
  }
  function commit(next) {
    if (!blocked) {
      try {
        const raw = JSON.stringify(next);
        if (localStorage.getItem(storageKey) !== snapshot) {
          warn("另一個分頁剛更新紀錄，請重新整理並再試一次。");
          return false;
        }
        localStorage.setItem(storageKey,raw);
        snapshot = raw;
      } catch {
        blocked = true;
        warn("無法儲存，請匯出本次紀錄。關閉分頁後，未儲存的內容會消失。");
      }
    }
    data = next;
    return !blocked;
  }
  refresh();
  return {
    get data() { return data; },
    get blocked() { return blocked; },
    refresh,
    update(change) {
      refresh();
      const next = structuredClone(data);
      change(next, next.$study ??= {});
      return commit(next);
    },
    replace(next, expected) {
      refresh();
      if (blocked || JSON.stringify(data) !== expected) return false;
      const previous = data;
      if (commit(next)) return true;
      data = previous;
      return false;
    },
  };
}
