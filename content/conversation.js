import { dailyConversationLessons } from "./daily-conversation.js";
import { practicalConversationLessons } from "./practical-conversation.js";
import { travelConversationLessons } from "./travel-conversation.js";
import { serviceConversationLessons } from "./service-conversation.js";
import { everydayConversationLessons } from "./everyday-conversation.js";

export const conversationSteps = ["聽短對話", "對照原文與翻譯", "練習句型", "換詞開口"];

export const conversationLessons = [
  {
    id: "conversation-greetings",
    title: "打招呼與介紹自己",
    summary: "第一次見面，說出自己的名字。",
    goal: "初次見面時，能用禮貌的方式打招呼、介紹自己的名字。",
    preview: "안녕하세요",
    scene: "語言交換的第一天",
    setup: "兩個新同學第一次見面。先聽他們如何打招呼、交換名字。",
    bridge: "試著在 안녕하세요 的第一格 안 裡找出收音 ㄴ。",
    dialogue: [
      { speaker: "同學 A", voice: "F1", text: "안녕하세요. 저는 유나예요.", translation: "您好，我是有娜。", audio: "greetings-a1" },
      { speaker: "同學 B", voice: "M1", text: "안녕하세요. 저는 민준이에요.", translation: "您好，我是敏俊。", audio: "greetings-b1" },
    ],
    pattern: {
      title: "저는 …예요 / …이에요",
      note: "저는 是禮貌地說「我」。用 해요체 自我介紹時，名字最後一格沒有收音，就直接接 예요。有收音就直接接 이에요。這樣說適合初次見面的同學或一般日常場合。",
      examples: [
        { text: "저는 유나예요.", translation: "我是有娜。나 沒有收音。", audio: "intro-yuna" },
        { text: "저는 민준이에요.", translation: "我是敏俊。준 有收音 ㄴ。", audio: "intro-minjun" },
      ],
      quiz: {
        id: "greetings-ending", prompt: "名字 유나 的最後一格是 나。哪一句適合自我介紹？",
        choices: ["저는 유나이에요.", "저는 유나예요."], answer: 1,
        explanation: "나 沒有收音，所以直接把 예요 接到 유나 後面。",
      },
    },
    practice: {
      id: "greetings-introduction", prompt: "換一個名字。先聽示範，再自己打招呼並說出整句。",
      options: [
        { label: "유나", text: "저는 유나예요.", translation: "我是有娜。", audio: "intro-yuna" },
        { label: "민준", text: "저는 민준이에요.", translation: "我是敏俊。", audio: "intro-minjun" },
        { label: "민수", text: "저는 민수예요.", translation: "我是敏洙。", audio: "intro-minsu" },
      ],
      writing: {
        label: "用 저는 開頭，以本課的禮貌語體（해요체）寫出「我是敏洙（민수）」。",
        answers: ["저는 민수예요"], explanation: "수 沒有收音，接 예요。저는 後留一格，名字與語尾連寫。",
      },
    },
  },
  {
    id: "conversation-location",
    title: "詢問物品和位置",
    summary: "問這是什麼，也問東西在哪裡。",
    goal: "能禮貌地詢問眼前的物品，並用簡單的方位回答位置。",
    preview: "어디에",
    scene: "下課後在教室找東西",
    setup: "同學指著眼前的物品問名稱，接著問包包放在哪裡。",
    bridge: "책상 有兩格。這一課先聽整個詞，遇到還沒學過的收音可以跟讀。",
    dialogue: [
      { speaker: "同學 A", voice: "F1", text: "이게 뭐예요?", translation: "這是什麼？", audio: "location-a1" },
      { speaker: "同學 B", voice: "M1", text: "책이에요.", translation: "是書。", audio: "location-b1" },
      { speaker: "同學 A", voice: "F1", text: "가방은 어디에 있어요?", translation: "包包在哪裡？", audio: "location-a2" },
      { speaker: "同學 B", voice: "M1", text: "책상 아래에 있어요.", translation: "在桌子下面。", audio: "location-b2" },
    ],
    pattern: {
      title: "地點＋에 있어요",
      note: "指著近處的東西，可以用禮貌的 이게 뭐예요? 問名稱。問位置時用 어디에 있어요?。回答時把 에 接在位置詞後面，再說 있어요。",
      examples: [
        { text: "책상 위에 있어요.", translation: "在桌子上面。위 是「上面」。", audio: "desk-above" },
        { text: "책상 아래에 있어요.", translation: "在桌子下面。아래 是「下面」。", audio: "location-b2" },
        { text: "책상 옆에 있어요.", translation: "在桌子旁邊。옆 是「旁邊」。", audio: "desk-beside" },
      ],
      quiz: {
        id: "location-position", prompt: "有人問 어디에 있어요? 如果東西在桌子旁邊，要選哪一句？",
        choices: ["책상 옆에 있어요.", "책상 아래에 있어요."], answer: 0,
        explanation: "옆 是「旁邊」，旁邊的位置要說 옆에。",
      },
    },
    practice: {
      id: "location-reply", prompt: "換一個位置。先問 가방은 어디에 있어요?，再用你選的位置回答。",
      options: [
        { label: "위", text: "책상 위에 있어요.", translation: "在桌子上面。", audio: "desk-above" },
        { label: "아래", text: "책상 아래에 있어요.", translation: "在桌子下面。", audio: "location-b2" },
        { label: "옆", text: "책상 옆에 있어요.", translation: "在桌子旁邊。", audio: "desk-beside" },
      ],
      writing: {
        label: "沿用本課句型寫出「在桌子旁邊」。",
        answers: ["책상 옆에 있어요"], explanation: "책상、옆에、있어요 分開寫，助詞 에 貼在 옆 後面。",
      },
    },
  },
  {
    id: "conversation-ordering",
    title: "問價格與點餐",
    summary: "看菜單，開口問價和點餐。",
    goal: "能用禮貌的方式詢問餐點價格，再用 주세요 點餐。",
    preview: "주세요",
    scene: "在小吃店點餐",
    setup: "看到菜單上的紫菜飯捲，先問價錢，再請店員給你一捲。",
    bridge: "김밥 的兩格都有收音。在整句裡先聽示範再跟讀。",
    menu: [
      { item: "김밥", translation: "紫菜飯捲", price: "₩3,000", reading: "삼천 원", audio: "price-3000" },
      { item: "떡볶이", translation: "辣炒年糕", price: "₩4,500", reading: "사천오백 원", audio: "price-4500" },
      { item: "비빔밥", translation: "拌飯", price: "₩6,000", reading: "육천 원", audio: "price-6000" },
    ],
    dialogue: [
      { speaker: "顧客", voice: "F1", text: "김밥은 얼마예요?", translation: "紫菜飯捲多少錢？", audio: "order-a1" },
      { speaker: "店員", voice: "M1", text: "삼천 원이에요.", translation: "三千韓元。", audio: "order-b1" },
      { speaker: "顧客", voice: "F1", text: "김밥 한 줄 주세요.", translation: "請給我一捲紫菜飯捲。", audio: "order-a2" },
      { speaker: "店員", voice: "M1", text: "네, 알겠어요.", translation: "好的。", audio: "order-b2" },
    ],
    pattern: {
      title: "餐點＋주세요",
      note: "在店裡用 얼마예요? 禮貌地問價格，價格用韓語的漢字數詞加 원。點餐時先說餐點，再接 주세요。김밥 可以用 한 줄 表示「一捲」。",
      examples: [
        { text: "김밥 한 줄 주세요.", translation: "請給我一捲紫菜飯捲。", audio: "order-a2" },
        { text: "떡볶이 주세요.", translation: "請給我辣炒年糕。", audio: "order-tteokbokki" },
      ],
      quiz: {
        id: "ordering-request", prompt: "如果你已經知道價錢，想請店員給你拌飯，要說哪一句？",
        choices: ["비빔밥은 얼마예요?", "비빔밥 주세요."], answer: 1,
        explanation: "用 주세요 點餐。얼마예요? 用來問價格。",
      },
    },
    practice: {
      id: "ordering-menu", prompt: "從情境菜單換一道餐點。先問 얼마예요?，看看菜單，再完整說一次點餐句。",
      options: [
        { label: "김밥", text: "김밥 한 줄 주세요.", translation: "請給我一捲紫菜飯捲。", audio: "order-a2" },
        { label: "떡볶이", text: "떡볶이 주세요.", translation: "請給我辣炒年糕。", audio: "order-tteokbokki" },
        { label: "비빔밥", text: "비빔밥 주세요.", translation: "請給我拌飯。", audio: "order-bibimbap" },
      ],
      writing: {
        label: "沿用本課句型寫出「請給我拌飯」。",
        answers: ["비빔밥 주세요", "비빔밥을 주세요"], explanation: "餐點放前面，與 주세요 分開寫。비빔밥 後也可以加受詞助詞 을。",
      },
    },
  },
  ...dailyConversationLessons,
  ...practicalConversationLessons,
  ...travelConversationLessons,
  ...serviceConversationLessons,
  ...everydayConversationLessons,
];
