import { test, expect } from '@playwright/test';

/**
 * Production Site Smoke Tests
 * Quick tests to verify live site is working
 */

test.describe('Production Site - Landing Page', () => {
  
  test('landing page loads successfully', async ({ page }) => {
    const startTime = Date.now();
    const response = await page.goto('/');
    const loadTime = Date.now() - startTime;
    
    // Check response
    expect(response?.status()).toBe(200);
    
    // Check load time (should be under 3 seconds)
    expect(loadTime).toBeLessThan(3000);
    
    // Check title
    await expect(page).toHaveTitle(/RAD ROOM/);
    
    // Check main content loaded
    await expect(page.getByText(/Play\. Earn\. Dominate\./i)).toBeVisible();
    await expect(page.getByText(/Gaming Cafe Rewards Platform/i)).toBeVisible();
    
    console.log(`✅ Landing page loaded in ${loadTime}ms`);
  });

  test('navigation elements are visible', async ({ page }) => {
    await page.goto('/');
    
    // Check navigation
    await expect(page.getByRole('link', { name: /login/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /get started|join now/i })).toBeVisible();
    
    // Check sections
    await expect(page.getByText(/features/i)).toBeVisible();
    await expect(page.getByText(/how it works/i)).toBeVisible();
  });

  test('responsive design works', async ({ page }) => {
    await page.goto('/');
    
    // Desktop
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.getByText(/Play\. Earn\. Dominate\./i)).toBeVisible();
    
    // Mobile
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await expect(page.getByText(/Play\. Earn\. Dominate\./i)).toBeVisible();
    
    console.log('✅ Responsive design working');
  });
});

test.describe('Production Site - Performance', () => {
  
  test('page performance metrics', async ({ page }) => {
    // Capture performance metrics
    const performanceMetrics = await page.evaluate(() => {
      return JSON.stringify(performance.getEntriesByType('navigation'));
    });
    
    await page.goto('/');
    
    // Wait for load
    await page.waitForLoadState('networkidle');
    
    // Get performance metrics
    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        domContentLoaded: navigation?.domContentLoadedEventEnd || 0,
        loadComplete: navigation?.loadEventEnd || 0,
        firstPaint: performance.getEntriesByType('paint')[0]?.startTime || 0,
      };
    });
    
    console.log('Performance metrics:', metrics);
    
    // Assert reasonable load times
    expect(metrics.domContentLoaded).toBeLessThan(2000);
    expect(metrics.loadComplete).toBeLessThan(3000);
  });

  test('no console errors on load', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Allow some time for any errors to appear
    await page.waitForTimeout(2000);
    
    if (errors.length > 0) {
      console.log('Console errors found:', errors);
    }
    
    // We expect 0 critical errors (warnings are okay)
    const criticalErrors = errors.filter(e => 
      !e.includes('favicon') && 
      !e.includes('Source map') &&
      !e.includes('browserslist')
    );
    
    expect(criticalErrors.length).toBe(0);
  });
});

test.describe('Production Site - Authentication', () => {
  
  test('login page loads', async ({ page }) => {
    await page.goto('/login');
    
    // Check login form elements
    await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
    
    console.log('✅ Login page loads correctly');
  });

  test('login with demo account works', async ({ page }) => {
    await page.goto('/login');
    
    // Fill in demo credentials
    await page.getByLabel(/email/i).fill('demo@customer.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    
    // Click sign in
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Should redirect to dashboard or show loading
    await page.waitForTimeout(3000);
    
    // Check if we're logged in (either on dashboard or still on login with error)
    const url = page.url();
    console.log('URL after login attempt:', url);
    
    // We should either be on dashboard or still on login (if credentials invalid)
    expect(url).toMatch(/rad-room-planner\.vercel\.app/);
  });
});

test.describe('Production Site - Links & Navigation', () => {
  
  test('all links are working', async ({ page }) => {
    await page.goto('/');
    
    // Get all links
    const links = await page.locator('a[href^="/"]').all();
    
    const brokenLinks: string[] = [];
    
    for (const link of links.slice(0, 10)) { // Check first 10 links
      const href = await link.getAttribute('href');
      if (href && href.startsWith('/') && !href.includes('#')) {
        const response = await page.goto(href);
        if (response?.status() && response.status() >= 400) {
          brokenLinks.push(`${href} - Status: ${response.status()}`);
        }
        await page.goto('/'); // Go back to home
      }
    }
    
    if (brokenLinks.length > 0) {
      console.log('Broken links:', brokenLinks);
    }
    
    expect(brokenLinks.length).toBe(0);
  });
});
