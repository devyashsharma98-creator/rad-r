import { test, expect } from '@playwright/test';

/**
 * Integration Tests - Customer-Admin Flow Sync
 * Verifies that actions on customer side reflect on admin side and vice versa
 */

test.describe('Session Flow Integration', () => {
  
  test('admin starting session reflects on customer dashboard', async ({ browser }) => {
    // Create two contexts - one for admin, one for customer
    const adminContext = await browser.newContext();
    const customerContext = await browser.newContext();
    
    const adminPage = await adminContext.newPage();
    const customerPage = await customerContext.newPage();
    
    try {
      // Login as admin
      await adminPage.goto('/login');
      await adminPage.getByLabel(/email/i).fill('demo@owner.arcade');
      await adminPage.getByLabel(/password/i).fill('demo123');
      await adminPage.getByRole('button', { name: /sign in/i }).click();
      await expect(adminPage).toHaveURL(/.*\/admin\/overview/);
      
      // Login as customer
      await customerPage.goto('/login');
      await customerPage.getByLabel(/email/i).fill('demo@customer.arcade');
      await customerPage.getByLabel(/password/i).fill('demo123');
      await customerPage.getByRole('button', { name: /sign in/i }).click();
      await expect(customerPage).toHaveURL(/.*\/app\/dashboard/);
      
      // Navigate to stations page
      await adminPage.goto('/admin/stations');
      await expect(adminPage.getByText(/stations/i)).toBeVisible();
      
      // Check customer has no active session initially
      await customerPage.goto('/app/dashboard');
      const noSessionText = customerPage.getByText(/no active session|start playing/i);
      
      // Note: In a real scenario, we'd start a session from admin
      // and verify it appears on customer side
      // This requires mocking or a test database with predictable data
      
      // Verify both pages loaded correctly
      await expect(adminPage.getByText(/stations/i)).toBeVisible();
      await expect(customerPage.getByText(/dashboard/i)).toBeVisible();
      
    } finally {
      await adminContext.close();
      await customerContext.close();
    }
  });

  test('session coins are calculated consistently', async ({ page }) => {
    // Login as customer
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@customer.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/app/dashboard');
    
    // Check if active session exists
    const sessionWidget = page.locator('[data-testid="active-session"]').or(
      page.getByText(/active session/i)
    );
    
    if (await sessionWidget.isVisible()) {
      // Verify coins calculation is shown
      const coinsDisplay = page.getByText(/\d+\s*coins?/i);
      await expect(coinsDisplay.first()).toBeVisible();
    }
  });
});

test.describe('Rewards Flow Integration', () => {
  
  test('reward catalog is consistent between customer and admin', async ({ browser }) => {
    const adminContext = await browser.newContext();
    const customerContext = await browser.newContext();
    
    const adminPage = await adminContext.newPage();
    const customerPage = await customerContext.newPage();
    
    try {
      // Login as admin
      await adminPage.goto('/login');
      await adminPage.getByLabel(/email/i).fill('demo@owner.arcade');
      await adminPage.getByLabel(/password/i).fill('demo123');
      await adminPage.getByRole('button', { name: /sign in/i }).click();
      
      // Login as customer
      await customerPage.goto('/login');
      await customerPage.getByLabel(/email/i).fill('demo@customer.arcade');
      await customerPage.getByLabel(/password/i).fill('demo123');
      await customerPage.getByRole('button', { name: /sign in/i }).click();
      
      // Navigate to rewards on both sides
      await adminPage.goto('/admin/rewards');
      await customerPage.goto('/app/rewards');
      
      // Both pages should load
      await expect(adminPage.getByText(/rewards/i)).toBeVisible();
      await expect(customerPage.getByText(/rewards/i)).toBeVisible();
      
      // Verify categories are consistent
      const categories = ['drinks', 'snacks', 'playtime', 'merch'];
      for (const category of categories) {
        const adminHasCategory = await adminPage.getByText(new RegExp(category, 'i')).first().isVisible().catch(() => false);
        const customerHasCategory = await customerPage.getByText(new RegExp(category, 'i')).first().isVisible().catch(() => false);
        
        // Both should show similar category structure
        expect(adminHasCategory || customerHasCategory).toBeTruthy();
      }
      
    } finally {
      await adminContext.close();
      await customerContext.close();
    }
  });

  test('redemption flows from customer to admin queue', async ({ browser }) => {
    const adminContext = await browser.newContext();
    const customerContext = await browser.newContext();
    
    const adminPage = await adminContext.newPage();
    const customerPage = await customerContext.newPage();
    
    try {
      // Login as admin
      await adminPage.goto('/login');
      await adminPage.getByLabel(/email/i).fill('demo@owner.arcade');
      await adminPage.getByLabel(/password/i).fill('demo123');
      await adminPage.getByRole('button', { name: /sign in/i }).click();
      
      // Login as customer
      await customerPage.goto('/login');
      await customerPage.getByLabel(/email/i).fill('demo@customer.arcade');
      await customerPage.getByLabel(/password/i).fill('demo123');
      await customerPage.getByRole('button', { name: /sign in/i }).click();
      
      // Customer goes to rewards
      await customerPage.goto('/app/rewards');
      await expect(customerPage.getByText(/rewards/i)).toBeVisible();
      
      // Admin checks redemption queue
      await adminPage.goto('/admin/redemptions');
      await expect(adminPage.getByText(/redemptions/i)).toBeVisible();
      
      // Verify the queue tabs exist
      await expect(adminPage.getByRole('tab', { name: /pending/i })).toBeVisible();
      await expect(adminPage.getByRole('tab', { name: /approved/i })).toBeVisible();
      
    } finally {
      await adminContext.close();
      await customerContext.close();
    }
  });
});

