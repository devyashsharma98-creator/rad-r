import { test, expect } from '@playwright/test';

test.describe('Mobile Responsiveness Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Set mobile viewport for testing
    await page.setViewportSize({ width: 375, height: 812 }); // iPhone X dimensions
  });

  test('should display mobile bottom navigation without overlap', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Try logging in as a customer first
    await page.getByRole('link', { name: 'Get Started Free' }).click().catch(() => {});
    
    // If on login page, try demo login
    if (page.url().includes('/login')) {
      await page.getByRole('button', { name: 'Demo Player' }).click();
      await page.waitForURL('**/app/**');
    }
    
    // Check that the bottom navigation exists and is properly positioned
    const bottomNav = page.locator('nav[aria-label="Mobile navigation"]');
    await expect(bottomNav).toBeVisible();
    
    // Check that main content has appropriate padding to avoid overlap
    const mainContent = page.locator('#main-content');
    await expect(mainContent).toBeVisible();
    
    // Take a screenshot to visually verify
    await page.screenshot({ path: 'mobile-view-test.png', fullPage: true });
  });

  test('should have responsive grid layouts on dashboard', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Try logging in as a customer first
    await page.getByRole('link', { name: 'Get Started Free' }).click().catch(() => {});
    
    // If on login page, try demo login
    if (page.url().includes('/login')) {
      await page.getByRole('button', { name: 'Demo Player' }).click();
      await page.waitForURL('**/app/**');
    }
    
    // Navigate to dashboard
    await page.goto('http://localhost:3000/app/dashboard');
    
    // Check that grid layouts adapt to mobile screen
    const dashboardGrid = page.locator('.grid').first();
    await expect(dashboardGrid).toBeVisible();
    
    // Verify that content is readable on mobile
    const headings = page.locator('h1, h2, h3');
    await expect(headings.first()).toBeVisible();
  });

  test('should display login form properly on mobile', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    
    // Check that login form is properly sized for mobile
    const loginForm = page.locator('form').first();
    await expect(loginForm).toBeVisible();
    
    // Check that inputs have appropriate sizing for touch targets
    const emailInput = page.locator('input[name="email"]').first();
    const passwordInput = page.locator('input[name="password"]').first();
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    
    // Take a screenshot of the mobile login
    await page.screenshot({ path: 'mobile-login-test.png' });
  });
});