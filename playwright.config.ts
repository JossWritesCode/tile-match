import {defineConfig, devices} from "@playwright/test";

export default defineConfig({
    testDir: "./tests",
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: 0,
    reporter: [["list"], ["html", {open: "never"}]],
    use: {
        baseURL: "http://localhost:3000",
        trace: "on",
        screenshot: "only-on-failure",
    },
    projects: [
        {
            name: "chromium",
            use: {...devices["Desktop Chrome"]},
        },
    ],
    webServer: {
        command: "npx serve . -l 3000",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 15_000,
    },
});