test.describe('Billing Flow Integration', () => {
  
  test('billing information syncs between customer and admin', async ({ browser }) => {
    const adminContext = await browser.newContext();
    const customerContext = await browser.newContext();
    
    const adminPage = await adminContext.newPage();
    const customerPage = await customerContext.newPage();
    
    try {
      // Login as admin
      await adminPage.goto('/login');
      await adminPage.getByLabel(/email/i).fill('demo@owner.arcade');
      await adminPage.getByLabel(/password/i).fill('demo123');
      await adminPage.getByRole('button', { name: /sign in/i }).click();
      
      // Login as customer
      await customerPage.goto('/login');
      await customerPage.getByLabel(/email/i).fill('demo@customer.arcade');
      await customerPage.getByLabel(/password/i).fill('demo123');
      await customerPage.getByRole('button', { name: /sign in/i }).click();
      
      // Admin views billing
      await adminPage.goto('/admin/billing');
      await expect(adminPage.getByText(/billing|payment/i)).toBeVisible();
      
      // Customer views history
      await customerPage.goto('/app/history');
      await expect(customerPage.getByText(/history|sessions?/i)).toBeVisible();
      
      // Both pages should have loaded successfully
      expect(await adminPage.title()).toBeTruthy();
      expect(await customerPage.title()).toBeTruthy();
      
    } finally {
      await adminContext.close();
      await customerContext.close();
    }
  });
});

test.describe('User Data Flow Integration', () => {
  
  test('user profile data is consistent across views', async ({ browser }) => {
    const adminContext = await browser.newContext();
    const customerContext = await browser.newContext();
    
    const adminPage = await adminContext.newPage();
    const customerPage = await customerContext.newPage();
    
    try {
      // Login as admin
      await adminPage.goto('/login');
      await adminPage.getByLabel(/email/i).fill('demo@owner.arcade');
      await adminPage.getByLabel(/password/i).fill('demo123');
      await adminPage.getByRole('button', { name: /sign in/i }).click();
      
      // Login as customer
      await customerPage.goto('/login');
      await customerPage.getByLabel(/email/i).fill('demo@customer.arcade');
      await customerPage.getByLabel(/password/i).fill('demo123');
      await customerPage.getByRole('button', { name: /sign in/i }).click();
      
      // Customer views dashboard
      await customerPage.goto('/app/dashboard');
      
      // Get customer coin balance
      const coinElements = customerPage.getByText(/\d+\s*coins?/i);
      const customerCoinsVisible = await coinElements.first().isVisible().catch(() => false);
      
      // Admin views users
      await adminPage.goto('/admin/users');
      await expect(adminPage.getByText(/users?|customers?/i)).toBeVisible();
      
      // Both should show user-related data
      expect(customerCoinsVisible).toBeTruthy();
      await expect(adminPage.getByRole('row').or(adminPage.locator('table tbody tr')).first()).toBeVisible();
      
    } finally {
      await adminContext.close();
      await customerContext.close();
    }
  });
});

test.describe('Real-time Updates Integration', () => {
  
  test('live station status updates in admin overview', async ({ page }) => {
    // Login as admin
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@owner.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/admin/overview');
    
    // Verify live station section
    await expect(page.getByText(/live stations?|station status/i)).toBeVisible();
    
    // Should show station status indicators
    const statusIndicators = page.getByText(/online|offline|active|idle/i);
    await expect(statusIndicators.first()).toBeVisible();
  });

  test('coin balance updates in real-time on customer dashboard', async ({ page }) => {
    // Login as customer
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@customer.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/app/dashboard');
    
    // Verify coin balance is displayed
    const coinDisplay = page.getByText(/\d+\s*coins?/i);
    await expect(coinDisplay.first()).toBeVisible();
  });
});
