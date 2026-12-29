import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTES = ["/", "/about", "/team", "/events", "/resources", "/join"];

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

  test("navigation stays dark and aligned and identifies the current section", async ({
    page,
  }) => {
    await page.goto("/");
    const night = "rgb(11, 10, 16)";
    await expect(page.locator(".spectrum")).toHaveCSS(
      "background-color",
      night,
    );
    const nav = page.getByRole("navigation", { name: "Main" });
    const logo = nav.getByRole("img", { name: "Brown Neurotech" });
    const events = nav.getByRole("link", { name: "events" });
    await page.evaluate(() => document.fonts.ready);
    await expect(logo).toHaveAttribute("src", "/logo-white.svg");
    const bounds = await logo.boundingBox();
    const linkBox = await events.boundingBox();
    await events.click();
    await expect(events).toHaveAttribute("aria-current", "page");
    await expect(events).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(page.getByRole("banner")).toHaveCSS("background-color", night);
    await expect(logo).toHaveAttribute("src", "/logo-white.svg");
    expect(await logo.boundingBox()).toEqual(bounds);
    expect(await events.boundingBox()).toEqual(linkBox);
    await expect(nav.locator("[aria-current]")).toHaveCount(1);
  });

  test("mobile about menu opens inline and activities stay on the homepage", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/");
    const section = page.locator("#programs");
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(3);
    await expect(section.getByRole("link")).toHaveCount(0);
    const nav = page.getByRole("navigation", { name: "Main" });
    await nav.getByRole("button", { name: "Menu" }).click();
    const toggle = nav.getByRole("button", { name: "about" });
    await toggle.click();
    await expect(nav.locator("#club-links a")).toHaveText([
      "about us",
      "what we do",
      "our team",
    ]);
    await expect(nav.getByRole("link", { name: "our team" })).toBeInViewport();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(nav.getByRole("button", { name: "Menu" })).toBeFocused();
  });

  test("the mobile menu dismisses on outside clicks and desktop resize", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/about");
    const menu = page.locator('button[aria-controls="main-links"]');
    const links = page.locator("#main-links");
    await menu.click();
    await expect(links).toBeVisible();
    await page.mouse.click(8, 500);
    await expect(links).toBeHidden();
    await menu.click();
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(links).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(links).toBeHidden();
  });

  test("the footer links home and to the club's public profiles", async ({
    page,
  }) => {
    await page.goto("/join");
    const footer = page.getByRole("contentinfo");
    const links = footer.getByRole("link");
    for (const name of ["GitHub", "LinkedIn"]) {
      const link = footer.getByRole("link", { name, exact: true });
      await expect(link).toHaveText("");
      await expect(link.locator("svg")).toBeVisible();
    }
    await expect(footer.getByRole("img", { name: "love" })).toHaveText("❤️");
    await expect(links).toHaveCount(3);
    expect(
      await links.evaluateAll((items) =>
        items.map((item) => item.getAttribute("href")),
      ),
    ).toEqual([
      "/",
      "https://github.com/Brown-Neurotech",
      "https://www.linkedin.com/company/brown-neurotech/",
    ]);
  });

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
      page.getByRole("navigation").getByRole("button", { name: "about" }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute("aria-expanded", "false");
  });

  test("decoder outputs are operable by keyboard", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Try the simulation" });
    await expect(page.getByRole("tablist")).toHaveCount(0);
    await toggle.press("Enter");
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

  test("the expanded simulation is visible, accessible, and dismissible", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Try the simulation" }).click();
    const close = page.getByRole("button", { name: "Close simulation" });
    await expect(close).toHaveAttribute("aria-expanded", "true");
    await expect(
      page.getByRole("heading", { name: "Record", exact: true }),
    ).toBeInViewport();
    const { violations } = await new AxeBuilder({ page })
      .withTags([...WCAG_AA, "best-practice"])
      .analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);
    await close.press("Enter");
    await expect(
      page.getByRole("button", { name: "Try the simulation" }),
    ).toBeFocused();
    await expect(page.getByRole("tablist")).toHaveCount(0);
  });

  test("electrodes can be selected by keyboard", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Try the simulation" }).click();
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
  await page.getByRole("button", { name: "Try the simulation" }).click();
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

test("the cortex intro replays on homepage reload without a second loader", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/");
  async function expectIntro() {
    const root = page.locator("html");
    await expect(root).toHaveAttribute("data-boot", "cortex");
    await expect(page.locator(".boot-loader")).toBeHidden();
    await expect(root).toHaveAttribute("data-formed", "");
    await expect(root).toHaveAttribute("data-boot", "skip");
    await expect(page.locator("#hero-heading")).toBeVisible();
  }
  await expectIntro();
  await page.reload();
  await expectIntro();
  await expect(page.locator(".spectrum button")).toHaveCount(0);
  expect(requests.some((url) => url.endsWith(".glb"))).toBe(false);
  await expect(page.locator(".boot-loader")).toHaveCount(0);
});

