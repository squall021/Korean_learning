import { audioKey, composeSyllable, initials, splitSyllable } from "./letters.js";
import { ruleLessons } from "./hangul-path.js";

export const conversationTopics = [
  ["food", "餐飲", "ordering order-counting takeout opening-hours food-ingredients restaurant-reservation reservation-change"],
  ["transit", "交通", "directions transit subway-transfer train-tickets travel-duration"],
  ["shopping", "購物", "shopping payment clothing-exchange lost-item"],
  ["lodging", "住宿", "hotel-checkin hotel-room-problem"],
  ["daily", "日常", "greetings location daily-actions clock appointment yesterday weekend-plans wants invitations clarification phone-message borrow-and-permission ask-for-help late-apology daily-obligations"],
].map(([id, label, entries]) => ({ id, label, lessons: entries.split(" ").map(entry => `conversation-${entry}`) }));

export const patternIndex = [
  {
    form: "名詞＋주세요", meaning: "請給我……", lesson: "conversation-ordering",
    note: "在想要的品項或數量後面接 주세요。向店員點餐時，用這個禮貌說法。",
    examples: [0, 1],
  },
  {
    form: "時間＋부터／까지", meaning: "從……到……", lesson: "conversation-opening-hours",
    note: "부터 標示開始，까지 標示結束，兩者都直接接在時間後面。",
    examples: [2],
  },
  {
    form: "-(으)ㄹ 수 있어요?", meaning: "可以……嗎？", lesson: "conversation-payment",
    note: "在動詞詞幹後接 -(으)ㄹ 수 있어요? 詢問能否做某件事。像「結帳」계산하다 就會變成 계산할 수 있어요?",
    examples: [0, 1],
  },
];

export const shortReadings = [
  {
    id: "menu", title: "看菜單", korean: "오늘의 메뉴", goal: "找出價格和可以外帶的餐點。",
    lessons: ["conversation-ordering", "conversation-order-counting", "conversation-takeout"],
    lines: [
      ["오늘 메뉴를 소개해요.", "來介紹今天的菜單。"],
      ["김밥은 한 줄에 삼천 원이에요.", "紫菜飯捲一捲三千韓元。"],
      ["떡볶이는 일 인분에 오천 원이에요.", "辣炒年糕一份五千韓元。"],
      ["물은 무료예요.", "水是免費的。"],
      ["김밥은 포장할 수 있어요.", "紫菜飯捲可外帶。"],
    ],
    questions: [
      { id: "menu-price", prompt: "一份辣炒年糕多少錢？", choices: ["三千韓元", "五千韓元", "免費"], answer: 1, explanation: "떡볶이는 일 인분에 오천 원이에요 中，일 인분 是一份，오천 원 是五千韓元。" },
      { id: "menu-takeout", prompt: "文中明確說哪樣餐點可以外帶？", choices: ["辣炒年糕", "紫菜飯捲", "兩種都明確寫了可外帶"], answer: 1, explanation: "김밥은 포장할 수 있어요 說的是紫菜飯捲可以外帶。" },
    ],
  },
  {
    id: "hours", title: "看營業時間", korean: "가게 영업시간", goal: "分辨平日、週六的打烊時間及公休日。",
    lessons: ["conversation-clock", "conversation-opening-hours"],
    lines: [
      ["이 가게는 월요일부터 토요일까지 문을 열어요.", "這家店從週一到週六開門。"],
      ["평일에는 오전 열 시부터 오후 여덟 시까지 영업해요.", "平日從早上十點營業到晚上八點。"],
      ["토요일에는 오후 여섯 시에 문을 닫아요.", "週六傍晚六點打烊。"],
      ["일요일은 쉬어요.", "週日公休。"],
    ],
    questions: [
      { id: "hours-saturday", prompt: "週六幾點打烊？", choices: ["早上十點", "傍晚六點", "晚上八點"], answer: 1, explanation: "토요일에는 指週六，오후 여섯 시 是下午六點。晚上八點是平日的打烊時間。" },
      { id: "hours-closed", prompt: "哪一天公休？", choices: ["週日", "週一", "週六"], answer: 0, explanation: "일요일 是週日，쉬어요 在這張營業時間公告裡表示休息。" },
    ],
  },
  {
    id: "transfer", title: "看轉乘指示", korean: "지하철 환승 안내", goal: "找出要轉乘的路線與車站。",
    lessons: ["conversation-directions", "conversation-subway-transfer"],
    lines: [
      ["이 열차는 2호선이에요.", "這班車是 2 號線。"],
      ["다음 역은 교대역이에요.", "下一站是教大站。"],
      ["3호선을 타려면 교대역에서 갈아타세요.", "要搭 3 號線，請在教大站轉乘。"],
      ["내린 뒤에 3호선 표지판을 따라가세요.", "下車後請沿著 3 號線的指示牌走。"],
    ],
    questions: [
      { id: "transfer-station", prompt: "要搭 3 號線，請在哪裡轉乘？", choices: ["首爾站", "江南站", "教大站"], answer: 2, explanation: "교대역에서 갈아타세요 的 에서 指出轉乘的位置，也就是教大站。" },
      { id: "transfer-sign", prompt: "轉乘的乘客下車後，要跟著哪條路線的指示牌走？", choices: ["1 號線", "2 號線", "3 號線"], answer: 2, explanation: "내린 뒤에 是下車後。最後一句請乘客沿著 3호선 표지판，也就是 3 號線的指示牌走。" },
    ],
  },
];

export const initialExamples = Object.fromEntries(initials.map(character => {
  const text = composeSyllable([character, "ㅏ"]);
  return [character, { text, audio: audioKey(text) }];
}));

// 第 13 至 16 課的例字涵蓋所有收音拼寫，包含少數需要用整個詞示範的讀法。
export const finalExamples = Object.fromEntries(ruleLessons.slice(0, 4).flatMap(lesson =>
  lesson.examples.flatMap(example => [...example.text].map(character => splitSyllable(character)?.parts[2])
    .filter(Boolean).map(character => [character, { ...example, lesson: lesson.id }]))));

function buildQuestion(build) {
  const correct = build.parts.join(" ＋ ");
  const distractors = build.parts.flatMap((part, index) => build.choices[index]
    .filter(choice => choice !== part)
    .map(choice => build.parts.map((item, position) => position === index ? choice : item).join(" ＋ ")));
  return { id: build.id, prompt: `哪一組字母依序組成 ${build.target}？`,
    choices: [distractors[0], correct, distractors[1]], answer: 1, explanation: build.explanation };
}

export function reviewQuestions(lessons) {
  return lessons.flatMap(lesson => {
    const result = [];
    const listen = lesson.listen ?? lesson.pattern?.listen;
    const quiz = lesson.quiz ?? (listen ? null : lesson.pattern?.quiz);
    if (lesson.build) result.push({ ...buildQuestion(lesson.build), step: 2 });
    if (listen) result.push({ ...listen, answer: listen.choices.indexOf(listen.answer),
      prompt: listen.prompt ?? "先播放音訊，再選出你聽到的音節。",
      step: lesson.group.id === "reading" ? 3 : 2 });
    if (quiz) result.push({ ...quiz, step: lesson.group.id === "letters" ? 3 : 2 });
    return result.map(question => ({ ...question, lesson }));
  });
}
