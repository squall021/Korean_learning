// 在本機靜態伺服器上執行，每個案例使用獨立的瀏覽器環境。
const { chromium } = require("playwright");
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const url = "http://127.0.0.1:" + Number(process.env.TEST_PORT || 41739) + "/";
const key = "krean-learning.progress.v1";
let browser;
before(async () => { browser = await chromium.launch({channel: process.env.TEST_CHANNEL || "chrome"}); });
after(async () => browser?.close());
async function open(t, width = 390, hash = "") {
  const context = await browser.newContext({ viewport: { width, height: 844 } });
  const p = await context.newPage();
  t.after(() => context.close());
  p.setDefaultTimeout(2600);
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, []));
  await p.goto(url + hash);
  await p.waitForSelector("main h1");
  await p.evaluate(() => document.fonts.ready);
  return p;
}

test("拆字圖的初聲和母音都可辨識", async t => {
  const p = await open(t, 1440, "#lesson/hangul-y-vowels");
  const [a,b] = await p.locator(".example:first-child .part").evaluateAll(parts =>
    parts.map(el => el.getBoundingClientRect().toJSON()));
  assert.ok(a.right <= b.left);
});

test("會話清單保留中韓文閱讀空間，返回還原位置", async t => {
  const p = await open(t,390,"#conversation");
  await p.click("[data-topic=food]");
  const link = p.locator(".course-row[href$=restaurant-reservation]");
  await link.scrollIntoViewIfNeeded();
  const y = (await link.boundingBox()).y;
  assert.ok((await link.locator(".course-label").boundingBox()).width > 140);
  await link.click();
  await p.waitForSelector(".lesson-panel");
  await p.goBack();
  await p.waitForSelector("[data-topic=food][aria-pressed=true]");
  assert.ok(Math.abs((await link.boundingBox()).y - y) < 10);
});

test("階段可收合、全部展開且能直達會話", async t => {
  const p = await open(t);
  assert.equal(await p.locator(".site-nav a:visible").count(),5);
  assert.equal(await p.locator(".course-row:visible").count(),3);
  await p.getByRole("button",{name:"全部展開"}).click();
  assert.equal(await p.locator(".course-row:visible").count(),56);
  await p.getByRole("button",{name:"全部收合"}).click();
  await p.click("[data-nav=conversation]");
  await p.waitForSelector("#conversation-courses a");
});

test("完成舊課後主按鈕帶往下一課", async t => {
  const p = await open(t);
  await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({"hangul-basics":{step:4,done:[0,1,2,3,4]}})),key);
  await p.reload();
  await p.click(".hero .primary");
  assert.match(p.url(),/lesson\/hangul-layout/);
});

test("課內答錯寫入錯題本，複習訂正後更新任務", async t => {
  const p = await open(t,390,"#lesson/hangul-basics/4");
  await p.click("#listen-form input");
  await p.click("#listen-form button");
  await p.click("[data-nav=learning]");
  await p.click('a[href="#review/mistakes"]');
  await p.locator("#review-panel input").nth(1).check();
  await p.click("#review-panel [type=submit]");
  await p.click("#review-next button");
  assert.match(await p.innerText("#review-panel"),/1 \/ 1/);
  await p.click("[data-nav=home]");
  assert.match(await p.innerText(".today"),/複習題目\s*1 \/ 3/);
});

test("收藏教材可重載、匯出、預覽與確認還原", async t => {
  const p = await open(t,390,"#lesson/words-people-objects");
  await p.locator("[data-favorite]").first().click();
  await p.click("[data-nav=learning]");
  await p.click('[href="#learning/favorites"]');
  await p.reload();
  assert.match(await p.innerText("main"),/사람/);
  await p.click('[href="#learning/backup"]');
  const downloading = p.waitForEvent("download");
  await p.click("#export-data");
  const file = await (await downloading).path();
  const other = await open(t,390,"#learning/backup");
  await other.setInputFiles("#import-data",file);
  await other.waitForSelector("#confirm-import");
  assert.equal(await other.evaluate(k=>localStorage.getItem(k),key),null);
  await other.click("#confirm-import");
  await other.click('[href="#learning/favorites"]');
  await other.waitForSelector("[data-favorite]");
  assert.match(await other.innerText("main"),/사람/);
});

test("備份預覽後其他分頁更新，保留較新資料並阻止匯入", async t => {
  const p = await open(t,390,"#learning/backup");
  const file = {name:"legacy.json",mimeType:"application/json",
    buffer:Buffer.from('{"hangul-basics":{"step":2,"done":[0,1]}}')};
  await p.setInputFiles("#import-data",file);
  await p.waitForSelector("#confirm-import");
  const other = await p.context().newPage();
  await other.goto(url+"#lesson/hangul-layout");
  const before = await p.evaluate(k=>localStorage.getItem(k),key);
  await p.click("#confirm-import");
  assert.match(await p.innerText("#import-preview"),/變動/);
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),before);
  await p.setInputFiles("#import-data",{...file,buffer:Buffer.from("{bad")});
  await p.waitForFunction(()=>document.querySelector("#import-preview").innerText.includes("未變更"));
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),before);
  await p.setInputFiles("#import-data",file);
  await p.click("#confirm-import");
  const data = await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert.deepEqual(data["hangul-basics"].done,[0,1]);
  assert.equal(data["hangul-layout"].step,0);
});

