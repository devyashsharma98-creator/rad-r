import { test, expect } from '@playwright/test';

const BASE_URL = 'https://rad-room-planner.vercel.app';

test.describe('Issue Verification Tests', () => {
  test('Customer logout button is visible', async ({ page }) => {
    console.log('Testing customer logout button visibility...');
    
    // Login as customer
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('button', { name: /Demo Player/i }).click();
    
    // Wait for dashboard
    await page.waitForURL('**/app/dashboard', { timeout: 15000 });
    
    // Check if logout button is visible in sidebar
    const logoutButton = page.locator('button', { hasText: 'Logout' }).first();
    await expect(logoutButton).toBeVisible();
    
    console.log('✅ Logout button is visible in customer sidebar');
    
    await page.screenshot({ path: 'test-results/customer-logout-visible.png' });
  });

  test('Admin/Owner can access admin panel', async ({ page }) => {
    console.log('Testing admin access...');
    
    // Login as admin
    await page.goto(`${BASE_URL}/login`);
    await page.getByRole('button', { name: /Demo Owner/i }).click();
    
    // Wait for admin panel
    await page.waitForURL('**/admin/overview', { timeout: 15000 });
    
    // Verify we're on admin panel (check for admin-specific content)
    const adminContent = page.locator('text=Overview').first();
    await expect(adminContent).toBeVisible();
    
    // Check for role badge (Owner or Staff)
    const roleBadge = page.locator('text=/Owner|Staff/i').first();
    await expect(roleBadge).toBeVisible();
    
    console.log('✅ Admin/Owner can access admin panel');
    
    await page.screenshot({ path: 'test-results/admin-access-working.png' });
  });
});
