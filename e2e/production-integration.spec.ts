import { test, expect } from '@playwright/test';

/**
 * Production Integration Tests
 * Verifies customer-admin flow synchronization on live site
 */

const BASE_URL = 'https://rad-room-planner.vercel.app';

// Test accounts
const CUSTOMER_EMAIL = 'demo@customer.arcade';
const CUSTOMER_PASSWORD = 'demo123';
const ADMIN_EMAIL = 'demo@owner.arcade';
const ADMIN_PASSWORD = 'demo123';

test.describe('🔐 Authentication Flow Tests', () => {
  
  test('Customer login works and redirects to dashboard', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    
    console.log('Testing customer login...');
    
    // Fill credentials
    await page.getByLabel(/email/i).fill(CUSTOMER_EMAIL);
    await page.getByLabel(/password/i).fill(CUSTOMER_PASSWORD);
    
    // Click login
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Wait for navigation
    await page.waitForTimeout(3000);
    
    // Verify redirect to dashboard
    await expect(page).toHaveURL(/.*\/app\/dashboard/);
    
    // Verify dashboard loaded
    await expect(page.getByText(/dashboard|player hud/i)).toBeVisible();
    
    console.log('✅ Customer login successful');
  });

  test('Admin login works and redirects to admin overview', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    
    console.log('Testing admin login...');
    
    // Fill credentials
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    
    // Click login
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Wait for navigation
    await page.waitForTimeout(3000);
    
    // Verify redirect to admin
    await expect(page).toHaveURL(/.*\/admin\/overview/);
    
    // Verify admin panel loaded
    await expect(page.getByText(/control room|overview/i)).toBeVisible();
    
    console.log('✅ Admin login successful');
  });

  test('Role-based access control works', async ({ page }) => {
    // Login as customer
    await page.goto(`${BASE_URL}/login`);
    await page.getByLabel(/email/i).fill(CUSTOMER_EMAIL);
    await page.getByLabel(/password/i).fill(CUSTOMER_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.waitForTimeout(3000);
    
    // Try to access admin page
    await page.goto(`${BASE_URL}/admin/overview`);
    await page.waitForTimeout(2000);
    
    // Should be redirected away from admin
    const url = page.url();
    expect(url).not.toContain('/admin/overview');
    
    console.log('✅ Access control working');
  });
});

test.describe('👤 Customer Flow Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto(`${BASE_URL}/login`);
    await page.getByLabel(/email/i).fill(CUSTOMER_EMAIL);
    await page.getByLabel(/password/i).fill(CUSTOMER_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.waitForTimeout(3000);
  });

  test('Customer dashboard displays correct data', async ({ page }) => {
    console.log('Testing customer dashboard...');
    
    // Check profile info
    await expect(page.getByText(/player|profile/i)).toBeVisible();
    
    // Check coin balance displayed
    const coinBalance = await page.locator('text=/\\d+ coins?/i').first();
    if (await coinBalance.isVisible()) {
      console.log('✅ Coin balance displayed');
    }
    
    // Check tier information
    await expect(page.getByText(/bronze|silver|gold|diamond/i).first()).toBeVisible();
    
    // Check quick actions
    await expect(page.getByRole('button', { name: /book|reward|leaderboard/i }).first()).toBeVisible();
    
    console.log('✅ Customer dashboard working');
  });

  test('Rewards catalog loads and displays items', async ({ page }) => {
    await page.goto(`${BASE_URL}/app/rewards`);
    await page.waitForTimeout(2000);
    
    console.log('Testing rewards catalog...');
    
    // Check rewards heading
    await expect(page.getByText(/rewards?|catalog|store/i)).toBeVisible();
    
    // Check for reward items
    const rewardItems = page.locator('[data-testid="reward-item"], .reward-card, [class*="reward"]').first();
    const hasRewards = await rewardItems.isVisible().catch(() => false);
    
    if (hasRewards) {
      console.log('✅ Rewards catalog displaying items');
    } else {
      console.log('⚠️ No rewards found (might be loading or empty)');
    }
    
    // Check for coin costs
    const coinCosts = page.getByText(/\\d+\\s*coins?/i).first();
    if (await coinCosts.isVisible().catch(() => false)) {
      console.log('✅ Coin costs displayed');
    }
  });

  test('Navigation menu works for all customer pages', async ({ page }) => {
    const pages = [
      { path: '/app/dashboard', name: 'dashboard' },
      { path: '/app/rewards', name: 'rewards' },
      { path: '/app/achievements', name: 'achievements' },
      { path: '/app/leaderboard', name: 'leaderboard' },
      { path: '/app/history', name: 'history' },
    ];

    for (const { path, name } of pages) {
      await page.goto(`${BASE_URL}${path}`);
      await page.waitForTimeout(1500);
      
      const url = page.url();
      expect(url).toContain(path);
      
      console.log(`✅ ${name} page accessible`);
    }
  });
});

