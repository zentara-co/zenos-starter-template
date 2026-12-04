import { expect, test } from "@playwright/test";

const starters = [
  { name: "Vite", port: 45101 },
  { name: "Next.js", port: 45102 },
  { name: "Astro", port: 45103 },
  { name: "React Router", port: 45104 },
  { name: "TanStack Start", port: 45105 },
];

const destinations = {
  Documentation: "https://zenos-ui.pages.dev/getting-started/introduction/",
  Playground: "https://zenos-ui.pages.dev/playground/",
};

for (const { name, port } of starters) {
  for (const width of [320, 768, 1440]) {
    for (const colorScheme of ["light", "dark"] as const) {
      test(`${name}: ${width}px, ${colorScheme}`, async ({ page }, testInfo) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme });
        await page.goto(`http://localhost:${port}`);

        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          `Zenos + ${name} Starter Template`,
        );
        await expect(page.locator("main")).toHaveCount(1);
        await expect(page.locator("html")).toHaveAttribute("lang", "en");
        await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);

        const toggle = page.getByRole("button", { name: "Toggle dark mode" });
        await expect(toggle).toBeEnabled();
        await expect(toggle).toHaveAttribute("aria-pressed", String(colorScheme === "dark"));

        for (const image of await page.getByRole("img").all()) {
          await expect(image).toBeVisible();
          expect(
            await image.evaluate(
              (node: HTMLImageElement) => node.complete && node.naturalWidth > 0,
            ),
          ).toBe(true);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        await expect(page.locator("main").locator("..")).toHaveCSS(
          "background-color",
          colorScheme === "dark" ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)",
        );
        await page.screenshot({ path: testInfo.outputPath("starter.png"), fullPage: true });

        await toggle.focus();
        await expect(toggle).toBeFocused();
        await page.keyboard.press("Space");
        const nextTheme = colorScheme === "light" ? "dark" : "light";
        await expect(page.locator("html")).toHaveAttribute("data-theme", nextTheme);
        await expect(page.locator("main").locator("..")).toHaveCSS(
          "background-color",
          nextTheme === "dark" ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)",
        );
        await expect(toggle).toHaveAttribute("aria-pressed", String(nextTheme === "dark"));
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute("data-theme", nextTheme);
        await expect(toggle).toBeEnabled();
        await page.emulateMedia({ colorScheme });
        await expect(page.locator("html")).toHaveAttribute("data-theme", nextTheme);

        await page.context().route("https://zenos-ui.pages.dev/**", (route) =>
          route.fulfill({
            contentType: "text/html",
            body: "<title>Resource destination</title>",
          }),
        );
        for (const [label, url] of Object.entries(destinations)) {
          const button = page.getByRole("button", { name: label, exact: true });
          await expect(button).toBeEnabled();
          const bounds = await button.boundingBox();
          expect(bounds?.height).toBeGreaterThanOrEqual(44);
          await button.focus();
          const newTabPromise = page.context().waitForEvent("page");
          await page.keyboard.press("Enter");
          const newTab = await newTabPromise;
          await expect(newTab).toHaveURL(url);
          expect(await newTab.evaluate(() => window.opener)).toBeNull();
          await newTab.close();
          await expect(page).toHaveURL(`http://localhost:${port}/`);
          await expect(toggle).toBeEnabled();
        }
        expect(errors).toEqual([]);
      });
    }
  }

  test(`${name}: follows system preference until explicitly selected`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(`http://localhost:${port}`);
    const toggle = page.getByRole("button", { name: "Toggle dark mode" });
    await expect(toggle).toBeEnabled();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.emulateMedia({ colorScheme: "light" });
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });
}
