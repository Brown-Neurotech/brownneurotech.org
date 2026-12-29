import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { FEED_URL } from "../app/opportunities/opportunities";

const JOB = {
  kind: "job",
  level: "Mid",
  track: "Software",
  location: "Providence, RI",
  posted: "2026-12-20",
  first_seen: "2026-12-20",
  flags: [],
};

const feed = {
  updated: "2026-12-26",
  listings: [
    ...Array.from({ length: 33 }, (_, index) => ({
      ...JOB,
      title: `Software Engineer ${index + 1}`,
      host: "Beacon Research",
      url: `https://example.org/jobs/${index + 1}`,
    })),
    {
      ...JOB,
      title: "ML Research Intern",
      host: "Kaon",
      url: "https://example.org/intern",
      level: "Intern",
      track: "ML & Data",
      location: "San Francisco, CA",
      posted: "2026-12-24",
    },
    {
      ...JOB,
      title: "Research Assistant",
      host: "Alljoined",
      url: "https://example.org/entry",
      level: "Entry",
      track: "Neuroscience & Research",
    },
    {
      title: "Summer Research Training Program",
      host: "University of California, San Francisco",
      url: "https://example.org/srtp",
      location: "San Francisco, CA",
      kind: "program",
      level: "Undergraduate",
      track: "Biomedical research",
      deadline: "2027-02-01",
      status: "Deadline listed",
    },
    {
      title: "Computational Neuroscience REU",
      host: "Research Institute",
      url: "https://example.org/reu",
      location: "Boston, MA",
      kind: "reu",
      level: "Undergraduate",
      track: "Neuroscience & Research",
      status: "Funding record; check applications",
    },
    {
      ...JOB,
      title: "Invalid URL",
      host: "Invalid",
      url: "javascript:alert(1)",
    },
  ],
  logo_domains: {},
  logo_assets: {},
};