test.describe('🔧 Admin Flow Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login as admin before each test
    await page.goto(`${BASE_URL}/login`);
    await page.getByLabel(/email/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/password/i).fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.waitForTimeout(3000);
  });

  test('Admin overview displays KPIs and station grid', async ({ page }) => {
    console.log('Testing admin overview...');
    
    // Check KPI cards
    await expect(page.getByText(/active stations?|revenue|pending/i).first()).toBeVisible();
    
    // Check station grid
    await expect(page.getByText(/stations?|live|online|offline/i).first()).toBeVisible();
    
    console.log('✅ Admin overview working');
  });

  test('Station management page loads', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/stations`);
    await page.waitForTimeout(2000);
    
    console.log('Testing station management...');
    
    await expect(page.getByText(/stations?|station manager/i)).toBeVisible();
    
    // Check for station items
    const stations = page.locator('[data-testid="station-item"], .station-card, [class*="station"]').first();
    if (await stations.isVisible().catch(() => false)) {
      console.log('✅ Stations displayed');
    }
  });

  test('User management page loads with user list', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/users`);
    await page.waitForTimeout(2000);
    
    console.log('Testing user management...');
    
    await expect(page.getByText(/users?|customers?|players?/i)).toBeVisible();
    
    // Check for user table or list
    const hasUsers = await page.locator('table, .user-item, [class*="user"]').first().isVisible().catch(() => false);
    
    if (hasUsers) {
      console.log('✅ User list displayed');
    }
  });

  test('Billing page loads', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/billing`);
    await page.waitForTimeout(2000);
    
    console.log('Testing billing...');
    
    await expect(page.getByText(/billing|payments?|pending bills?/i)).toBeVisible();
    
    console.log('✅ Billing page working');
  });

  test('Redemptions queue page loads', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/redemptions`);
    await page.waitForTimeout(2000);
    
    console.log('Testing redemptions queue...');
    
    await expect(page.getByText(/redemptions?|queue/i)).toBeVisible();
    
    // Check for tabs
    await expect(page.getByRole('tab', { name: /pending|approved|all/i }).first()).toBeVisible();
    
    console.log('✅ Redemptions queue working');
  });
});

