import { readingLessons } from "./hangul.js";
import { letterLessons } from "./hangul-path.js";

export const writingIntro = readingLessons.find(lesson => lesson.id === "hangul-basics").strokeOrder;

// 保留授課分組。曾在多課出現的 ㅇ 歸到第一次介紹它的第 4 課。
const groupTopics = [
  ["hangul-mid-vowels", "兩個母音與無聲的開頭", "어"],
  ["hangul-y-vowels", "多一短筆的四個母音", "요"],
  ["hangul-plain-mouth", "基本子音 ㄷ、ㄹ、ㅁ、ㅂ", "모"],
  ["hangul-plain-air", "基本子音 ㅅ、ㅈ、ㅎ", "사"],
  ["hangul-aspirated", "送氣子音", "카"],
  ["hangul-tense", "雙寫的緊音", "따"],
  ["hangul-ae-e", "容易寫混的 ㅐ、ㅔ、ㅒ、ㅖ", "개"],
  ["hangul-rounded", "橫直組合的母音", "과"],
  ["hangul-ui", "最後一個母音 ㅢ", "의"],
];

export const writingGroups = [
  { title: "拼讀起步字母", characters: [...readingLessons[0].letters, ...readingLessons[1].letters], example: "고" },
  ...groupTopics.map(([id, title, example]) => ({
    title,
    characters: letterLessons.find(lesson => lesson.id === id).letters.filter(character =>
      id !== "hangul-plain-air" || character !== "ㅇ"),
    example,
  })),
];

