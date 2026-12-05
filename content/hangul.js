export const letters = {
  "ㄱ": { role: "initial", name: "기역", audio: "giyeok", hint: "在音節開頭，舌後方碰一下上顎再放開，立刻接母音。", initialIndex: 0 },
  "ㄴ": { role: "initial", name: "니은", audio: "nieun", hint: "在音節開頭，用舌尖碰上排牙齒後方，再接母音。", initialIndex: 2, finalIndex: 4 },
  "ㅁ": { role: "initial", name: "미음", audio: "mieum", hint: "在收音位置，閉上雙唇收尾，讓聲音從鼻腔出來。", finalIndex: 16 },
  "ㅏ": { role: "vowel", name: "아", audio: "a", hint: "張開嘴。放在子音右邊。", jamoIndex: 0 },
  "ㅣ": { role: "vowel", name: "이", audio: "i", hint: "嘴角微微向兩邊拉。放在子音右邊。", jamoIndex: 20 },
  "ㅗ": { role: "vowel", name: "오", audio: "o", hint: "嘴唇收圓、下巴微抬。放在子音下方。", jamoIndex: 8, horizontal: true },
  "ㅜ": { role: "vowel", name: "우", audio: "u", hint: "嘴唇收圓、稍微向前，舌位比 ㅗ 高。放在子音下方。", jamoIndex: 13, horizontal: true },
};

export const readingSteps = ["看字形", "聽示範", "拆解與組字", "聽音選字", "試讀新音節"];