test("refresh respects section links and reduced motion", async ({ page }) => {
  await page.goto("/#programs");
  await expect(page.locator(".boot-loader")).toHaveCount(0);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-boot", "skip");
  await expect(page.locator("#programs")).toBeInViewport();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-boot", "skip");
  await expect(page.locator("#hero-heading")).toBeVisible();
});

test("the loading screen clears on an interior page", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator(".boot-loader")).toHaveCount(0, {
    timeout: 15_000,
  });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-boot", "skip");
  await expect(page.locator(".boot-loader")).toBeHidden();
});

test("the about dropdown links to the club, activities and people", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/events");
  const nav = page.getByRole("navigation", { name: "Main" });
  const toggle = nav.getByRole("button", { name: "about" });
  await expect(nav.getByRole("link")).toHaveText([
    "",
    "events",
    "resources",
    "opportunities",
    "join",
  ]);
  await toggle.hover();
  await nav.getByRole("link", { name: "about us" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await toggle.click();
  await expect(nav.getByRole("link", { name: "about us" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await nav.getByRole("link", { name: "our team" }).click();
  await expect(page).toHaveURL(/\/team$/);
  await expect(toggle).toHaveAttribute("data-current", "true");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await nav.getByRole("link", { name: "what we do" }).click();
  await expect(page.locator("#programs")).toBeInViewport();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("legacy links point to populated sections", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [oldPath, target] of [
    ["/events/speaker-series", "/events"],
    ["/programs", "/#programs"],
    ["/programs/workshops", "/#workshops"],
    ["/programs/projects", "/#projects"],
    ["/programs/reading-group", "/resources"],
  ]) {
    await page.goto(oldPath);
    await expect(page).toHaveURL(target);
    if (target.includes("#"))
      await expect(page.locator(target.slice(1))).toBeInViewport();
  }
});

test("keyboard users can open, dismiss and leave the about menu", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/events");
  const nav = page.getByRole("navigation", { name: "Main" });
  const toggle = nav.getByRole("button", { name: "about" });
  await toggle.press("Enter");
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "about us" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.press("Space");
  await nav.getByRole("link", { name: "our team" }).press("Tab");
  await expect(nav.getByRole("link", { name: "events" })).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("every resource topic is reachable and each paper has one citation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/resources");
  const topics = page.getByRole("navigation", { name: "Paper topics" });
  await topics.getByRole("link", { name: "Motor control" }).click();
  await expect(
    page.getByRole("heading", { name: "Motor control" }),
  ).toBeInViewport();
  const links = page.locator("main section a");
  const hrefs = await links.evaluateAll((items) =>
    items.map((item) => item.getAttribute("href")),
  );
  expect(hrefs.length).toBeGreaterThan(0);
  expect(new Set(hrefs).size).toBe(hrefs.length);
  await page.getByRole("tab", { name: "Tools & datasets" }).click();
  await expect(page.getByRole("link", { name: /PhysioNet/ })).toHaveAttribute(
    "href",
    /physionet.org/,
  );
  await page.getByRole("tab", { name: "Papers" }).click();
  await expect(topics).toBeVisible();
});

test("event and resource links do not advertise empty pages", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/events");
  await expect(page.getByRole("link", { name: "Speaker series" })).toHaveCount(
    0,
  );
  const events = page.locator("main ol > li");
  if ((await events.count()) === 1)
    await expect(page.getByRole("tablist")).toHaveCount(0);
  await page.goto("/resources");
  await expect(page.getByRole("link", { name: "Reading group" })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("link", {
      name: /Brain–computer interfaces for communication/,
    }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Papers" }).press("ArrowRight");
  await expect(page.getByRole("link", { name: /MNE-Python/ })).toBeVisible();
});

test("the about menu slides beneath its trigger without shifting the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto("/events");
  const trigger = page.getByRole("button", { name: "about" });
  const menu = page.locator("#club-links");
  const main = page.getByRole("main");
  const top = (await main.boundingBox())!.y;
  await expect(menu).toBeHidden();
  await trigger.hover();
  await expect(menu).toBeVisible();
  await expect
    .poll(async () => (await menu.boundingBox())!.height)
    .toBeGreaterThan(136);
  const box = (await menu.boundingBox())!;
  const button = (await trigger.boundingBox())!;
  const banner = (await page.getByRole("banner").boundingBox())!;
  expect(box.x).toBeCloseTo(button.x - 20);
  expect(box.y).toBe(banner.y + banner.height);
  expect(box.width).toBeLessThan(260);
  expect((await main.boundingBox())!.y).toBe(top);
  await menu.getByRole("link", { name: "our team" }).hover();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.mouse.move(100, 310);
  await expect(menu).toBeHidden();
  await trigger.click();
  await main.click({ position: { x: 20, y: 40 } });
  await expect(menu).toBeHidden();
});

test("topics fit a phone and jump to the selected section", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/resources");
  const topics = page.getByRole("navigation", { name: "Paper topics" });
  await topics.getByText("Browse topics").click();
  await topics.getByRole("link", { name: "Sensory feedback" }).click();
  await expect(
    page.getByRole("heading", { name: "Sensory feedback" }),
  ).toBeInViewport();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
