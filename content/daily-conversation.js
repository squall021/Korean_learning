import { audioKey } from "./letters.js";

export function dialogue(id, speakers, turns) {
  return turns.map(([text, translation], index) => ({
    text, translation, speaker: speakers[index % 2], voice: index % 2 === 0 ? "F1" : "M1",
    audio: `${id}-${index + 1}`,
  }));
}

export function phrase(text, translation) {
  return { text, translation, audio: audioKey(text) };
}

export function example(label, text, translation) {
  return { label, ...phrase(text, translation) };
}

const appointmentSlots = [
  { label: "星期", options: [["토요일", "星期六"], ["월요일", "星期一"], ["금요일", "星期五"]] },
  { label: "時間", options: [["오후 세 시", "下午三點"], ["오전 열 시", "上午十點"]] },
  { label: "地點", options: [["역 앞", "車站前"], ["카페", "咖啡店"], ["학교 앞", "學校門口"]] },
];
const [days, times, places] = appointmentSlots.map(slot => slot.options);
const appointments = days.flatMap(([day, dayZh]) => times.flatMap(([time, timeZh]) =>
  places.map(([place, placeZh]) => ({
    values: [day, time, place],
    ...phrase(`${day} ${time}에 ${place}에서 만나요.`, `我們${dayZh}${timeZh}在${placeZh}見吧。`),
  }))));

const timeQuestionText = "세 시 십 분이에요.";

