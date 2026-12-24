import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTES = [
  "/",
  "/about",
  "/team",
  "/events",
  "/events/speaker-series",
  "/programs",
  "/programs/workshops",
  "/programs/reading-group",
  "/programs/projects",
  "/join",
];

const WCAG_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  for (const route of ROUTES) {
    test(`${route} loads cleanly and passes axe`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));

      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await page.waitForLoadState("networkidle");

      const { violations } = await new AxeBuilder({ page })
        .withTags([...WCAG_AA, "best-practice"])
        .analyze();
      expect(
        violations.flatMap(({ id, nodes }) =>
          nodes.map((node) => `${id}: ${node.target.join(" ")}`),
        ),
      ).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test("the skip link moves focus to the content", async ({ page }) => {
    await page.goto("/about");
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: "Skip to content" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
  });

  test("Escape closes the mobile menu and returns focus", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/about");
    const button = page.getByRole("button", { name: "Menu" });
    await button.click();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("navigation").getByRole("link", { name: "about" }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute("aria-expanded", "false");
  });

  test("decoder outputs are operable by keyboard", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Speech decoding" }).focus();
    await page.keyboard.press("End");
    const motor = page.getByRole("tab", { name: "Motor control" });
    await expect(motor).toBeFocused();
    await expect(motor).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowRight");
    await expect(
      page.getByRole("tab", { name: "Speech decoding" }),
    ).toHaveAttribute("aria-selected", "true");
  });

  test("electrodes can be selected by keyboard", async ({ page }) => {
    await page.goto("/");
    const field = page.getByLabel("Electrode channel");
    await field.focus();
    await field.fill("42");
    await expect(page.getByText("Ch 042")).toBeVisible();
  });
});

test("the hero falls back to a still image without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof getContext>
    ) {
      return args[0].startsWith("webgl") ? null : getContext.apply(this, args);
    } as typeof getContext;
  });
  await page.goto("/");
  await expect(
    page.getByAltText(/^Drawing of a 10 by 10 microelectrode array/),
  ).toBeVisible();
  await expect(page.locator("h1")).toBeVisible();
});

test("the loading screen clears and motion can be paused", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".boot-loader")).toHaveCount(0, {
    timeout: 15_000,
  });
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(
    page.getByRole("button", { name: "Resume motion" }),
  ).toBeVisible();

  const background = page.locator("[data-ambient-root] > canvas");
  const pixels = () =>
    background.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  await page.waitForTimeout(500);
  const before = await pixels();
  await page.waitForTimeout(500);
  expect(await pixels()).toBe(before);
});
