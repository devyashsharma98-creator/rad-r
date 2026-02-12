import { test, expect } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'https://rad-room-planner.vercel.app';

test.describe('Demo Login Tests', () => {
  test('Demo Player button creates account and logs in', async ({ page }) => {
    console.log('🎮 Testing Demo Player login...');
    
    // Go to login page
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');
    
    // Take screenshot before clicking
    await page.screenshot({ path: 'test-results/demo-login-before.png' });
    
    // Click Demo Player button
    const demoPlayerBtn = page.getByRole('button', { name: /Demo Player/i });
    await expect(demoPlayerBtn).toBeVisible();
    
    console.log('✅ Demo Player button found, clicking...');
    await demoPlayerBtn.click();
    
    // Wait for navigation or error
    try {
      // Wait for either dashboard redirect or error toast
      await Promise.race([
        page.waitForURL('**/app/dashboard', { timeout: 15000 }),
        page.waitForSelector('[data-testid="toast"]', { timeout: 15000 })
      ]);
      
      const currentUrl = page.url();
      
      if (currentUrl.includes('/app/dashboard')) {
        console.log('✅ Demo Player logged in successfully!');
        await page.screenshot({ path: 'test-results/demo-player-success.png' });
        expect(currentUrl).toContain('/app/dashboard');
      } else {
        // Check for error message
        const errorToast = await page.locator('[data-testid="toast"]').textContent();
        console.log('❌ Error occurred:', errorToast);
        await page.screenshot({ path: 'test-results/demo-player-error.png' });
        throw new Error(`Demo login failed: ${errorToast}`);
      }
    } catch (error) {
      console.log('❌ Test error:', error);
      await page.screenshot({ path: 'test-results/demo-player-fail.png' });
      throw error;
    }
  });

  test('Demo Owner button creates account and logs in', async ({ page }) => {
    console.log('👑 Testing Demo Owner login...');
    
    // Go to login page
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');
    
    // Click Demo Owner button
    const demoOwnerBtn = page.getByRole('button', { name: /Demo Owner/i });
    await expect(demoOwnerBtn).toBeVisible();
    
    console.log('✅ Demo Owner button found, clicking...');
    await demoOwnerBtn.click();
    
    // Wait for navigation
    try {
      await Promise.race([
        page.waitForURL('**/admin/overview', { timeout: 15000 }),
        page.waitForSelector('[data-testid="toast"]', { timeout: 15000 })
      ]);
      
      const currentUrl = page.url();
      
      if (currentUrl.includes('/admin/overview')) {
        console.log('✅ Demo Owner logged in successfully!');
        await page.screenshot({ path: 'test-results/demo-owner-success.png' });
        expect(currentUrl).toContain('/admin/overview');
      } else {
        const errorToast = await page.locator('[data-testid="toast"]').textContent();
        console.log('❌ Error occurred:', errorToast);
        await page.screenshot({ path: 'test-results/demo-owner-error.png' });
        throw new Error(`Demo login failed: ${errorToast}`);
      }
    } catch (error) {
      console.log('❌ Test error:', error);
      await page.screenshot({ path: 'test-results/demo-owner-fail.png' });
      throw error;
    }
  });
});
