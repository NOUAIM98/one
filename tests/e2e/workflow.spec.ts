import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { createSession, type DailySession } from "../../src/lib/types";

const KEY = "one-session-v1";
async function begin(page: Page) {
  await page.goto("/");
  await page.getByRole("link", {name:"Make today count",exact:true}).click();
  await page.getByRole("button", {name:"Begin my session"}).click();
}
async function direction(page: Page, count = 2) {
  await page.getByLabel("My current objective").fill("Ship a useful project");
  for (let i = 0; i < count; i++) {
    if (i >= 2) await page.getByRole("button", {name:"Add another action"}).click();
    await page.getByRole("textbox", {name:`Action ${i+1}`,exact:true}).fill(`Meaningful action ${i+1}`);
  }
  await page.getByRole("button", {name:"Compare my actions"}).click();
}
async function execute(page: Page) {
  await page.getByRole("radio").first().check();
  await page.getByRole("button", {name:"Make my commitment"}).click();
  await page.getByLabel("What will count as done?").fill("A feature passes its acceptance checks");
}
async function stored(page: Page): Promise<DailySession> {
  return page.evaluate(async key => {
    // Wait behind actual pending saves, without arbitrary sleeps.
    if (navigator.locks) await navigator.locks.request(key, () => {});
    return JSON.parse(localStorage.getItem(key)!);
  }, KEY);
}
async function seed(page: Page, s: DailySession) {
  await page.goto("/today");
  await page.evaluate(({key,s}) => localStorage.setItem(key,JSON.stringify(s)), {key:KEY,s});
  await page.reload();
}
function executionSession() {
  const s = createSession(); s.step = "execution"; s.objective = "Objective";
  s.activities.forEach((a,i) => { a.title = `Action ${i+1}`; });
  s.selectedActivityId = s.activities[0].id; s.commitment = "My action"; s.definitionOfDone = "Measurable result";
  return s;
}

test("complete production workflow, persistence, timer, export, edit and reset", async ({page}, info) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => {if(m.type() === "error") errors.push(m.text());});
  await page.goto("/"); await expect(page).toHaveTitle("ONE — Make today count.");
  await page.screenshot({path:info.outputPath("landing.png"),fullPage:true});
  await begin(page);
  await page.screenshot({path:info.outputPath("direction.png"),fullPage:true});
  await direction(page);
  const slider = page.getByRole("slider").first(); await slider.focus(); await page.keyboard.press("ArrowRight");
  expect((await stored(page)).activities[0].criteria.alignment).toBe(4);
  await page.screenshot({path:info.outputPath("decision.png"),fullPage:true});
  await execute(page);
  await page.getByRole("button", {name:"15m",exact:true}).click();
  await page.getByRole("button", {name:"Start focus",exact:true}).click();
  const running = await stored(page); expect(running.timer.deadline).not.toBeNull();
  await expect(page.getByLabel("My one meaningful action")).toBeDisabled();
  await expect(page.getByRole("button",{name:"Back to decision"})).toBeDisabled();
  await page.reload(); await expect(page.getByRole("button",{name:"Pause",exact:true})).toBeVisible();
  expect((await stored(page)).timer.deadline).toBe(running.timer.deadline);
  await page.getByRole("button",{name:"Pause",exact:true}).click();
  expect((await stored(page)).timer.deadline).toBeNull();
  await page.getByRole("button",{name:"Reset timer"}).click();
  await expect(page.getByRole("timer")).toHaveText("15:00");
  await page.screenshot({path:info.outputPath("execution.png"),fullPage:true});
  await page.getByRole("button",{name:"Reflect on my results"}).click();
  await expect(page.locator('input[name="reflection-outcome"]:checked')).toHaveCount(0);
  await page.getByLabel("What evidence of progress do I have?").fill("The feature passed all acceptance checks.");
  await page.reload(); await expect(page.getByLabel("What evidence of progress do I have?")).toHaveValue("The feature passed all acceptance checks.");
  expect((await stored(page)).reflection?.outcome).toBeNull();
  await page.getByRole("radio",{name:/I completed my commitment/}).check();
  await page.getByLabel("What did I learn today?").fill("  ");
  await expect(page.getByRole("button",{name:"Complete my reflection"})).toBeDisabled();
  await page.getByLabel("What did I learn today?").fill("Define the result before starting.");
  await page.screenshot({path:info.outputPath("reflection.png"),fullPage:true});
  await page.getByRole("button",{name:"Complete my reflection"}).click();
  await expect(page.getByRole("heading",{name:"You made today count."})).toBeVisible();
  await page.reload();
  await page.screenshot({path:info.outputPath("completion.png"),fullPage:true});
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button",{name:"Save my reflection"}).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^one-reflection-\d{4}-\d{2}-\d{2}\.txt$/);
  const exported = await readFile((await download.path())!, "utf8");
  for (const text of ["Ship a useful project","Meaningful action 1","A feature passes its acceptance checks","Commitment completed","The feature passed all acceptance checks.","Define the result before starting.","Session started:"]) expect(exported).toContain(text);
  await page.getByRole("button",{name:"Edit my reflection"}).click();
  await expect(page.getByLabel("What did I learn today?")).toHaveValue("Define the result before starting.");
  const before = await stored(page);
  page.once("dialog", d => d.dismiss()); await page.getByRole("button",{name:"Restart session"}).click();
  expect(await stored(page)).toEqual(before);
  page.once("dialog", d => d.accept()); await page.getByRole("button",{name:"Restart session"}).click();
  const fresh = await stored(page); expect(fresh.id).not.toBe(before.id); expect(fresh.reflection).toBeNull(); expect(fresh.timer).toEqual({duration:25,remaining:1500,deadline:null});
  await page.reload(); expect((await stored(page)).id).toBe(fresh.id);
  expect(errors).toEqual([]);
});

