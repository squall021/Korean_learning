import { audioKey } from "./letters.js";
import { quiz } from "./hangul-path.js";

export const vocabularySteps = ["認識單字", "聽音跟讀", "意思配對", "放進一句話"];

function vocabularyLesson({ id, title, goal, note, words, check, phrase }) {
  const examples = words.map(([text, translation]) => ({ text, note: translation, audio: audioKey(text) }));
  const [text, prompt, explanation] = phrase;
  return {
    id, title, goal, summary: goal, note, preview: words[0][0],
    examples, demos: examples, quiz: quiz(id, check),
    read: { id: `${id}-speak`, text, prompt, explanation, audio: audioKey(text) },
  };
}

export const vocabularyLessons = [
  vocabularyLesson({
    id: "words-people-objects", title: "基本單字：人物與身邊物品",
    goal: "認得人物和教室裡的常用單字，能用一句話介紹物品。",
    note: "先看每個單字的音節，再聽整個詞。從會話裡已出現的物品開始，接著學描述人物的名詞。",
    words: [["사람", "人"], ["친구", "朋友"], ["학생", "學生"], ["책", "書"], ["가방", "包包"], ["책상", "書桌"], ["의자", "椅子"]],
    check: ["「椅子」用韓文怎麼寫？", ["책", "책상", "의자"], 2, "의자 是椅子；책 是書，책상 是書桌。"],
    phrase: ["이건 가방이에요.", "想像手上拿著包包。把「這是包包」說給同學聽。", "이건 가방이에요. 意思是「這是包包」。가방 最後一格有收音，所以接 이에요。"],
  }),
  vocabularyLesson({
    id: "words-food-places", title: "基本單字：餐點與場所",
    goal: "認得常見餐點、飲品和場所，能用 주세요 說出想要的東西。",
    note: "先點選你在台灣也常看到的品項，聽韓文怎麼唸，再練習一個點餐句。",
    words: [["물", "水"], ["밥", "飯"], ["커피", "咖啡"], ["김밥", "紫菜飯捲"], ["비빔밥", "拌飯"], ["식당", "餐廳"], ["카페", "咖啡店"], ["화장실", "廁所"]],
    check: ["如果你想喝水，要找哪個單字？", ["물", "밥", "커피"], 0, "물 是水。밥 是飯，커피 是咖啡。"],
    phrase: ["물 주세요.", "想像你在餐廳要一杯水。用物品名加 주세요 說一次。", "물 주세요. 意思是「請給我水」。也可以把 물 換成 커피。"],
  }),
];
