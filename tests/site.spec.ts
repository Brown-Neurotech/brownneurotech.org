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
    await page.getByRole("button", { name: "Explore the array" }).click();
    const field = page.getByLabel("Electrode channel");
    await field.focus();
    await field.fill("42");
    await expect(page.getByText("Ch 042")).toBeVisible();
  });
});

test("the cortex works without WebGL and the array viewer falls back to a still image", async ({
  page,
}) => {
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
  await expect(page.locator(".spectrum-marks[data-drawn]")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const button = page.getByRole("button", { name: "Explore the array" });
  await button.click();
  await expect(
    page.getByAltText(/^Drawing of a 10 by 10 microelectrode array/),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await expect(page.locator("h1")).toBeVisible();
});

test("following the hero link after skipping navigation returns to the cortex", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForSelector(".spectrum-marks[data-drawn]");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.locator(".spectrum-copy a").click();
  await expect(page).toHaveURL(/\/join$/);
  await expect(page.locator("h1:visible")).toContainText(
    /join Brown Neurotech/i,
  );
  await page.goBack();
  await expect(page.locator(".spectrum-marks")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-boot", "skip");
});

test("one cortex intro per tab without a second loading screen", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-boot", "cortex");
  await expect(page.locator("html")).toHaveAttribute("data-boot", "skip");
  await expect(page.locator("#hero-heading")).toBeVisible();
  await expect(page.locator(".spectrum button")).toHaveCount(0);
  expect(requests.some((url) => url.endsWith(".glb"))).toBe(false);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-boot", "skip");
  await expect(page.locator(".boot-loader")).toHaveCount(0);
});

test("the loading screen clears on an interior page", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator(".boot-loader")).toHaveCount(0, {
    timeout: 15_000,
  });
});