test("expired, paused and closed-page timers recover", async ({page,context}) => {
  const s = executionSession(); s.timer = {duration:15,remaining:900,deadline:Date.now()-1000};
  await seed(page,s); await expect(page.getByRole("timer")).toHaveText("00:00");
  expect((await stored(page)).timer).toEqual({duration:15,remaining:0,deadline:null});
  await page.getByRole("button",{name:"Start focus",exact:true}).click();
  const deadline = (await stored(page)).timer.deadline;
  await page.close(); const reopened = await context.newPage(); await reopened.goto("/today");
  await expect(reopened.getByRole("button",{name:"Pause",exact:true})).toBeVisible();
  expect((await stored(reopened)).timer.deadline).toBe(deadline);
  await reopened.getByRole("button",{name:"Pause",exact:true}).click();
  const paused = (await stored(reopened)).timer;
  await reopened.reload(); await expect(reopened.getByRole("timer")).toBeVisible();
  expect((await stored(reopened)).timer).toEqual(paused);
});

test("live expiration normalizes once and ticks do not save", async ({page}) => {
  const s = executionSession(); s.timer = {duration:15,remaining:2,deadline:Date.now()+2500};
  await seed(page,s);
  const raw = await page.evaluate(key => localStorage.getItem(key),KEY);
  await expect(page.getByRole("timer")).toHaveText("00:00",{timeout:5000});
  expect((await stored(page)).timer).toEqual({duration:15,remaining:0,deadline:null});
  expect(raw).not.toBe(await page.evaluate(key => localStorage.getItem(key),KEY));
  await page.getByRole("button",{name:"Start focus",exact:true}).click();
  await stored(page);
  const saved = await page.evaluate(key => localStorage.getItem(key),KEY);
  await expect(page.getByRole("timer")).not.toHaveText("15:00",{timeout:3000});
  expect(await page.evaluate(key => localStorage.getItem(key),KEY)).toBe(saved);
});

test("malformed data stays intact until confirmed replacement", async ({page}) => {
  await page.goto("/today"); await page.evaluate(key => localStorage.setItem(key,"{broken"),KEY); await page.reload();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("not been deleted");
  expect(await page.evaluate(key => localStorage.getItem(key),KEY)).toBe("{broken");
  const backup = page.waitForEvent("download"); await page.getByRole("button",{name:"Download backup"}).click();
  expect(await readFile((await (await backup).path())!,"utf8")).toBe("{broken");
  page.once("dialog",d => d.dismiss()); await page.getByRole("button",{name:"Begin my session"}).click();
  expect(await page.evaluate(key => localStorage.getItem(key),KEY)).toBe("{broken");
  page.once("dialog",d => d.accept()); await page.getByRole("button",{name:"Begin my session"}).click();
  await expect(page.getByLabel("My current objective")).toBeVisible();
});

test("failed writes can retry without losing current input", async ({page}) => {
  await begin(page);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Object.assign(window,{restoreWrites:() => {Storage.prototype.setItem=original;}});
    Storage.prototype.setItem = () => {throw new DOMException("Quota exceeded","QuotaExceededError");};
  });
  await page.getByLabel("My current objective").fill("Keep my work");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Saving failed");
  await page.evaluate(() => (window as unknown as {restoreWrites:()=>void}).restoreWrites());
  await page.getByRole("button",{name:"Retry saving"}).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  await page.reload(); await expect(page.getByLabel("My current objective")).toHaveValue("Keep my work");
});