export const dailyConversationLessons = [
  {
    id: "conversation-daily-actions",
    title: "現在在做什麼？",
    summary: "用日常動詞問答現在在做的事。",
    goal: "能用禮貌的 해요체 問「現在在做什麼？」並回答一項日常動作。",
    preview: "뭐 해요?",
    scene: "朋友打電話來問近況",
    setup: "兩個同學各自在忙。先聽他們怎麼問對方正在做什麼。",
    bridge: "第 23 課的 커피 是「咖啡」。這一課把它接到動詞 마셔요，說成一句完整的話。",
    dialogue: dialogue("conversation-daily-actions", ["有娜", "敏俊"], [
      ["지금 뭐 해요?", "現在在做什麼？"],
      ["커피를 마셔요. 유나 씨는 뭐 해요?", "我在喝咖啡。有娜在做什麼呢？"],
      ["저는 한국어를 공부해요.", "我在學韓文。"],
      ["아, 그래요?", "啊，是嗎？"],
    ]),
    pattern: {
      title: "日常動作＋아요／어요／해요",
      note: "動詞要放在句子的後面。辭典裡的 먹다 在日常禮貌對話裡說 먹어요。가다 說成 가요，공부하다 說成 공부해요，마시다 說成 마셔요。先用熟悉的單字，把整句說出來。",
      examples: [
        phrase("학교에 가요.", "我要去學校。가다 → 가요。"),
        phrase("밥을 먹어요.", "我在吃飯。먹다 → 먹어요。"),
        phrase("한국어를 공부해요.", "我在學韓文。공부하다 → 공부해요。"),
        phrase("커피를 마셔요.", "我在喝咖啡。마시다 → 마셔요。"),
        phrase("집에서 쉬어요.", "我在家休息。쉬다 → 쉬어요。"),
      ],
      quiz: {
        id: "daily-actions-ending", prompt: "朋友問 지금 뭐 해요? 你正在吃飯，要選哪一句？",
        choices: ["밥을 먹아요.", "밥을 먹어요.", "커피를 마셔요."], answer: 1,
        explanation: "먹다 的詞幹 먹- 接 어요，成為 먹어요。마셔요 表示喝。",
      },
    },
    practice: {
      id: "daily-actions-reply", prompt: "先問 지금 뭐 해요? 再換一個動作，用完整的一句話回答。",
      options: [
        example("밥", "밥을 먹어요.", "我在吃飯。"),
        example("커피", "커피를 마셔요.", "我在喝咖啡。"),
        example("한국어", "한국어를 공부해요.", "我在學韓文。"),
        example("쉬다", "집에서 쉬어요.", "我在家休息。"),
      ],
      writing: {
        label: "用 한국어를 和 공부해요 寫出「我在學韓文」。",
        answers: ["한국어를 공부해요", "저는 한국어를 공부해요"],
        explanation: "공부하다 在本課的禮貌語體讀成 공부해요。한국어를 放在動詞前面。",
      },
    },
  },
  {
    id: "conversation-clock",
    title: "現在幾點？",
    summary: "學會說小時和分鐘，並聽音選時間。",
    goal: "能問現在幾點，並理解用固有韓語數詞報小時、用漢字數詞報分鐘的說法。",
    preview: "몇 시예요?",
    scene: "準備出門前看時間",
    setup: "有人想知道現在離出門還有多久，先開口問時間。",
    bridge: "第 26 課用過 삼천 원 等漢字數詞報價格。這一課把漢字數詞用到分鐘，另外學小時的讀法。",
    dialogue: dialogue("conversation-clock", ["同學 A", "同學 B"], [
      ["지금 몇 시예요?", "現在幾點？"],
      ["여섯 시 이십 분이에요.", "現在六點二十分。"],
      ["일곱 시에 가요?", "七點出門嗎？"],
      ["네, 일곱 시에 가요.", "對，七點出門。"],
    ]),
    pattern: {
      title: "幾點幾分：몇 시예요?",
      note: "十二小時制報時，시 前用固有韓語數詞，例如 한 시、두 시、세 시、네 시。分用漢字數詞，例如 오 분（五分）、십 분（十分）、이십 분（二十分）。聽到 시 先記小時，聽到 분 再記分鐘。",
      examples: [
        phrase("두 시 오 분이에요.", "兩點零五分。두 是二，오 是這裡用的漢字數詞「五」。"),
        phrase("일곱 시 이십 분이에요.", "七點二十分。先聽 일곱 시，再聽 이십 분。"),
        phrase("열 시 삼십 분이에요.", "十點三十分。也可以說 열 시 반，意思是十點半。"),
      ],
      listen: {
        heading: "聽音選時間",
        id: "clock-listen-time", audio: audioKey(timeQuestionText), transcript: timeQuestionText,
        prompt: "先播放題目，再選出你聽到的時間。", legend: "選一個時間",
        alternateLabel: "用文字練習",
        visual: "看音訊原文，選出對應的時間。",
        choices: ["3 點 50 分", "3 點 10 分", "10 點 3 分"], answer: "3 點 10 分",
        explanation: "세 시 是三點，십 분 是十分。오십 분 才是五十分。",
      },
    },
    practice: {
      id: "clock-say-the-time", prompt: "先問 지금 몇 시예요? 再選一個時間，用韓文回答。",
      options: [
        example("두 시", "두 시 오 분이에요.", "兩點零五分。"),
        example("여섯 시", "여섯 시 이십 분이에요.", "六點二十分。"),
        example("열 시", "열 시 삼십 분이에요.", "十點三十分。"),
      ],
      writing: {
        label: "用韓文字詞寫出「四點十分」，並用 이에요 結尾。",
        answers: ["네 시 십 분이에요", "지금 네 시 십 분이에요"],
        explanation: "四點說 네 시，十分說 십 분。數詞與 시、분 之間分開寫。",
      },
    },
  },
  {
    id: "conversation-appointment",
    title: "約時間和地點",
    summary: "把選好的星期、時刻和地點說成邀約。",
    goal: "能用一句簡單的 해요체 邀約說清楚哪一天、幾點、在哪裡見面。",
    preview: "만나요",
    scene: "和朋友約在車站碰面",
    setup: "兩個同學先確認哪一天方便，再確認碰面的地點。",
    bridge: "先用第 28 課學的 세 시 說時刻，再接上第 25 課的位置詞 앞，組出新的見面邀約。",
    dialogue: dialogue("conversation-appointment", ["同學 A", "同學 B"], [
      ["언제 만나요?", "我們什麼時候見面？"],
      ["토요일 오후 세 시에 만나요.", "星期六下午三點見吧。"],
      ["어디에서 만나요?", "我們在哪裡見？"],
      ["역 앞에서 만나요.", "在車站前見吧。"],
    ]),
    pattern: {
      title: "時間에、地點에서 만나요",
      note: "問時間用 언제，問在哪裡碰面用 어디에서。把 에 接在時刻後面，表示什麼時候；把 에서 接在地點後面，表示碰面這個動作在哪裡發生。",
      examples: [
        phrase("토요일 오후 세 시에 만나요.", "星期六下午三點見吧。오후 세 시에 表示在下午三點。"),
        phrase("역 앞에서 만나요.", "在車站前見吧。역 앞에서 表示碰面的地點。"),
      ],
      quiz: {
        id: "appointment-place-particle", prompt: "朋友問 어디에서 만나요? 要回答「在車站前見」，選哪一句？",
        choices: ["오후 세 시에 만나요.", "역 앞에 있어요.", "역 앞에서 만나요."], answer: 2,
        explanation: "表示碰面這個動作發生的地方，在 역 앞 後接 에서，說 역 앞에서 만나요。",
      },
    },
    practice: {
      id: "appointment-build-invitation", prompt: "各選一個星期、時間和地點，先聽示範，再把你約好的行程說給朋友聽。",
      slots: appointmentSlots, options: appointments,
      writing: {
        label: "把「星期六下午三點在車站前見」寫成一句話，請用韓文字詞寫出時間。",
        answers: ["토요일 오후 세 시에 역 앞에서 만나요"],
        explanation: "下午三點用 오후 세 시에，碰面的地方用 역 앞에서，最後接 만나요。",
      },
    },
  },
  {
    id: "conversation-order-counting",
    title: "點餐加練：一杯、兩個、一份",
    summary: "用正確的數量和量詞點一樣餐點。",
    goal: "能用 한、두、세、네 加量詞和 주세요，在店裡說清楚想點幾份。",
    preview: "두 잔",
    scene: "幫朋友一起買咖啡和點心",
    setup: "店員確認顧客要的杯數，再問是否需要其他餐點。",
    bridge: "第 26 課用過 김밥 한 줄 주세요。這一課把 한 줄 的數字換掉，再練其他量詞。",
    dialogue: dialogue("conversation-order-counting", ["顧客", "店員"], [
      ["커피 두 잔 주세요.", "請給我兩杯咖啡。"],
      ["커피 두 잔이요?", "兩杯咖啡嗎？"],
      ["네. 빵도 세 개 주세요.", "對，也請給我三個麵包。"],
      ["네, 잠시만요.", "好的，請稍等。"],
    ]),
    pattern: {
      title: "餐點＋數量和量詞＋주세요",
      note: "數數時可以說 하나、둘、셋、넷。放在量詞前改用 한、두、세、네。잔 是「杯」，개 是「個」，그릇 是「碗」，줄 可用來數紫菜飯捲的「捲」。數詞與量詞之間留空格。",
      examples: [
        phrase("커피 두 잔 주세요.", "請給我兩杯咖啡。咖啡用 잔。"),
        phrase("빵 세 개 주세요.", "請給我三個麵包。麵包可以用 개。"),
        phrase("비빔밥 한 그릇 주세요.", "請給我一碗拌飯。拌飯可以用 그릇。"),
        phrase("김밥 네 줄 주세요.", "請給我四捲紫菜飯捲。飯捲可以用 줄。"),
      ],
      quiz: {
        id: "order-counting-cups", prompt: "要點兩杯咖啡，選哪一句？",
        choices: ["커피 두 잔 주세요.", "커피 한 잔 주세요.", "빵 두 개 주세요."], answer: 0,
        explanation: "커피 是咖啡，두 잔 是兩杯。整句用 주세요 結尾。",
      },
    },
    practice: {
      id: "order-counting-say-number", prompt: "選一樣餐點，想像自己在櫃台，說出餐點、數量和量詞。",
      options: [
        example("커피", "커피 두 잔 주세요.", "請給我兩杯咖啡。"),
        example("빵", "빵 세 개 주세요.", "請給我三個麵包。"),
        example("비빔밥", "비빔밥 한 그릇 주세요.", "請給我一碗拌飯。"),
        example("김밥", "김밥 네 줄 주세요.", "請給我四捲紫菜飯捲。"),
      ],
      writing: {
        label: "用韓文字詞寫出「請給我三個麵包」。",
        answers: ["빵 세 개 주세요", "빵을 세 개 주세요"],
        explanation: "三個說 세 개。麵包是 빵，可以在 빵 後加受詞助詞 을。",
      },
    },
  },
  {
    id: "conversation-directions",
    title: "問路與找車站",
    summary: "問車站在哪裡，聽懂直走與左右轉。",
    goal: "能禮貌地問車站在哪裡，並在回答中辨認直走、左轉和右轉。",
    preview: "어디에",
    scene: "在路口找地鐵站",
    setup: "旅客停下來問一位路人。聽聽看，照指示要先走哪個方向。",
    bridge: "第 25 課用 어디에 있어요? 問物品在哪裡。把前面的物品換成 지하철역，就可以問地鐵站在哪裡。",
    dialogue: dialogue("conversation-directions", ["旅客", "路人"], [
      ["실례합니다. 지하철역이 어디에 있어요?", "不好意思，請問地鐵站在哪裡？"],
      ["쭉 가세요. 저기서 오른쪽으로 가세요.", "直走，在前面那裡往右走。"],
      ["오른쪽이요?", "右邊嗎？"],
      ["네, 오른쪽에 있어요.", "對，就在右邊。"],
    ]),
    pattern: {
      title: "方向＋으로 가세요",
      note: "先用 실례합니다 禮貌地打擾對方。쭉 가세요 是「一直往前走」。왼쪽 是左邊，오른쪽 是右邊，接 으로 가세요 就是在指示往那個方向走。要說「往右轉」，可以用 오른쪽으로 도세요。",
      examples: [
        phrase("쭉 가세요.", "請一直往前走。"),
        phrase("왼쪽으로 도세요.", "請往左轉。"),
        phrase("오른쪽으로 도세요.", "請往右轉。"),
      ],
      quiz: {
        id: "directions-turn-right", prompt: "路人請你右轉。對應的是哪一句？",
        choices: ["왼쪽으로 도세요.", "오른쪽으로 도세요.", "쭉 가세요."], answer: 1,
        explanation: "오른쪽 是右邊，도세요 在這裡是「請轉彎」。쭉 가세요 表示直走。",
      },
    },
    practice: {
      id: "directions-say-route", prompt: "先問 지하철역이 어디에 있어요? 再換成路人，用你選的方向回答。",
      options: [
        example("쭉", "쭉 가세요.", "請直走。"),
        example("왼쪽", "왼쪽으로 도세요.", "請左轉。"),
        example("오른쪽", "오른쪽으로 도세요.", "請右轉。"),
      ],
      writing: {
        label: "用 도세요 寫出「請往左轉」。",
        answers: ["왼쪽으로 도세요"],
        explanation: "왼쪽 後接方向助詞 으로，再留一格接 도세요。",
      },
    },
  },
  {
    id: "conversation-yesterday",
    title: "昨天做了什麼？",
    summary: "把學過的日常動詞改成過去式。",
    goal: "能用 어제 和過去式，問並說出昨天做過的一件事。",
    preview: "했어요",
    scene: "下課時聊昨天",
    setup: "兩個同學交換昨天的行程。一個人在家，另一個人去了圖書館。",
    bridge: "回想第 27 課的 가요、쉬어요 和 공부해요。這一課要把它們用來說已經發生的事。",
    dialogue: dialogue("conversation-yesterday", ["有娜", "敏俊"], [
      ["어제 뭐 했어요?", "你昨天做了什麼？"],
      ["집에서 쉬었어요.", "我在家休息了。"],
      ["저는 도서관에 갔어요.", "我去了圖書館。"],
      ["도서관에서 공부했어요?", "你在圖書館讀書了嗎？"],
      ["네, 도서관에서 한국어를 공부했어요.", "對，我在圖書館學韓文。"],
    ]),
    pattern: {
      title: "어제＋過去式 았어요／었어요／했어요",
      note: "問昨天做了什麼，可以說 어제 뭐 했어요?。先從熟悉的動詞記過去式。가요 → 갔어요，먹어요 → 먹었어요，쉬어요 → 쉬었어요，공부해요 → 공부했어요。",
      examples: [
        phrase("도서관에 갔어요.", "去了圖書館。가다 → 갔어요。"),
        phrase("밥을 먹었어요.", "吃過飯了。먹다 → 먹었어요。"),
        phrase("집에서 쉬었어요.", "在家休息了。쉬다 → 쉬었어요。"),
        phrase("한국어를 공부했어요.", "學了韓文。공부하다 → 공부했어요。"),
      ],
      quiz: {
        id: "yesterday-past-ending", prompt: "要回答「昨天去了圖書館」，選哪一句？",
        choices: ["어제 도서관에 가요.", "어제 집에서 쉬었어요.", "어제 도서관에 갔어요."], answer: 2,
        explanation: "已經去過，用 가다 的過去式 갔어요。도서관에 表示去的地方。",
      },
    },
    practice: {
      id: "yesterday-share-an-action", prompt: "先問 어제 뭐 했어요? 再選一件事，用過去式說昨天做了什麼。",
      options: [
        example("쉬다", "어제 집에서 쉬었어요.", "昨天我在家休息了。"),
        example("가다", "어제 도서관에 갔어요.", "昨天我去了圖書館。"),
        example("공부하다", "어제 한국어를 공부했어요.", "昨天我學了韓文。"),
      ],
      writing: {
        label: "用 어제 和 쉬었어요 寫出「昨天我在家休息了」。",
        answers: ["어제 집에서 쉬었어요", "저는 어제 집에서 쉬었어요", "어제 저는 집에서 쉬었어요"],
        explanation: "在家休息用 집에서 쉬었어요。若要明說「我」，也可以加上 저는。",
      },
    },
  },
];