async function loadFeed(page: Page) {
  await page.route(FEED_URL, (route) =>
    route.fulfill({
      json: feed,
      headers: { "access-control-allow-origin": "*" },
    }),
  );
  await page.goto("/opportunities");
  await expect(page.getByRole("status")).toHaveText("4 listings");
  await expect(page.getByRole("tab", { name: "For students" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("tab", { name: "All listings" }).click();
  await expect(page.getByRole("status")).toHaveText("37 listings");
}

test.use({ contextOptions: { reducedMotion: "reduce" } });

test("opportunities use the live feed and support filtering and pagination", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await loadFeed(page);
  await expect(
    page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "opportunities" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("article")).toHaveCount(30);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(7);
  await page.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(30);
  await expect(page.getByRole("searchbox")).toHaveCount(0);
  await page.getByRole("checkbox", { name: "Internships 1" }).check();
  await expect(page.getByRole("status")).toHaveText("1 listing");
  await expect(
    page.getByRole("link", { name: "ML Research Intern" }),
  ).toBeVisible();
  await page.getByRole("checkbox", { name: "Summer research 1" }).check();
  await expect(page.getByRole("status")).toHaveText("2 listings");
  await expect(
    page.getByRole("link", { name: "Summer Research Training Program" }),
  ).toBeVisible();
  const summer = page
    .getByRole("article")
    .filter({ hasText: "Summer Research Training Program" });
  await expect(summer.getByText("Feb 1, 2027")).toBeVisible();
  await expect(summer.getByText("Deadline", { exact: true })).toBeVisible();
  const intern = page
    .getByRole("article")
    .filter({ hasText: "ML Research Intern" });
  await expect(intern.getByText("Posted", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Discipline: All disciplines" })
    .click();
  await page.getByRole("option", { name: "Software", exact: true }).click();
  await expect(page.getByText("No matching listings.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("checkbox", { name: "NSF REU 1" }).check();
  await expect(page.getByText("Funding record", { exact: true })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("1 listing");
  expect(errors).toEqual([]);
});

test("opportunities keyboard navigation, custom menus and accessibility", async ({
  page,
}) => {
  await loadFeed(page);
  const internship = page.getByRole("checkbox", { name: "Internships 1" });
  await internship.focus();
  await page.keyboard.press("Space");
  await expect(internship).toBeChecked();
  await expect(page.getByRole("status")).toHaveText("1 listing");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(internship).not.toBeChecked();
  const discipline = page.getByRole("button", {
    name: "Discipline: All disciplines",
  });
  await discipline.focus();
  await page.keyboard.press("ArrowDown");
  const menu = page.getByRole("listbox", { name: "Discipline" });
  await expect(menu).toBeVisible();
  await page.keyboard.type("ml");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Discipline: ML & Data" }),
  ).toBeFocused();
  await expect(page.getByRole("status")).toHaveText("1 listing");
  await page.getByRole("button", { name: "Clear filters" }).click();
  const sort = page.getByRole("button", { name: /^Sort by: Date/ });
  await sort.click();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("link", { name: "Research Assistant", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("article").first()).toContainText("Alljoined");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await discipline.click();
  await page.keyboard.press("Escape");
  await expect(discipline).toBeFocused();
  await expect(menu).toBeHidden();

  const { violations } = await new AxeBuilder({ page })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
      "wcag22aa",
      "best-practice",
    ])
    .analyze();
  expect(
    violations.flatMap(({ id, nodes }) =>
      nodes.map((node) => `${id}: ${node.target.join(" ")}`),
    ),
  ).toEqual([]);
});

test("opportunities stay usable on narrow screens and mobile navigation", async ({
  page,
}) => {
  await loadFeed(page);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const filterButton = page.getByRole("button", {
      name: /^Filters(?: \(\d+\))?$/,
    });
    if (
      width < 1024 &&
      (await filterButton.getAttribute("aria-expanded")) === "false"
    ) {
      await filterButton.click();
    }
    const trigger = page.getByRole("button", {
      name: "Discipline: All disciplines",
    });
    await trigger.click();
    const menu = page.getByRole("listbox", { name: "Discipline" });
    const box = await menu.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(801);
    await page.keyboard.press("Escape");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const filterButton = page.getByRole("button", { name: /^Filters$/ });
  await filterButton.click();
  await expect(
    page.getByRole("checkbox", { name: "Internships 1" }),
  ).toBeHidden();
  await filterButton.click();
  await expect(
    page.getByRole("checkbox", { name: "Internships 1" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(
    page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "opportunities" }),
  ).toBeVisible();
});

test("desktop filter sidebar sticks below the navbar while listings scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await loadFeed(page);
  const sidebar = page.getByRole("complementary", { name: "Filters" });
  const header = page.getByText("Role / organization", { exact: true });
  const firstRole = page.getByRole("article").first().getByRole("heading");
  const headerTextX = await header.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect().x;
  });
  const roleBox = await firstRole.boundingBox();
  expect(roleBox).not.toBeNull();
  expect(Math.abs(headerTextX - roleBox!.x)).toBeLessThan(1);
  await page.evaluate(() => window.scrollTo(0, 700));
  const navbar = await page.getByRole("banner").boundingBox();
  await expect
    .poll(async () => (await sidebar.boundingBox())!.y)
    .toBe(navbar!.height + 16);
  const before = (await sidebar.boundingBox())!.y;
  await page.evaluate(() => window.scrollTo(0, 1200));
  await expect.poll(async () => (await sidebar.boundingBox())!.y).toBe(before);
  await page.getByRole("checkbox", { name: "Internships 1" }).check();
  await expect(page.getByRole("status")).toBeInViewport();
  await expect(page.getByRole("status")).toHaveText("1 listing");
  await page.setViewportSize({ width: 1280, height: 500 });
  await expect(sidebar).toHaveCSS("position", "static");
});

test("temporary feed errors have a retry and original-board fallback", async ({
  page,
}) => {
  let requests = 0;
  await page.route(FEED_URL, (route) => {
    requests++;
    return requests === 1
      ? route.fulfill({
          status: 503,
          headers: { "access-control-allow-origin": "*" },
        })
      : route.fulfill({
          json: feed,
          headers: { "access-control-allow-origin": "*" },
        });
  });
  await page.goto("/opportunities");
  await expect(page.getByRole("status")).toContainText(
    "Could not load the listings",
  );
  await expect(
    page.getByRole("link", { name: "Neurotech Jobs", exact: true }),
  ).toHaveAttribute("href", "https://heewonseo7.github.io/neurotech-jobs/");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("status")).toHaveText("4 listings");
  await expect(page.getByRole("tab", { name: "For students" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("tab", { name: "All listings" }).click();
  await expect(page.getByRole("status")).toHaveText("37 listings");
});
