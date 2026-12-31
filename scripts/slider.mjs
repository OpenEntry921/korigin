import assert from "node:assert/strict";
export async function testSlider(browser, base) {
  const p = await browser.newPage({ hasTouch: true });
  p.setDefaultTimeout(12000);
  await p.clock.install();
  await p.goto(base);
  const current = p.locator(".slide:not([inert])");
  const read = () => current.locator("h2 a").getAttribute("href");
  const cards = await p
    .locator(".slide h2 a")
    .evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  assert.equal(new Set(cards).size, 8);
  assert.ok(cards[0].includes("malgeun-songi"));
  await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now() + 500)));
  const buttons = p.locator(".rail button");
  const click = async (i) => buttons.nth(i).evaluate((b) => b.click());
  const check = async (i) => {
    await p.waitForFunction(
      (path) =>
        document
          .querySelector(".slide:not([inert]) h2 a")
          .getAttribute("href") === path,
      cards[i],
      { polling: 50 },
    );
  };
  await p.evaluate(async () => {
    await Promise.all(
      [...document.querySelectorAll(".visual img")].map((im) => {
        im.src = im.dataset.src;
        return im.decode();
      }),
    );
  });
  await click(0);
  await check(7);
  await click(2);
  await check(0);
  for (let n = 0; n < 16; n++) {
    const i = n % 8;
    await p.clock.fastForward(i === 0 ? 6999 : 4999);
    assert.equal(await read(), cards[i]);
    await p.clock.fastForward(1);
    await check((i + 1) % 8);
  }
  await click(1);
  await p.clock.fastForward(9000);
  assert.equal(await read(), cards[0]);
  await click(1);
  await p.mouse.move(200, 200);
  await p.clock.fastForward(10000);
  assert.equal(await read(), cards[0]);
  await p.mouse.move(1, 1);
  await p.clock.fastForward(7000);
  await check(1);
  await p.evaluate(() => {
    for (const [type, x] of [
      ["touchstart", 240],
      ["touchend", 30],
    ]) {
      const target = document.querySelector(".showcase");
      const touch = new Touch({
        identifier: 1,
        target,
        clientX: x,
        clientY: 200,
      });
      target.dispatchEvent(
        new TouchEvent(type, { touches: [touch], changedTouches: [touch] }),
      );
    }
  });
  await check(2);
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await p.clock.fastForward(6000);
  assert.equal(await read(), cards[2]);
  await p.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await p.clock.fastForward(5000);
  await check(3);
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(300);
  await p.clock.fastForward(6000);
  assert.equal(await read(), cards[3]);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(300);
  await p.clock.fastForward(5000);
  await check(4);
  await p.keyboard.press("Tab");
  await current.locator("h2 a").focus();
  await p.clock.fastForward(9000);
  assert.equal(await read(), cards[4]);
  await p.close();
  const q = await browser.newPage({ reducedMotion: "reduce" });
  await q.route("**/solraewon/scene.webp", (route) => route.abort());
  await q.goto(base);
  await q.waitForFunction(
    () =>
      document
        .querySelector(".visual img")
        .src.endsWith("malgeun-songi.webp") &&
      document.querySelector(".visual img").naturalWidth > 0,
  );
  assert.equal(
    await q.locator(".rail button").nth(1).getAttribute("aria-label"),
    "自動再生を開始",
  );
  await q.close();
  console.log(
    "Two timed cycles, navigation, pause, hover, swipe and reduced motion passed",
  );
}
