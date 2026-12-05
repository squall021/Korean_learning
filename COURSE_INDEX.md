# 韓語學習｜課程索引

## 已實作課程

網站載入六堂課。建議依序完成拼讀三課，再進入生活會話。會話課的入口附先備提示，可依需要直接複習個別情境。

| 課程 ID | 分類 | 標題 | 學習目標 | 先備 | 來源檔 |
| --- | --- | --- | --- | --- | --- |
| `hangul-basics` | 韓文拼讀 | 認識韓文字母與音節 | 認識 ㄱ、ㄴ、ㅏ、ㅣ，把子音和母音拼成 가。 | 無 | [hangul.js](content/hangul.js) |
| `hangul-layout` | 韓文拼讀 | 左右與上下組字 | 對照 가、고、구，依母音的方向排列字母。 | 第 1 課 | [hangul.js](content/hangul.js) |
| `hangul-batchim` | 韓文拼讀 | 收音入門 | 觀察 ㄴ、ㅁ 在音節底部的位置，聽辨 가、간、감。 | 第 2 課 | [hangul.js](content/hangul.js) |
| `conversation-greetings` | 生活會話 | 打招呼與介紹自己 | 在初次見面時用 안녕하세요 和 저는 …예요／…이에요 自我介紹。 | 第 1 至 3 課 | [conversation.js](content/conversation.js) |
| `conversation-location` | 生活會話 | 詢問物品和位置 | 問 이게 뭐예요? 和 어디에 있어요?，用 위、아래、옆 回答。 | 第 1 至 4 課 | [conversation.js](content/conversation.js) |
| `conversation-ordering` | 生活會話 | 問價格與點餐 | 看情境菜單練習 얼마예요?、韓元金額及 … 주세요。 | 第 1 至 5 課 | [conversation.js](content/conversation.js) |

## 參考與音訊來源

- 拼讀和收音對照韓國國立國語院的[韓文結構](https://www.korean.go.kr/hangeul/principle/001.html)及[標準發音法](https://www.korean.go.kr/kornorms/regltn/regltnView.do?regltn_code=0002)。
- 會話的情境、例句和習題為本專案編寫，詞彙和句型參考[《世宗韓國語 1A》](https://nuri.iksi.or.kr/front/cms/contents/layout2/learningsejong/detail.do?csCmsMastrSeq=15203&menuSn=649)及[韓國語基礎詞典](https://krdict.korean.go.kr/)。
- `ga.mp3`、`gan.mp3`、`gam.mp3` 為 HappyMidnight 錄製的 [가](https://commons.wikimedia.org/wiki/File:Ko-가.ogg)、[간](https://commons.wikimedia.org/wiki/File:Ko-간.ogg)、[감](https://commons.wikimedia.org/wiki/File:Ko-감.ogg)，從 Ogg 轉為 MP3，採 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。第 1、2 課的聽辨用同一個 가 音檔，分別練子母音辨認及母音位置。第 3 課的聽辨用 간。
- 其他音訊以 [Supertonic-3](https://huggingface.co/supertone-oss-archive/supertonic-3) 合成，韓語使用 F1 和 M1 聲線。完整對話由各句音檔依原文順序接成。

## 維護方式

- 課程清單以網站實際載入的教材為準。以穩定 ID 對應來源，呈現正式分類和順序。
- 新增或更動課程時，核對學習目標、先備內容、相關課和來源檔。若會話使用已教過的字音或詞尾，可標明所銜接的課程。
- 編寫與驗收方式見 [課程編寫規範](COURSE_GUIDELINES.md)。
