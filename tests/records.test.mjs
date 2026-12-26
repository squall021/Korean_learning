import test from "node:test";
import assert from "node:assert/strict";
import { answer, mergeRecords, parseBackup, pickRound, dayKey } from "../records.js";

const catalog = {
  lessons: new Map([["a",{group:{steps:["看","答"]}}]]),
  questions: new Map([["q",{lesson:{id:"a"}}]]),
  cards: new Map([["word",{}]])
};

test("跨年複習、同日答對不跳級、錯題重排", () => {
  const profile = {};
  const date = new Date(2026,11,31,23,30);
  answer(profile,"q",true,true,date);
  assert.equal(profile.stats.q.due,"2027-01-01");
  answer(profile,"q",true,true,date);
  assert.equal(profile.stats.q.level,1);
  answer(profile,"q",true,true,new Date(2027,0,1));
  assert.equal(profile.stats.q.due,"2027-01-04");
  answer(profile,"q",false,false,new Date(2027,0,2));
  assert.equal(profile.stats.q.level,0);
  assert.equal(profile.days["2026-12-31"].reviews,2);
  assert.equal(profile.days["2027-01-02"].reviews,0);
  assert.equal(dayKey(date),"2026-12-31");
});

test("錯題及到期題先於未到期題，題數不足不重複", () => {
  const questions = ["later","due","retry"].map(id=>({id}));
  const stats = {retry:{level:0,due:"2026-12-30"},due:{level:1,due:"2026-12-25"},later:{level:2,due:"2027-01-02"}};
  const round = pickRound(questions, stats, () => true, 5, "2026-12-31");
  assert.deepEqual(round.map(q=>q.id),["retry","due","later"]);
});

test("合併取較新的位置，聯集完成紀錄與收藏，重複匯入不加倍", () => {
  const local={a:{step:1,done:[0],lastVisited:20},$study:{favorites:["word"]}};
  const imported={a:{step:0,done:[1],lastVisited:10},$study:{days:{"2026-12-01":{reviews:2,steps:1}}}};
  const result=mergeRecords(local,imported);
  assert.deepEqual(result.a.done,[0,1]);
  assert.equal(result.a.step,1);
  assert.deepEqual(result.$study.favorites,["word"]);
  assert.deepEqual(mergeRecords(result, imported),result);
  assert.deepEqual(local.a.done,[0]);
});

test("接受舊進度並拒絕損壞、陌生及不相容的備份", () => {
  const old={a:{step:1,done:[0],attempted:["q"]}};
  assert.deepEqual(parseBackup(JSON.stringify(old),catalog),old);
  for(const raw of ['{}','{"__proto__":{}}','{"a":{"step":4,"done":[]}}','{"a":{"step":0,"done":[-1]}}',
    '{"a":{"step":0,"done":[],"attempted":["bad"]}}','{"$study":{"favorites":["bad"]}}',
    '{"$study":{"days":{"2026-02-31":{"steps":1,"reviews":2}}}}','{"version":99,"data":{}}']){
    assert.throws(()=>parseBackup(raw,catalog));
  }
});

test("所有教材題目與收藏 ID 唯一，音檔存在，能來回備份", async () => {
  const { makeCatalog, solution } = await import("../learning.js");
  const { readingLessons, readingSteps } = await import("../content/hangul.js");
  const { letterLessons, letterSteps, ruleLessons, ruleSteps } = await import("../content/hangul-path.js");
  const { vocabularyLessons, vocabularySteps } = await import("../content/vocabulary.js");
  const { conversationLessons, conversationSteps } = await import("../content/conversation.js");
  const { existsSync } = await import("node:fs");
  const groups = [
    ["reading", readingLessons, readingSteps], ["letters", letterLessons, letterSteps],
    ["endings", ruleLessons, ruleSteps], ["vocabulary", vocabularyLessons, vocabularySteps],
    ["conversation", conversationLessons, conversationSteps],
  ];
  const all = makeCatalog(groups.flatMap(([id, lessons, steps]) => lessons.map(l=>({...l, group:{id,steps}}))));
  assert.equal(all.lessons.size,56);
  assert.equal(all.bank.length,107);
  assert.equal(all.questions.size,107);
  assert.equal(all.cards.size,146);
  const data = {$study:{favorites:[...all.cards.keys()]}};
  for (const [id,q] of all.questions) {
    assert.ok(solution(q),id);
    if (q.lesson) {
      const entry = data[q.lesson.id] ??= {step:q.step,done:[],attempted:[]};
      entry.attempted.push(id);
      entry.done.push(q.step);
    }
    answer(data.$study,id,false,true);
  }
  for (const card of all.cards.values()) {
    assert.ok(existsSync(new URL("../assets/audio/"+card.audio+".mp3",import.meta.url)),card.audio);
  }
  const file = {app:"韓文小學堂",version:1,exportedAt:Date.now(),data};
  assert.deepEqual(parseBackup(JSON.stringify(file),all),data);
});