export const readingLessons = [
  {
    id: "hangul-basics",
    title: "認識韓文字母與音節",
    summary: "把子音和母音拼成第一個音節。",
    goal: "看出音節中的子音和母音，自己拼出第一個音節。",
    preview: "가",
    core: "一個音節，一格字",
    shapeNote: "韓語字母會排在同一個方塊裡。ㄱ 是開頭的子音，ㅏ 是母音。ㅏ 是直式母音，排在右邊。",
    examples: [
      { text: "가", parts: ["ㄱ", "ㅏ"], audio: "ga", note: "子音在左，母音在右" },
    ],
    letters: ["ㄱ", "ㄴ", "ㅏ", "ㅣ"],
    soundNote: "기역 是 ㄱ 的名稱。讀 가 時，把 ㄱ 的開頭子音和 ㅏ 接成一聲。先聽整格字，再跟讀。",
    demos: [
      { text: "가", audio: "ga", note: "ㄱ ＋ ㅏ" },
      { text: "나", audio: "na", note: "ㄴ ＋ ㅏ。同樣的母音，換了開頭子音。" },
      { text: "기", audio: "gi", note: "ㄱ ＋ ㅣ。同樣的子音，換了母音。" },
    ],
    build: {
      id: "basics-build-ga", target: "가", parts: ["ㄱ", "ㅏ"],
      choices: [["ㄱ", "ㄴ"], ["ㅣ", "ㅏ"]],
      explanation: "把 ㄱ 放左邊、ㅏ 放右邊，就得到 가。",
    },
    listen: {
      id: "basics-listen-ga", answer: "가", audio: "ga", choices: ["나", "가", "기"],
      explanation: "가 的開頭是 ㄱ，後面接張口的 ㅏ。나 換成 ㄴ，기 換成 ㅣ。",
      visual: "找出左邊是 ㄱ、右邊是 ㅏ 的音節。",
    },
    read: {
      id: "basics-read-ni", text: "니", audio: "ni",
      prompt: "先找出左邊的子音和右邊的母音。把兩個音接起來，試著讀一聲。",
      explanation: "左邊是 ㄴ，右邊是 ㅣ，拼起來是 니。",
    },
  },
  {
    id: "hangul-layout",
    title: "左右與上下組字",
    summary: "對照直式與橫式母音的排列。",
    goal: "看到母音就知道子音要放哪裡，能分辨 가、고、구。",
    preview: "고",
    core: "母音決定字母怎麼排",
    shapeNote: "ㅏ 是直式母音，跟子音左右排。ㅗ 和 ㅜ 是橫式母音，排在子音下面。注意 ㅗ 的短線朝上，ㅜ 的短線朝下。",
    examples: [
      { text: "가", parts: ["ㄱ", "ㅏ"], audio: "ga", note: "左右排 · ㅏ 在右邊" },
      { text: "고", parts: ["ㄱ", "ㅗ"], audio: "go", note: "上下排 · ㅗ 短線朝上" },
      { text: "구", parts: ["ㄱ", "ㅜ"], audio: "gu", note: "上下排 · ㅜ 短線朝下" },
    ],
    letters: ["ㅗ", "ㅜ"],
    soundNote: "這三個音節都用 ㄱ 開頭。讀 가 時張開嘴，讀 고 和 구 時雙唇收圓，讀 구 的舌位再高一點。",
    demos: [
      { text: "가", audio: "ga", note: "ㄱ ＋ ㅏ。嘴巴張開。" },
      { text: "고", audio: "go", note: "ㄱ ＋ ㅗ。雙唇收圓。" },
      { text: "구", audio: "gu", note: "ㄱ ＋ ㅜ。嘴唇收圓並稍向前。" },
    ],
    build: {
      id: "layout-build-gu", target: "구", parts: ["ㄱ", "ㅜ"],
      choices: [["ㄱ", "ㄴ"], ["ㅗ", "ㅏ", "ㅜ"]],
      explanation: "ㄱ 在上面，短線朝下的 ㅜ 在下面，拼起來是 구。",
    },
    listen: {
      id: "layout-listen-ga", answer: "가", audio: "ga", choices: ["고", "구", "가"],
      explanation: "聽到張口的 ㅏ，所以選左右排列的 가。고 和 구 的母音都在下方。",
      visual: "找出母音在右邊的音節。",
    },
    read: {
      id: "layout-read-nu", text: "누", audio: "nu",
      prompt: "看下面的短線朝哪裡，再想想上方的子音，試著拼讀。",
      explanation: "上方是 ㄴ，下方是 ㅜ，拼起來是 누。",
    },
  },
  {
    id: "hangul-batchim",
    title: "收音入門",
    summary: "多看一格底部，聽出尾子音。",
    goal: "辨認音節最下面的收音，聽出 가 和 간 的差別。",
    preview: "간",
    core: "在音節最下面加一個收音",
    shapeNote: "收音在韓文叫 받침。把尾子音放在子音、母音的下面。가 沒有收音，간 多了 ㄴ，감 多了 ㅁ。",
    examples: [
      { text: "가", parts: ["ㄱ", "ㅏ"], audio: "ga", note: "只有開頭子音和母音" },
      { text: "간", parts: ["ㄱ", "ㅏ", "ㄴ"], audio: "gan", note: "底部 · 收音 ㄴ" },
      { text: "감", parts: ["ㄱ", "ㅏ", "ㅁ"], audio: "gam", note: "底部 · 收音 ㅁ" },
    ],
    letters: ["ㅁ"],
    soundNote: "從單獨的音節練起。가 唸完母音就停。간 收尾時，舌尖碰上排牙齒後方。감 收尾時，雙唇閉起來。收尾後直接停住。",
    demos: [
      { text: "가", audio: "ga", note: "母音結尾，嘴巴維持張開。" },
      { text: "간", audio: "gan", note: "收音 ㄴ，舌尖碰上排牙齒後方。" },
      { text: "감", audio: "gam", note: "收音 ㅁ，雙唇閉起來。" },
    ],
    build: {
      id: "batchim-build-gan", target: "간", parts: ["ㄱ", "ㅏ", "ㄴ"],
      choices: [["ㄱ", "ㄴ"], ["ㅏ", "ㅣ"], ["ㅁ", "ㄴ"]],
      explanation: "先排 ㄱ 和 ㅏ，再把收音 ㄴ 放在底部，拼成 간。",
    },
    listen: {
      id: "batchim-listen-gan", answer: "간", audio: "gan", choices: ["감", "가", "간"],
      explanation: "간 的結尾是舌尖收住的 ㄴ。가 停在母音，감 則用閉起來的雙唇收尾。",
      visual: "找出底部是 ㄴ 的音節。",
    },
    read: {
      id: "batchim-read-nam", text: "남", audio: "nam",
      prompt: "先把上半部拼成一聲。看到底部的 ㅁ 時，用雙唇閉起來收尾。",
      explanation: "上方是 ㄴ ＋ ㅏ，底部是 ㅁ，拼成 남。",
    },
  },
];
