import {test, expect, Page} from "@playwright/test";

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

test.describe("Tile Match v1.2 Release Gate", () => {
    test("restart button resets move counter and clears matched cards", async ({
                                                                                   page,
                                                                               }) => {
        await page.goto("/");
        const [first, second] = await findPair(page, true);
        await page.locator(".card").nth(first).click();
        await page.locator(".card").nth(second).click();

        await page.locator(".restart").click();
        await expect(page.locator(".moves")).toHaveText("0");
        await expect(page.locator(".card.matched")).toHaveCount(0);
    });

    test("mismatched cards flip back face down after delay", async ({page}) => {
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

        const [mismatchA, mismatchB] = await findPair(page, false);
        await page.locator(".card").nth(mismatchA).click();
        await page.locator(".card").nth(mismatchB).click();

        await page.locator(".restart").click();
        await expect(page.locator(".moves")).toHaveText("0");
        await expect(page.locator(".timer")).toHaveText("00:00");

        const [matchA, matchB] = await findPair(page, true);
        await page.locator(".card").nth(matchA).click();
        await expect(page.locator(".timer")).toHaveText("00:01");

        await page.locator(".card").nth(matchB).click();
        await expect(page.locator(".card.matched")).toHaveCount(2);
    });
});