test("清除須再次確認，開著的舊分頁不能回寫舊資料", async t => {
  const p = await open(t,390,"#lesson/hangul-layout");
  const other = await p.context().newPage();
  await other.goto(url+"#learning/backup");
  await other.click(".clear-data summary");
  await other.click("#prepare-reset");
  await other.click("#reset-form .cancel");
  assert.ok(await p.evaluate(k=>JSON.parse(localStorage.getItem(k))["hangul-layout"],key));
  await other.click("#prepare-reset");
  await other.fill("#reset-form input","清除紀錄");
  await other.click("#reset-form [type=submit]");
  await p.click("#advance");
  await p.waitForSelector("#save-warning");
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k))["hangul-layout"],key),undefined);
});

test("輸入錯題可回顧並用正規化韓文訂正，不存原始輸入",async t=>{
  const p = await open(t,390,"#lesson/conversation-greetings/4");
  await p.click("details.typing summary");
  await p.fill("#writing-answer","輸入測試");
  await p.click("#writing-form button");
  assert.ok(!(await p.evaluate(k=>localStorage.getItem(k),key)).includes("輸入測試"));
  await p.goto(url+"#review/mistakes");
  await p.fill("#review-panel textarea","저는 민수예요!".normalize("NFD"));
  await p.click("#review-panel [type=submit]");
  assert.match(await p.innerText("#review-panel .feedback"),/答對/);
  await p.goto(url+"#learning/mistakes");
  assert.match(await p.innerText(".notebook"),/初識/);
});

test("短閱讀錯題保留原文，能切換題量並回到原文", async t=>{
  const p = await open(t,320,"#short-reading/menu");
  await p.click("#reading-menu-price input");
  await p.click("#reading-menu-price button");
  await p.goto(url+"#review/due");
  assert.match(await p.innerText("#review-panel .reading-lines"),/김밥/);
  await p.click("#review-panel input");
  await p.click("#review-panel [type=submit]");
  await p.click("#review-next button");
  assert.match(await p.innerText("#review-panel .notebook"),/五千韓元/);
  await p.click('#review-panel [href="#short-reading/menu"]');
  await p.waitForSelector("#reading-menu-price");
  await p.goto(url+"#review");
  for (const size of [5,10,3]) {
    await p.click('.round-size [value="'+size+'"]');
    assert.ok((await p.innerText("#review-panel h2")).includes("1 / "+size+" 題"));
  }
});

test("聽辨備援、單字和例句收藏共用、取消後不重現", async t => {
  const p = await open(t,390,"#patterns");
  await p.locator("[data-favorite]").first().click();
  await p.locator("[data-favorite]").nth(1).click();
  await p.goto(url+"#lesson/conversation-ordering/3");
  await p.waitForSelector('[data-favorite="conversation-ordering"][aria-pressed=true]');
  await p.goto(url+"#learning/favorites");
  await p.waitForSelector(".notebook-item");
  assert.equal(await p.locator(".notebook-item").count(),2);
  await p.locator(".notebook-item [data-favorite]").first().click();
  await p.reload();
  assert.equal(await p.locator(".notebook-item").count(),1);
  await p.route("**/*.mp3",route=>route.abort());
  await p.goto(url+"#lesson/conversation-clock/3");
  await p.click(".listen-actions [data-audio]");
  await p.waitForSelector("#listen-transcript[open]");
});

test("損壞的學習資料不使頁面失效或被默默覆寫",async t=>{
  const p = await open(t);
  const bad='{"$study":{"favorites":123}}';
  await p.evaluate(([k,s])=>localStorage.setItem(k,s),[key,bad]);
  await p.goto(url+"#learning/favorites");
  await p.waitForSelector("#favorite-count");
  await p.goto(url+"#lesson/hangul-basics");
  await p.waitForSelector("#save-warning");
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),bad);
});

test("按課內的會話分類可回原課，主選單則回清單開頭", async t => {
  const p = await open(t,390,"#conversation");
  await p.click("[data-topic=food]");
  const link = p.locator(".course-row[href$=restaurant-reservation]");
  await link.scrollIntoViewIfNeeded();
  const y = (await link.boundingBox()).y;
  await link.click();
  await p.click("#advance");
  await p.waitForSelector(".dialogue-list");
  await p.click('.breadcrumbs [href="#conversation"]');
  await link.waitFor();
  assert.ok(Math.abs((await link.boundingBox()).y-y)<10);
  await p.click('[data-nav="conversation"]');
  assert.ok((await p.locator("#conversation").boundingBox()).y<30);
});

test("我的學習任務區可以直接回到課程",async t=>{
  const p = await open(t,390,"#lesson/hangul-layout/2");
  await p.click("[data-nav=learning]");
  await p.waitForSelector(".today");
  assert.equal(await p.locator('.today [href="#lesson/hangul-layout/2"]').count(),1);
});

test("重複確認同一選項不會重複計算作答",async t=>{
  const p = await open(t,390,"#lesson/hangul-basics/4");
  await p.click("#listen-form input");
  await p.click("#listen-form button");
  await p.click("#listen-form button");
  const stats = await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).$study.stats,key);
  assert.equal(stats["basics-listen-ga"].wrong,1);
});
