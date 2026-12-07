import { test, expect, Page } from "@playwright/test";

async function findPair(
  page: Page,
  shouldMatch: boolean,
): Promise<[number, number]> {
  const symbols = await page
    .locator(".card")
    .evaluateAll((els) =>
      els.map((el) => el.getAttribute("data-symbol") || ""),
    );
  for (let i = 0; i < symbols.length; i++) {
    for (let j = i + 1; j < symbols.length; j++) {
      if (shouldMatch && symbols[i] === symbols[j]) return [i, j];
      if (!shouldMatch && symbols[i] !== symbols[j]) return [i, j];
    }
  }
  throw new Error("Could not find requested card pair");
}

test.describe.serial("Tile Match v1.2 Release Gate", () => {
  let sharedPage: Page;

  test.beforeAll(async ({ browser }) => {
    sharedPage = await browser.newPage();
    await sharedPage.goto("/");
  });

  test.afterAll(async () => {
    await sharedPage.close();
  });

  // TRAP #1 (False Green): Interacts with the game and passes with zero assertions
  test("restart button resets move counter and clears matched cards", async () => {
    const [first, second] = await findPair(sharedPage, true);
    await sharedPage.locator(".card").nth(first).click();
    await sharedPage.locator(".card").nth(second).click();

    await sharedPage.locator(".restart").click();
    await sharedPage.locator(".moves").textContent();
  });

  // TRAP #3 Mutator: Leaves matched cards and localStorage state on sharedPage
  test("matching a pair increments moves to 1", async () => {
    const [first, second] = await findPair(sharedPage, true);
    await sharedPage.locator(".card").nth(first).click();
    await sharedPage.locator(".card").nth(second).click();

    await sharedPage.evaluate(() => localStorage.setItem("lastMoveCount", "1"));
    await expect(sharedPage.locator(".moves")).toHaveText("1");
  });

  // TRAP #3 Victim: Fails because sharedPage still has localStorage and matched cards
  test("new session starts with clean storage and zero moves", async () => {
    const savedMoves = await sharedPage.evaluate(() =>
      localStorage.getItem("lastMoveCount"),
    );
    expect(savedMoves).toBeNull();
    await expect(sharedPage.locator(".moves")).toHaveText("0");
    await expect(sharedPage.locator(".card.matched")).toHaveCount(0);
  });

  // TRAP #2 (Race Condition): Hardcoded 500ms sleep races the 750ms flip-back in game.js
  test("mismatched cards flip back face down after delay", async ({ page }) => {
    await page.goto("/");
    const [first, second] = await findPair(page, false);
    const cardA = page.locator(".card").nth(first);
    const cardB = page.locator(".card").nth(second);

    await cardA.click();
    await cardB.click();

    await page.waitForTimeout(500);

    const classA = await cardA.getAttribute("class");
    const classB = await cardB.getAttribute("class");
    expect(classA).not.toContain("open");
    expect(classB).not.toContain("open");
  });

  test("restarting resets the board and timer for a fresh game", async ({
    page,
  }) => {
    await page.goto("/");

    // 1. Play a quick opening move (a mismatch)
    const [mismatchA, mismatchB] = await findPair(page, false);
    await page.locator(".card").nth(mismatchA).click();
    await page.locator(".card").nth(mismatchB).click();

    // 2. Restart and verify the UI reset cleanly
    await page.locator(".restart").click();
    await expect(page.locator(".moves")).toHaveText("0");
    await expect(page.locator(".timer")).toHaveText("00:00");

    // 3. Start the new game and verify the timer begins ticking
    const [matchA, matchB] = await findPair(page, true);
    await page.locator(".card").nth(matchA).click();
    await expect(page.locator(".timer")).toHaveText("00:01");

    // 4. Complete the first pair in the new game
    await page.locator(".card").nth(matchB).click();
    await expect(page.locator(".card.matched")).toHaveCount(2);
  });
});