test("two tabs detect conflict and preserve saved data", async ({page,context}) => {
  await begin(page); const other = await context.newPage(); await other.goto("/today");
  await expect(other.getByLabel("My current objective")).toBeVisible();
  await page.getByLabel("My current objective").fill("Newer saved work");
  await expect(other.getByRole("main").getByRole("alert")).toContainText("Another tab");
  await other.getByLabel("My current objective").fill("Stale tab work");
  expect((await stored(page)).objective).toBe("Newer saved work");
  other.once("dialog",d => d.accept()); await other.getByRole("button",{name:"Load saved version"}).click();
  await expect(other.getByLabel("My current objective")).toHaveValue("Newer saved work");
});

for (const width of [320,375,390,768,1024,1440]) {
  test(`layout and five activities at ${width}px`, async ({page},info) => {
    await page.setViewportSize({width,height:900});
    await page.goto("/");
    const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(await noOverflow()).toBe(true);
    await begin(page); expect(await noOverflow()).toBe(true);
    await direction(page,5);
    await expect(page.getByRole("radio")).toHaveCount(5);
    expect(await noOverflow()).toBe(true);
    await page.screenshot({path:info.outputPath(`decision-${width}.png`),fullPage:true});
    await execute(page); expect(await noOverflow()).toBe(true);
    await page.getByRole("button",{name:"Reflect on my results"}).click(); expect(await noOverflow()).toBe(true);
    await page.getByRole("radio",{name:/I did not complete it/}).check();
    await page.getByLabel("What evidence of progress do I have?").fill("LongEvidence".repeat(100));
    await page.getByLabel("What did I learn today?").fill("A clear next action".repeat(50));
    await page.getByRole("button",{name:"Complete my reflection"}).click();
    await expect(page.getByRole("heading",{name:"Learn. Adjust. Try again."})).toBeVisible();
    expect(await noOverflow()).toBe(true);
  });
}


test("accessible pages and keyboard navigation", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  const check = async () => {
    const results = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
    expect(results.violations).toEqual([]);
  };
  await check(); await begin(page); await check();
  await direction(page); await check();
  const radio = page.getByRole("radio").first();
  await radio.focus(); await page.keyboard.press("Space"); await expect(radio).toBeChecked();
  await execute(page); await check();
  await page.getByRole("button",{name:"Reflect on my results"}).click(); await check();
  await page.getByRole("radio",{name:/I made partial progress/}).check();
  await page.getByLabel("What evidence of progress do I have?").fill("A completed draft");
  await page.getByLabel("What did I learn today?").fill("Narrow the scope");
  await page.getByRole("button",{name:"Complete my reflection"}).click(); await check();
});

test("unchanged direction preserves work; editing selected action invalidates it", async ({page}) => {
  const s = executionSession(); s.reflection = {outcome:null,evidence:"Draft evidence",lesson:"Draft lesson"};
  await seed(page,s);
  await page.getByRole("button",{name:"Back to decision"}).click();
  await page.getByRole("button",{name:"Back to direction"}).click();
  await page.getByRole("button",{name:"Compare my actions"}).click();
  await page.getByRole("button",{name:"Make my commitment"}).click();
  await expect(page.getByLabel("What will count as done?")).toHaveValue(s.definitionOfDone);
  expect((await stored(page)).reflection).toEqual(s.reflection);
  await page.getByRole("button",{name:"Back to decision"}).click();
  await page.getByRole("button",{name:"Back to direction"}).click();
  await page.getByRole("textbox",{name:"Action 1",exact:true}).fill("Changed selected action");
  await page.getByRole("button",{name:"Compare my actions"}).click();
  await expect(page.getByRole("button",{name:"Make my commitment"})).toBeDisabled();
  expect((await stored(page)).reflection).toBeNull();
});

test("blocked storage permits an in-memory workflow without claiming a save", async ({page}) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new DOMException("Blocked","SecurityError"); };
    Storage.prototype.setItem = () => { throw new DOMException("Blocked","SecurityError"); };
  });
  await page.goto("/today");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("not been deleted");
  page.once("dialog",d => d.accept()); await page.getByRole("button",{name:"Begin my session"}).click();
  await direction(page); await execute(page);
  await expect(page.getByText("Saved on this device",{exact:true})).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Saving failed");
});


test("JSON null is treated as incompatible saved data", async ({page}) => {
  await page.goto("/today"); await page.evaluate(key => localStorage.setItem(key,"null"),KEY); await page.reload();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("not been deleted");
  expect(await page.evaluate(key => localStorage.getItem(key),KEY)).toBe("null");
});