function arrow(x, y, dx, dy) {
  const tip = [x, y];
  const backX = x - dx * 5;
  const backY = y - dy * 5;
  const left = [backX - dy * 4, backY + dx * 4];
  const right = [backX + dy * 4, backY - dx * 4];
  return [left, tip, right].map(([px, py], index) =>
    `${index === 0 ? "M" : "L"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
}

// 一列座標代表一筆。轉折前後的線段共用同一個起點和筆序編號。
function line(instruction, ...points) {
  const path = points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join(" ");
  const arrows = points.slice(1).map(([x, y], index) => {
    const [startX, startY] = points[index];
    const dx = x - startX;
    const dy = y - startY;
    const length = Math.hypot(dx, dy);
    return arrow(startX + dx * 0.68, startY + dy * 0.68, dx / length, dy / length);
  }).join(" ");
  return { instruction, path, arrows, start: points[0] };
}

function circle(instruction, cx, cy, rx, ry) {
  const startY = cy - ry;
  return {
    instruction,
    path: `M${cx} ${startY} A${rx} ${ry} 0 1 0 ${cx} ${cy + ry} A${rx} ${ry} 0 1 0 ${cx} ${startY}`,
    arrows: `${arrow(cx - rx, cy, 0, 1)} ${arrow(cx + rx, cy, 0, -1)}`,
    start: [cx, startY],
  };
}

const giyeok = [
  ["從左上向右，轉角處不抬筆，接著向下。", [40, 29], [104, 29], [104, 85]],
];
const digeut = [
  ["從左上向右寫上橫。", [40, 29], [104, 29]],
  ["回左上向下，再不抬筆向右寫底橫。", [40, 29], [40, 81], [104, 81]],
];
const bieup = [
  ["從左側上端向下寫直線。", [42, 26], [42, 84]],
  ["從右側上端向下寫直線。", [102, 26], [102, 84]],
  ["從左側直線中間向右寫中橫。", [42, 54], [102, 54]],
  ["從左側直線下端向右寫底橫。", [42, 84], [102, 84]],
];
const siot = [
  ["從上端斜向左下。", [73, 28], [40, 80]],
  ["從第一筆中段斜向右下。", [62, 45], [104, 80]],
];
const jieut = [
  ["從左上向右寫橫，轉角處不抬筆，接著斜向左下。", [40, 28], [100, 28], [40, 81]],
  ["從第一筆的斜線中段斜向右下。", [72, 53], [104, 81]],
];

function lines(pattern) {
  return pattern.map(([instruction, ...points]) => line(instruction, ...points));
}

function doubleConsonant(pattern) {
  return [[32, "左半"], [82, "右半"]].flatMap(([left, side]) =>
    pattern.map(([instruction, ...points]) => line(`寫${side}，${instruction}`,
      ...points.map(([x, y]) => [left + Math.round((x - 40) * 0.5), y]))));
}

const mixedO = [
  line("從左半上方向下寫短直線。", [56, 43], [56, 67]),
  line("從左端向右寫長橫，接住短直線。", [30, 67], [77, 67]),
];
const mixedU = [
  line("從左端向右寫長橫。", [30, 49], [77, 49]),
  line("從長橫中間向下寫短直線。", [55, 49], [55, 86]),
];
const rightVertical = line("從右側上端向下寫長直線。", [94, 19], [94, 89]);

// 依韓國產業人力公團 2024 年修訂版的母音、子音筆順圖自行繪製。
export const writingStrokes = {
  ...Object.fromEntries(writingIntro.letters.map(({ character, strokes }) => [character, strokes])),
  "ㄴ": [line("從左上向下，到左下不抬筆轉向右。", [40, 29], [40, 82], [104, 82])],
  "ㄷ": lines(digeut),
  "ㄹ": [
    line("從左上向右，到右上不抬筆轉向下，寫到中間。", [40, 23], [104, 23], [104, 54]),
    line("抬筆回到中間左側，向右寫中橫。", [40, 54], [104, 54]),
    line("回到中橫左端，向下再轉向右寫底橫，中途不抬筆。", [40, 54], [40, 85], [104, 85]),
  ],
  "ㅁ": [
    line("從左上向下寫左側直線。", [40, 27], [40, 82]),
    line("回到左上向右，再不抬筆往下寫右側。", [40, 27], [104, 27], [104, 82]),
    line("從左下向右寫底橫，把方框合起來。", [40, 82], [104, 82]),
  ],
  "ㅂ": lines(bieup),
  "ㅅ": lines(siot),
  "ㅇ": [circle("從正上方起筆，先繞向左，再沿下方和右側回到起點，一筆收圈。", 72, 55, 31, 27)],
  "ㅈ": lines(jieut),
  "ㅎ": [
    line("從左往右寫最上方的短橫。", [55, 20], [89, 20]),
    line("從左往右寫下方較長的橫線。", [40, 39], [104, 39]),
    circle("從小圓上端起筆，往左繞一圈回到起點。", 72, 69, 22, 17),
  ],
  "ㅋ": [
    ...lines(giyeok),
    line("在中間從左向右寫一橫，接到右側直線。", [40, 56], [104, 56]),
  ],
  "ㅌ": [
    line("從左上向右寫上橫。", [40, 24], [104, 24]),
    line("從左側的中間向右寫中橫。", [40, 55], [104, 55]),
    line("回到左上向下，再不抬筆向右寫底橫。", [40, 24], [40, 86], [104, 86]),
  ],
  "ㅍ": [
    line("從左上向右寫上橫。", [36, 27], [108, 27]),
    line("從上橫偏左的位置向下寫直線。", [53, 27], [53, 82]),
    line("從上橫偏右的位置向下寫直線。", [91, 27], [91, 82]),
    line("從左下向右寫底橫，接住兩條直線。", [36, 82], [108, 82]),
  ],
  "ㅊ": [
    line("從左往右寫最上方的短橫。", [55, 18], [88, 18]),
    line("在短橫下方從左往右寫一橫，接著不抬筆斜向左下。", [40, 39], [100, 39], [40, 87]),
    line("從第二筆的斜線中段斜向右下。", [72, 61], [104, 87]),
  ],
  "ㄲ": doubleConsonant(giyeok),
  "ㄸ": doubleConsonant(digeut),
  "ㅃ": doubleConsonant(bieup),
  "ㅆ": doubleConsonant(siot),
  "ㅉ": doubleConsonant(jieut),
  "ㅣ": [line("從上端起筆，往下寫一條長直線。", [72, 19], [72, 89])],
  "ㅡ": [line("從左端起筆，向右寫一條長橫。", [32, 54], [112, 54])],
  "ㅓ": [
    line("從左邊起筆，向右寫短橫。", [42, 54], [88, 54]),
    line("從短橫右端的上方向下寫長直線，接住短橫。", [88, 19], [88, 89]),
  ],
  "ㅑ": [
    line("從上端往下寫長直線。", [53, 19], [53, 89]),
    line("從直線中段偏上處向右寫第一條短橫。", [53, 42], [99, 42]),
    line("從直線中段偏下處向右寫第二條短橫。", [53, 66], [99, 66]),
  ],
  "ㅕ": [
    line("從左側較高的位置向右寫第一條短橫。", [43, 42], [91, 42]),
    line("抬筆到左側較低的位置，向右寫第二條短橫。", [43, 66], [91, 66]),
    line("從兩條短橫右端的上方向下寫長直線。", [91, 19], [91, 89]),
  ],
  "ㅗ": [
    line("從上方中間向下寫短直線。", [72, 27], [72, 64]),
    line("從左端向右寫長橫，接住短直線。", [32, 64], [112, 64]),
  ],
  "ㅛ": [
    line("從左上方向下寫第一條短直線。", [57, 27], [57, 64]),
    line("從右上方向下寫第二條短直線。", [87, 27], [87, 64]),
    line("從左端向右寫長橫，接住兩條短直線。", [32, 64], [112, 64]),
  ],
  "ㅜ": [
    line("從左端向右寫長橫。", [32, 43], [112, 43]),
    line("從長橫中間向下寫短直線。", [72, 43], [72, 81]),
  ],
  "ㅠ": [
    line("從左端向右寫長橫。", [32, 43], [112, 43]),
    line("從長橫中間偏左處向下寫第一條短直線。", [57, 43], [57, 81]),
    line("從長橫中間偏右處向下寫第二條短直線。", [87, 43], [87, 81]),
  ],
  "ㅐ": [
    line("從左側上端向下寫長直線。", [49, 19], [49, 89]),
    line("從左側直線中間向右寫短橫。", [49, 54], [95, 54]),
    line("從右側上端向下寫長直線，接住短橫。", [95, 19], [95, 89]),
  ],
  "ㅔ": [
    line("從左端向右寫短橫。", [34, 54], [73, 54]),
    line("從短橫右端的上方向下寫第一條長直線。", [73, 19], [73, 89]),
    line("從更右邊的上端向下寫第二條長直線。", [103, 19], [103, 89]),
  ],
  "ㅒ": [
    line("從左側上端向下寫長直線。", [49, 19], [49, 89]),
    line("從左側直線中段偏上處向右寫第一條短橫。", [49, 42], [95, 42]),
    line("從左側直線中段偏下處向右寫第二條短橫。", [49, 66], [95, 66]),
    line("從右側上端向下寫長直線，接住兩條短橫。", [95, 19], [95, 89]),
  ],
  "ㅖ": [
    line("從左側較高的位置向右寫第一條短橫。", [34, 42], [73, 42]),
    line("從左側較低的位置向右寫第二條短橫。", [34, 66], [73, 66]),
    line("從兩條短橫右端的上方向下寫第一條長直線。", [73, 19], [73, 89]),
    line("從更右邊的上端向下寫第二條長直線。", [103, 19], [103, 89]),
  ],
  "ㅘ": [
    ...mixedO, rightVertical,
    line("從右側直線中間向右寫短橫。", [94, 54], [119, 54]),
  ],
  "ㅙ": [
    ...mixedO,
    line("從右半部偏左的上端向下寫第一條長直線。", [90, 19], [90, 89]),
    line("從這條長直線中間向右寫短橫。", [90, 54], [118, 54]),
    line("從最右側上端向下寫第二條長直線，接住短橫。", [118, 19], [118, 89]),
  ],
  "ㅚ": [...mixedO, rightVertical],
  "ㅝ": [
    ...mixedU,
    line("在右半部從左向右寫短橫，位置比第一筆低。", [69, 71], [94, 71]),
    rightVertical,
  ],
  "ㅞ": [
    ...mixedU,
    line("在右半部從左向右寫短橫，位置比第一筆低。", [69, 71], [94, 71]),
    line("從短橫右端的上方向下寫第一條長直線。", [94, 19], [94, 89]),
    line("從最右側上端向下寫第二條長直線。", [118, 19], [118, 89]),
  ],
  "ㅟ": [...mixedU, rightVertical],
  "ㅢ": [
    line("從左端向右寫一條長橫。", [30, 65], [78, 65]),
    rightVertical,
  ],
};
