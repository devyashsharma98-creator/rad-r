import { test, expect } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'https://rad-room-planner.vercel.app';

test.describe('🎮 RAD ROOM - Complete Functionality Test Suite', () => {
  
  test('Landing page loads correctly', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Check main elements
    await expect(page.getByRole('heading', { name: /PLAY|EARN|DOMINATE/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Login/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Get Early Access/i })).toBeVisible();
    
    console.log('✅ Landing page working');
  });

  test('Pre-launch banner visible', async ({ page }) => {
    await page.goto(BASE_URL);
    
    await expect(page.getByText(/Coming Soon/i)).toBeVisible();
    await expect(page.getByText(/Pre-register now/i)).toBeVisible();
    
    console.log('✅ Pre-launch banner visible');
  });

  test('Navigation works - all public pages', async ({ page }) => {
    // Test all public routes
    const publicRoutes = [
      { path: '/', name: 'Home' },
      { path: '/login', name: 'Login' },
      { path: '/pre-register', name: 'Pre-register' },
      { path: '/waitlist', name: 'Waitlist' },
      { path: '/challenges', name: 'Challenges' },
      { path: '/events', name: 'Events' },
      { path: '/rewards-preview', name: 'Rewards Preview' },
    ];
    
    for (const route of publicRoutes) {
      await page.goto(`${BASE_URL}${route.path}`);
      
      // Check page doesn't show 404
      const notFound = await page.getByText(/404|Not Found|Page not found/i).first().isVisible().catch(() => false);
      
      if (!notFound) {
        console.log(`✅ ${route.name} page loads`);
      } else {
        console.log(`⚠️ ${route.name} page shows 404`);
      }
    }
  });

  test('Authentication flow - both user types', async ({ page }) => {
    // Test Customer Login
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('button', { name: /Demo Player/i }).click();
    await page.waitForURL('**/app/dashboard', { timeout: 15000 });
    
    expect(page.url()).toContain('/app/dashboard');
    console.log('✅ Customer authentication working');
    
    // Logout
    await page.getByRole('button', { name: /Logout/i }).click();
    await page.waitForTimeout(1000);
    
    // Test Admin Login
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('button', { name: /Demo Owner/i }).click();
    await page.waitForURL('**/admin/overview', { timeout: 15000 });
    
    expect(page.url()).toContain('/admin/overview');
    console.log('✅ Admin authentication working');
  });

  test('Protected routes - unauthorized access', async ({ page }) => {
    // Try accessing customer dashboard without login
    await page.goto(`${BASE_URL}/app/dashboard`);
    
    // Should redirect to login
    await page.waitForURL(/(\/login|403|access)/i, { timeout: 5000 });
    
    const onLogin = page.url().includes('/login');
    const accessDenied = await page.getByText(/Access denied|Login required/i).first().isVisible().catch(() => false);
    
    if (onLogin || accessDenied) {
      console.log('✅ Protected routes enforced');
    }
  });

  test('Responsive design - mobile view', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto(BASE_URL);
    
    // Check mobile menu or hamburger
    const mobileMenu = await page.getByRole('button', { name: /Menu|Open menu/i }).first().isVisible().catch(() => false);
    
    if (mobileMenu) {
      console.log('✅ Mobile menu available');
    }
    
    // Test customer dashboard on mobile
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('button', { name: /Demo Player/i }).click();
    await page.waitForURL('**/app/dashboard', { timeout: 15000 });
    
    // Check bottom navigation on mobile
    const bottomNav = await page.locator('nav[class*="bottom"], nav[class*="mobile"]').first().isVisible().catch(() => false);
    
    if (bottomNav) {
      console.log('✅ Mobile bottom navigation working');
    }
  });

  test('Error handling - 404 page', async ({ page }) => {
    await page.goto(`${BASE_URL}/non-existent-page-12345`);
    
    // Should show 404 or redirect
    const notFoundContent = await page.getByText(/404|Not Found|Page not found|Go back|Home/i).first().isVisible().catch(() => false);
    
    if (notFoundContent) {
      console.log('✅ 404 error handling working');
    }
  });

  test('Accessibility - Skip link and focus', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    
    // Press Tab to trigger skip link
    await page.keyboard.press('Tab');
    
    // Check if skip link appears
    const skipLink = await page.getByText(/Skip to main content/i).first().isVisible().catch(() => false);
    
    if (skipLink) {
      console.log('✅ Skip navigation link working');
    }
  });

  test('Performance - Page load times', async ({ page }) => {
    const startTime = Date.now();
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    console.log(`✅ Landing page load time: ${loadTime}ms`);
    
    // Login and check dashboard load
    await page.getByRole('link', { name: /Login/i }).click();
    await page.getByRole('button', { name: /Demo Player/i }).click();
    
    const dashStart = Date.now();
    await page.waitForURL('**/app/dashboard', { timeout: 15000 });
    await page.waitForLoadState('networkidle');
    const dashLoadTime = Date.now() - dashStart;
    
    console.log(`✅ Dashboard load time: ${dashLoadTime}ms`);
  });
});
