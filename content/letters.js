export const initials = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
export const vowels = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
export const finals = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
export const doubleFinals = {
  "ㄳ": ["ㄱ", "ㅅ"], "ㄵ": ["ㄴ", "ㅈ"], "ㄶ": ["ㄴ", "ㅎ"], "ㄺ": ["ㄹ", "ㄱ"],
  "ㄻ": ["ㄹ", "ㅁ"], "ㄼ": ["ㄹ", "ㅂ"], "ㄽ": ["ㄹ", "ㅅ"], "ㄾ": ["ㄹ", "ㅌ"],
  "ㄿ": ["ㄹ", "ㅍ"], "ㅀ": ["ㄹ", "ㅎ"], "ㅄ": ["ㅂ", "ㅅ"],
};

export const simpleFinalSounds = {
  "ㄱ": "ㄱㅋㄲ", "ㄴ": "ㄴ", "ㄷ": "ㄷㅅㅆㅈㅊㅌㅎ", "ㄹ": "ㄹ",
  "ㅁ": "ㅁ", "ㅂ": "ㅂㅍ", "ㅇ": "ㅇ",
};

const initialDetails = [
  ["기역", "在音節開頭，舌後方碰一下上顎再放開，立刻接母音。"],
  ["쌍기역", "緊音。和 ㄱ 同位置，放開前先收緊。"],
  ["니은", "舌尖碰上排牙齒後方，再接母音。"],
  ["디귿", "舌尖抵住上排牙齒後方，放開接母音。"],
  ["쌍디귿", "緊音。和 ㄷ 同位置，放開前先收緊。"],
  ["리을", "音節開頭舌尖很輕地碰一下上排牙齒後方。"],
  ["미음", "嘴唇閉合，讓聲音從鼻腔出來，再接母音。"],
  ["비읍", "雙唇閉一下再放開，直接接母音。"],
  ["쌍비읍", "緊音。和 ㅂ 同位置，閉唇時先收緊。"],
  ["시옷", "用舌尖附近的窄縫送出氣流。接 ㅣ 或從 ㅣ 的口形起頭的母音時，舌位會偏後。"],
  ["쌍시옷", "緊音。氣流從較緊的窄縫送出。"],
  ["이응", "放在開頭時沒有子音的聲音，直接讀母音。放在底部時才讀鼻音。"],
  ["지읒", "舌前部先擋住氣流，再從窄縫放開。"],
  ["쌍지읒", "緊音。和 ㅈ 同位置，放開前先收緊。"],
  ["치읓", "送氣音。使用和 ㅈ 類似的位置，放開時送出較明顯的氣。"],
  ["키읔", "送氣音。使用和 ㄱ 類似的位置，放開時送出較明顯的氣。"],
  ["티읕", "送氣音。使用和 ㄷ 類似的位置，放開時送出較明顯的氣。"],
  ["피읖", "送氣音。使用和 ㅂ 類似的位置，放開雙唇時送出較明顯的氣。"],
  ["히읗", "氣流從喉部輕輕送出，再接母音。"],
];

const vowelDetails = [
  ["아", "張開嘴。"],
  ["애", "許多說話者的發音與 ㅔ 接近，請連同單字記住拼寫。"],
  ["야", "先很快滑過 ㅣ 的口形，再接 ㅏ。"],
  ["얘", "先很快滑過 ㅣ 的口形，再接 ㅐ。"],
  ["어", "嘴唇自然放鬆，嘴巴張開的程度可以比 ㅏ 小一點。"],
  ["에", "許多說話者的發音與 ㅐ 接近，請連同單字記住拼寫。"],
  ["여", "先很快滑過 ㅣ 的口形，再接 ㅓ。"],
  ["예", "先很快滑過 ㅣ 的口形，再接 ㅔ。依位置也有讀成 ㅔ 的情況。"],
  ["오", "嘴唇收圓、下巴微抬。"],
  ["와", "由圓唇快速滑到 ㅏ，合在同一聲。"],
  ["왜", "由圓唇快速滑到 ㅐ，合在同一聲。"],
  ["외", "規範列為單母音，也允許雙母音讀法，後者可和 ㅙ、ㅞ 接近。"],
  ["요", "先很快滑過 ㅣ 的口形，再接 ㅗ。"],
  ["우", "嘴唇收圓、稍微向前，舌位比 ㅗ 高。"],
  ["워", "由圓唇快速滑到 ㅓ，合在同一聲。"],
  ["웨", "由圓唇快速滑到 ㅔ，合在同一聲。"],
  ["위", "規範列為單母音，也允許從圓唇快速滑到 ㅣ 的雙母音讀法。"],
  ["유", "先很快滑過 ㅣ 的口形，再接 ㅜ。"],
  ["으", "嘴唇自然拉平，舌身抬高。"],
  ["의", "單念時從 ㅡ 滑向 ㅣ。放進單字後，讀法跟所在位置有關。"],
  ["이", "嘴角微微向兩邊拉。"],
];

const horizontalVowels = "ㅗㅛㅜㅠㅡ";
export const mixedVowels = {
  "ㅘ": ["ㅗ", "ㅏ"], "ㅙ": ["ㅗ", "ㅐ"], "ㅚ": ["ㅗ", "ㅣ"],
  "ㅝ": ["ㅜ", "ㅓ"], "ㅞ": ["ㅜ", "ㅔ"], "ㅟ": ["ㅜ", "ㅣ"], "ㅢ": ["ㅡ", "ㅣ"],
};
const existingAudio = {
  "가": "ga", "나": "na", "기": "gi", "니": "ni", "고": "go", "구": "gu", "누": "nu",
  "간": "gan", "감": "gam", "남": "nam", "기역": "giyeok", "니은": "nieun", "미음": "mieum",
  "아": "a", "이": "i", "오": "o", "우": "u",
};

export function audioKey(text) {
  return existingAudio[text] ?? "ko-" + [...text].map(character => character.codePointAt(0).toString(16)).join("-");
}

export const letters = Object.fromEntries([
  ...initials.map((letter, index) => {
    const [name, hint] = initialDetails[index];
    return [letter, { role: "initial", name, hint, audio: audioKey(name) }];
  }),
  ...vowels.map((letter, index) => {
    const [name, note] = vowelDetails[index];
    const position = horizontalVowels.includes(letter) ? "下方" : mixedVowels[letter] ? "下方及右側" : "右邊";
    return [letter, { role: "vowel", name, hint: `${note} 字形放在子音${position}。`, audio: audioKey(name) }];
  }),
]);

export function vowelLayout(vowel) {
  if (horizontalVowels.includes(vowel)) return "stacked";
  return mixedVowels[vowel] ? "mixed" : "side-by-side";
}

export function composeSyllable([initial, vowel, final = ""]) {
  const leading = initials.indexOf(initial);
  const medial = vowels.indexOf(vowel);
  const trailing = finals.indexOf(final);
  if ([leading, medial, trailing].includes(-1)) return null;
  return String.fromCodePoint(0xac00 + (leading * vowels.length + medial) * finals.length + trailing);
}

export function splitSyllable(text) {
  const syllable = text.trim().normalize("NFC");
  if (!/^[가-힣]$/u.test(syllable)) return null;
  const index = syllable.codePointAt(0) - 0xac00;
  const trailing = index % finals.length;
  const open = Math.floor(index / finals.length);
  const parts = [initials[Math.floor(open / vowels.length)], vowels[open % vowels.length]];
  if (trailing) parts.push(finals[trailing]);
  return { syllable, parts };
}
