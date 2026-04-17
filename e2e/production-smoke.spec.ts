import { expect, test, type Page } from "@playwright/test";

const NAV_TIMEOUT_MS = 60_000;

async function gotoDomContentLoaded(page: Page, path: string) {
  const response = await page.goto(path, {
    waitUntil: "domcontentloaded",
    timeout: NAV_TIMEOUT_MS,
  });

  await page.waitForLoadState("networkidle", { timeout: NAV_TIMEOUT_MS }).catch(() => {});
  return response;
}

test.describe("Production Smoke Tests", () => {
  test.describe.configure({ mode: "serial" });

  test("public routes load on the production domain", async ({ page }) => {
    const routes = ["/", "/login", "/events", "/pre-register"];

    for (const route of routes) {
      const response = await gotoDomContentLoaded(page, route);
      expect(response?.status(), `Unexpected status for ${route}`).toBe(200);
    }
  });

  test("pre-register page renders without critical runtime errors", async ({ page }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (error) => {
      pageErrors.push(String(error));
    });

    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });

    await gotoDomContentLoaded(page, "/pre-register");

    await expect(page.getByRole("button", { name: /get early access|registering/i })).toBeVisible();
    await expect(page.getByLabel(/full name/i)).toBeVisible();
    await expect(page.getByLabel(/email address/i)).toBeVisible();

    const criticalErrors = [...pageErrors, ...consoleErrors].filter(
      (entry) =>
        !entry.includes("favicon") &&
        !entry.includes("Source map") &&
        !entry.includes("browserslist")
    );

    expect(criticalErrors, `Critical errors on /pre-register:\n${criticalErrors.join("\n")}`).toEqual([]);
  });

  test("protected routes redirect unauthenticated users to login", async ({ page }) => {
    await gotoDomContentLoaded(page, "/app/dashboard");
    await expect(page).toHaveURL(/\/login/);

    await gotoDomContentLoaded(page, "/admin/overview");
    await expect(page).toHaveURL(/\/login/);
  });

  test("invalid login shows an auth error", async ({ page }) => {
    await gotoDomContentLoaded(page, "/login");

    await page.getByLabel(/email/i).fill("nobody@example.com");
    await page.getByLabel(/password/i).fill("wrong-password");
    await page.getByRole("button", { name: /enter arena|sign in|login/i }).click();

    await expect(page.getByText(/invalid credentials|check the email and password/i).first()).toBeVisible({
      timeout: 15_000,
    });
  });
});