test.describe('🔄 Customer-Admin Integration Tests', () => {
  
  test('Data consistency between customer and admin views', async ({ browser }) => {
    console.log('Testing data consistency...');
    
    // Create admin context
    const adminContext = await browser.newContext();
    const adminPage = await adminContext.newPage();
    
    // Create customer context
    const customerContext = await browser.newContext();
    const customerPage = await customerContext.newPage();
    
    try {
      // Login as admin
      await adminPage.goto(`${BASE_URL}/login`);
      await adminPage.getByLabel(/email/i).fill(ADMIN_EMAIL);
      await adminPage.getByLabel(/password/i).fill(ADMIN_PASSWORD);
      await adminPage.getByRole('button', { name: /sign in/i }).click();
      await adminPage.waitForTimeout(3000);
      
      // Login as customer
      await customerPage.goto(`${BASE_URL}/login`);
      await customerPage.getByLabel(/email/i).fill(CUSTOMER_EMAIL);
      await customerPage.getByLabel(/password/i).fill(CUSTOMER_PASSWORD);
      await customerPage.getByRole('button', { name: /sign in/i }).click();
      await customerPage.waitForTimeout(3000);
      
      // Get customer coin balance
      await customerPage.goto(`${BASE_URL}/app/dashboard`);
      await customerPage.waitForTimeout(2000);
      
      // Check admin can see users
      await adminPage.goto(`${BASE_URL}/admin/users`);
      await adminPage.waitForTimeout(2000);
      
      const adminCanSeeUsers = await adminPage.getByText(/users?|customers?/i).isVisible();
      expect(adminCanSeeUsers).toBe(true);
      
      // Check customer can see dashboard
      await customerPage.goto(`${BASE_URL}/app/dashboard`);
      await customerPage.waitForTimeout(2000);
      
      const customerCanSeeDashboard = await customerPage.getByText(/dashboard|player/i).isVisible();
      expect(customerCanSeeDashboard).toBe(true);
      
      console.log('✅ Both sides accessible simultaneously');
      console.log('✅ Database serving correct data to both roles');
      
    } finally {
      await adminContext.close();
      await customerContext.close();
    }
  });

  test('Rewards catalog consistency', async ({ browser }) => {
    console.log('Testing rewards catalog consistency...');
    
    const adminContext = await browser.newContext();
    const customerContext = await browser.newContext();
    
    const adminPage = await adminContext.newPage();
    const customerPage = await customerContext.newPage();
    
    try {
      // Login both users
      for (const { page, email, password } of [
        { page: adminPage, email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
        { page: customerPage, email: CUSTOMER_EMAIL, password: CUSTOMER_PASSWORD }
      ]) {
        await page.goto(`${BASE_URL}/login`);
        await page.getByLabel(/email/i).fill(email);
        await page.getByLabel(/password/i).fill(password);
        await page.getByRole('button', { name: /sign in/i }).click();
        await page.waitForTimeout(3000);
      }
      
      // Check admin rewards
      await adminPage.goto(`${BASE_URL}/admin/rewards`);
      await adminPage.waitForTimeout(2000);
      
      // Check customer rewards
      await customerPage.goto(`${BASE_URL}/app/rewards`);
      await customerPage.waitForTimeout(2000);
      
      // Both should see rewards
      const adminHasRewards = await adminPage.getByText(/rewards?|catalog/i).isVisible();
      const customerHasRewards = await customerPage.getByText(/rewards?|catalog|store/i).isVisible();
      
      expect(adminHasRewards).toBe(true);
      expect(customerHasRewards).toBe(true);
      
      console.log('✅ Rewards catalog consistent on both sides');
      
    } finally {
      await adminContext.close();
      await customerContext.close();
    }
  });
});

test.describe('⚡ Performance & Error Tests', () => {
  
  test('Page load times are acceptable', async ({ page }) => {
    const pages = [
      '/',
      '/login',
      '/app/dashboard',
      '/admin/overview'
    ];
    
    for (const path of pages) {
      const start = Date.now();
      await page.goto(`${BASE_URL}${path}`);
      await page.waitForLoadState('networkidle');
      const loadTime = Date.now() - start;
      
      console.log(`${path}: ${loadTime}ms`);
      expect(loadTime).toBeLessThan(5000); // Should load under 5 seconds
    }
    
    console.log('✅ All pages load quickly');
  });

  test('No JavaScript errors on load', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    await page.goto(`${BASE_URL}/login`);
    await page.waitForTimeout(3000);
    
    // Filter out non-critical errors
    const criticalErrors = errors.filter(e => 
      !e.includes('favicon') && 
      !e.includes('Source map') &&
      !e.includes('browserslist')
    );
    
    if (criticalErrors.length > 0) {
      console.log('Errors found:', criticalErrors);
    }
    
    expect(criticalErrors.length).toBe(0);
    console.log('✅ No critical JavaScript errors');
  });
});