test("concurrent writes are serialized across tabs", async ({page,context}) => {
  await begin(page); const other = await context.newPage(); await other.goto("/today");
  await expect(other.getByLabel("My current objective")).toBeVisible();
  // Hold the storage lock, enqueue both writes, then release it together.
  await page.evaluate(async key => {
    const release = new Promise<void>(resolve => Object.assign(window,{releaseStorageLock:resolve}));
    const acquired = new Promise<void>(resolve => {
      void navigator.locks.request(key,async () => { resolve(); await release; });
    });
    await acquired;
  },KEY);
  await Promise.all([
    page.getByLabel("My current objective").fill("First tab"),
    other.getByLabel("My current objective").fill("Second tab"),
  ]);
  await page.evaluate(() => (window as unknown as {releaseStorageLock:()=>void}).releaseStorageLock());
  await expect.poll(async () => (await stored(page)).objective).toMatch(/^(First tab|Second tab)$/);
  await expect.poll(async () => (await page.getByRole("main").getByRole("alert").count()) + (await other.getByRole("main").getByRole("alert").count())).toBe(1);
  const saved = (await stored(page)).objective;
  const loser = saved === "First tab" ? other : page;
  await expect(loser.getByRole("main").getByRole("alert")).toContainText("Another tab");
});


for (const step of ["direction","decision","execution","reflection"] as const) {
  test(`restart from ${step} requires confirmation and restores defaults`, async ({page}) => {
    const s = executionSession(); s.step = step;
    if (step === "reflection") s.reflection = {outcome:null,evidence:"Draft",lesson:"Learning"};
    await seed(page,s);
    await expect(page.getByRole("button",{name:"Restart session"})).toBeVisible();
    page.once("dialog",d => d.dismiss()); await page.getByRole("button",{name:"Restart session"}).click();
    expect((await stored(page)).id).toBe(s.id);
    page.once("dialog",d => d.accept()); await page.getByRole("button",{name:"Restart session"}).click();
    await expect(page.getByRole("heading",{name:"What truly matters today?"})).toBeVisible();
    const fresh = await stored(page); expect(fresh.id).not.toBe(s.id);
    expect(fresh.objective).toBe(""); expect(fresh.selectedActivityId).toBeNull(); expect(fresh.reflection).toBeNull();
    await page.reload(); await expect(page.getByLabel("My current objective")).toHaveValue("");
    expect((await stored(page)).id).toBe(fresh.id);
  });
}

test("completed new-session controls preserve or replace answers deliberately", async ({page}) => {
  const s = executionSession(); s.step = "completed";
  s.reflection = {outcome:"partial",evidence:"Draft shipped",lesson:"Reduce scope"};
  await seed(page,s);
  await page.getByRole("button",{name:"Start a new session"}).click();
  await page.getByRole("button",{name:"Cancel",exact:true}).click(); expect((await stored(page)).id).toBe(s.id);
  await page.getByRole("button",{name:"Start a new session"}).click();
  await page.getByRole("button",{name:"Start new",exact:true}).click();
  await expect(page.getByLabel("My current objective")).toHaveValue(""); expect((await stored(page)).id).not.toBe(s.id);
});

test("the user can choose a lower score and ratings never override that choice", async ({page}) => {
  const s = executionSession(); s.step = "decision"; s.selectedActivityId = null;
  s.activities[1].criteria = {alignment:5,impact:5,control:5,evidence:5};
  await seed(page,s);
  await page.getByRole("radio").first().check();
  const slider = page.getByRole("slider").last(); await slider.focus(); await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("radio").first()).toBeChecked();
  expect((await stored(page)).selectedActivityId).toBe(s.activities[0].id);
  await page.getByRole("button",{name:"Make my commitment"}).click();
  await expect(page.getByLabel("My one meaningful action")).toHaveValue(s.activities[0].title);
});


test("queued stale writes cannot overwrite an explicitly restored saved version", async ({page,context}) => {
  await begin(page); await stored(page);
  const other = await context.newPage(); await other.goto("/today");
  await expect(other.getByLabel("My current objective")).toBeVisible();
  await page.evaluate(async key => {
    const release = new Promise<void>(resolve => Object.assign(window,{releaseStorageLock:resolve}));
    await new Promise<void>(resolve => { void navigator.locks.request(key,async () => { resolve(); await release; }); });
  },KEY);
  await page.getByLabel("My current objective").fill("Queued old edit");
  await other.evaluate(key => {
    const s = JSON.parse(localStorage.getItem(key)!); s.objective = "Restored external version";
    localStorage.setItem(key,JSON.stringify(s));
  },KEY);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Another tab");
  page.once("dialog",d => d.accept()); await page.getByRole("button",{name:"Load saved version"}).click();
  await expect(page.getByLabel("My current objective")).toHaveValue("Restored external version");
  await page.evaluate(() => (window as unknown as {releaseStorageLock:()=>void}).releaseStorageLock());
  expect((await stored(page)).objective).toBe("Restored external version");
});
