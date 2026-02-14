import { test, expect, type Page } from '@playwright/test';

/**
 * Production Site Smoke Tests
 * Quick tests to verify the live site is working.
 */

const NAV_TIMEOUT_MS = 60_000;
const PERF_DCL_MAX_MS = 15_000;
const PERF_LOAD_MAX_MS = 60_000;

async function gotoDomContentLoaded(page: Page, path: string) {
  const startTime = Date.now();
  const response = await page.goto(path, { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT_MS });
  const loadTimeMs = Date.now() - startTime;
  return { response, loadTimeMs };
}

test.describe('Production Smoke Tests', () => {
  // Be kind to production: run serially to avoid spamming the live site.
  test.describe.configure({ mode: 'serial' });

  test.describe('Landing Page', () => {
    test('landing page loads successfully', async ({ page }) => {
      const { response, loadTimeMs } = await gotoDomContentLoaded(page, '/');

      expect(response?.status()).toBe(200);
      expect(loadTimeMs).toBeLessThan(PERF_LOAD_MAX_MS);

      await expect(page).toHaveTitle(/RAD ROOM/i);
      const heroHeading = page.getByRole('heading', { level: 1 });
      await expect(heroHeading.getByText(/PLAY\./i)).toBeVisible();
      await expect(heroHeading.getByText(/EARN\./i)).toBeVisible();
      await expect(heroHeading.getByText(/DOMINATE\./i)).toBeVisible();
      await expect(page.getByRole('link', { name: /get early access/i })).toBeVisible();

      console.log(`Landing page domcontentloaded in ${loadTimeMs}ms`);
    });

    test('navigation elements are visible', async ({ page }) => {
      await gotoDomContentLoaded(page, '/');

      await expect(page.getByRole('link', { name: /login/i }).first()).toBeVisible();
      await expect(page.getByRole('link', { name: /get early access/i })).toBeVisible();

      await expect(page.getByRole('heading', { name: /how it works/i })).toBeVisible();
      await expect(page.getByRole('heading', { name: /rewards store/i })).toBeVisible();
    });

    test('responsive design works (basic)', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });
      await gotoDomContentLoaded(page, '/');
      const heroHeading = page.getByRole('heading', { level: 1 });
      await expect(heroHeading.getByText(/PLAY\./i)).toBeVisible();
      await expect(heroHeading.getByText(/DOMINATE\./i)).toBeVisible();

      await page.setViewportSize({ width: 375, height: 667 });
      await gotoDomContentLoaded(page, '/');
      await expect(heroHeading.getByText(/PLAY\./i)).toBeVisible();
      await expect(heroHeading.getByText(/DOMINATE\./i)).toBeVisible();
    });
  });

  test.describe('Performance', () => {
    test('page performance metrics are within a sane range', async ({ page }) => {
      await gotoDomContentLoaded(page, '/');

      // 'load' can be slow on production; don't fail if it doesn't reach.
      await page.waitForLoadState('load', { timeout: NAV_TIMEOUT_MS }).catch(() => {});

      const metrics = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        const paints = performance.getEntriesByType('paint') as PerformanceEntry[];
        const firstPaint = paints.find((p) => p.name === 'first-paint')?.startTime ?? 0;
        const firstContentfulPaint = paints.find((p) => p.name === 'first-contentful-paint')?.startTime ?? 0;

        return {
          domContentLoaded: navigation?.domContentLoadedEventEnd ?? 0,
          loadComplete: navigation?.loadEventEnd ?? 0,
          firstPaint,
          firstContentfulPaint,
        };
      });

      console.log('Performance metrics:', metrics);

      expect(metrics.domContentLoaded).toBeGreaterThan(0);
      expect(metrics.domContentLoaded).toBeLessThan(PERF_DCL_MAX_MS);
      if (metrics.loadComplete > 0) {
        expect(metrics.loadComplete).toBeLessThan(PERF_LOAD_MAX_MS);
      }
    });

    test('no page errors on load', async ({ page }) => {
      const errors: string[] = [];

      page.on('pageerror', (err) => {
        errors.push(String(err));
      });

      await gotoDomContentLoaded(page, '/');

      // Allow some time for any errors to appear.
      await page.waitForTimeout(2000);

      const criticalErrors = errors.filter((e) =>
        !e.includes('favicon') &&
        !e.includes('Source map') &&
        !e.includes('browserslist')
      );

      if (criticalErrors.length > 0) {
        console.log('Page errors found:', criticalErrors);
      }

      expect(criticalErrors.length).toBe(0);
    });
  });

  test.describe('Authentication', () => {
    test('login page loads', async ({ page }) => {
      await gotoDomContentLoaded(page, '/login');

      await expect(page.getByRole('heading', { name: /enter the arena/i })).toBeVisible();
      await expect(page.getByLabel(/email/i)).toBeVisible();
      await expect(page.getByLabel(/password/i)).toBeVisible();
      await expect(page.getByRole('button', { name: /enter arena/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /demo player/i })).toBeVisible();
    });

    test('demo customer login works', async ({ page }) => {
      await gotoDomContentLoaded(page, '/login');

      await page.getByRole('button', { name: /demo player/i }).click();

      // Demo login animates typing and then signs in.
      await page.waitForURL('**/app/dashboard', { timeout: NAV_TIMEOUT_MS });
      await expect(page).toHaveURL(/\/app\/dashboard/);
    });
  });

  test.describe('Routes', () => {
    test('key public routes load', async ({ page }) => {
      const routes = ['/', '/login', '/events', '/rewards-preview', '/pre-register'];
      const broken: string[] = [];

      for (const route of routes) {
        const { response } = await gotoDomContentLoaded(page, route);
        const status = response?.status() ?? 0;
        if (status >= 400 || status === 0) {
          broken.push(`${route} (status ${status})`);
        }
      }

      if (broken.length > 0) {
        console.log('Broken routes:', broken);
      }

      expect(broken.length).toBe(0);
    });
  });
});
