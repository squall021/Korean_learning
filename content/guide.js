export const guideRoutes = [
  {
    id: "start",
    short: "從字母開始",
    title: "我完全沒學過韓文",
    example: "看到 가，還不知道這格字怎麼組成。",
    start: "hangul-basics",
    intro: "先看 ㄱ 和 ㅏ 放在哪裡，再練習把它們拼成一格 가。",
    next: [
      ["看懂子音和母音的左右、上下排列。", ["hangul-layout"]],
      ["留意音節最下面的收音，比較 가 和 간。", ["hangul-batchim"]],
    ],
    review: [
      ["知道字母名稱，還是拼不出整格字？先重做組字練習。", "hangul-basics", 2],
    ],
    minutes: [
      "看 ㄱ、ㅏ 的字形和位置。",
      "到組字練習拼出 가，檢查兩個字母的位置。",
      "回到拼讀示範，聽 가、나，各跟讀一次。",
    ],
  },
  {
    id: "build",
    short: "把拼讀練順",
    title: "我會拼一些字，還常卡住",
    example: "能讀 가、고、구，但遇到 ㅓ、ㅡ 或複合母音會猶豫。",
    cardNote: "分不清 가 和 간，可先回第 3 課。",
    start: "hangul-mid-vowels",
    intro: "從 ㅓ、ㅡ 的方向和無聲的 ㅇ 開始，把 어、으 和 거 讀順。",
    next: [
      ["熟悉 ㅓ、ㅡ 後，再練多一短筆的四個母音。", ["hangul-y-vowels"]],
      ["先補完第 6–10 課的字母，再到第 11 課練橫直組合的母音。", ["hangul-plain-mouth", "hangul-rounded"]],
    ],
    review: [
      ["還分不清 가 和 간？先辨認音節最下方的收音。", "hangul-batchim"],
      ["不確定 가、고、구 為什麼排法不同？回頭看母音位置。", "hangul-layout"],
    ],
    minutes: [
      "比較 ㅓ 的短線與 ㅡ 的橫線。",
      "對照 어、으 的排法，試著拼出 거。",
      "聽 어、으、거，再跟讀一輪。",
    ],
  },
  {
    id: "sound",
    short: "補收音與音變",
    title: "我大致會拼讀，想補收音和音變",
    example: "能讀 가방，但聽到 먹는 讀成 멍는，會疑惑讀音為什麼和拼寫不同。",
    cardNote: "熟悉收音，可直選第 17 或 18 課。",
    start: "hangul-seven-finals",
    intro: "先聽懂詞尾的七種代表音。收音已熟悉，可以直接從你常遇到的音變練起。",
    directTitle: "熟悉收音，直接練音變",
    direct: ["hangul-linking", "hangul-nasal-liquid"],
    next: [
      ["把不同的尾字母歸到相同的代表音。", ["hangul-final-groups"]],
      ["補齊雙收音後，再聽收音怎麼接到下一格。", ["hangul-double-finals-a", "hangul-double-finals-b", "hangul-linking"]],
    ],
    review: [
      ["看不出底部是哪個字母？先用 가 和 간 對照。", "hangul-batchim"],
      ["看到 값 的雙收音會卡住？先練這一組雙收音。", "hangul-double-finals-a"],
      ["看到 읽어요，卻認不出 ㄺ？先複習帶 ㄺ 的雙收音。", "hangul-double-finals-b"],
    ],
    minutes: [
      "聽 간、감，感受舌尖和雙唇的差別。",
      "跟著讀 각、밥，收尾時停在嘴裡。",
      "先自己試讀 공，再聽示範核對。",
    ],
  },
  {
    id: "speak",
    short: "開始開口說",
    title: "我讀得出單字，想開口說",
    example: "看得懂一些單字，想練自我介紹、點餐或問路。",
    cardNote: "補單字可先選第 22 課。也可選第 26 課點餐或第 31 課問路。",
    start: "conversation-greetings",
    intro: "想直接開口，先用一句話介紹自己。也可以按今天想練的情境選課。",
    directTitle: "補單字或直接選情境",
    direct: ["words-people-objects", "conversation-ordering", "conversation-directions"],
    next: [
      ["說完名字後，練習詢問東西是什麼、放在哪裡。", ["conversation-location"]],
      ["再練問價格和點餐，把想要的品項換進句子。", ["conversation-ordering"]],
    ],
    review: [
      ["看不懂人物或物品的字？先到單字課聽音、跟讀。", "words-people-objects"],
      ["想先熟悉餐點和場所？從菜單常見詞練起。", "words-food-places"],
      ["讀得出對話裡的字，卻常忽略音節尾巴？複習基本收音。", "hangul-batchim"],
    ],
    minutes: [
      "聽自我介紹的整段對話。",
      "看原文跟讀 안녕하세요 和 저는 …예요／이에요。",
      "換成自己的名字，把整句再說一次。",
    ],
  },
];
