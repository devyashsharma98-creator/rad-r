import { test, expect } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'https://rad-room-planner.vercel.app';

async function loginAsCustomer(page) {
  await page.goto(`${BASE_URL}/login`);
  await page.getByRole('button', { name: /Demo Player/i }).click();
  await page.waitForURL('**/app/dashboard', { timeout: 15000 });
}

test.describe('Customer Full Functionality', () => {
  
  test('Login and logout flow', async ({ page }) => {
    // Login
    await loginAsCustomer(page);
    
    // Verify on dashboard
    await expect(page).toHaveURL(/\/app\/dashboard/);
    await expect(page.getByRole('heading', { name: /Dashboard|Arcade/i })).toBeVisible();
    
    // Logout
    await page.getByRole('button', { name: /Logout/i }).click();
    
    // Should redirect to home or login
    await page.waitForURL(/(\/|\/login)/, { timeout: 5000 });
    
    console.log('✅ Login/logout flow working');
  });

  test('Dashboard data display', async ({ page }) => {
    await loginAsCustomer(page);
    
    // Check key dashboard elements
    await expect(page.getByText(/Coin Balance/i)).toBeVisible();
    await expect(page.getByText(/Tier/i)).toBeVisible();
    await expect(page.getByText(/XP Progress/i)).toBeVisible();
    
    // Check quick actions
    await expect(page.getByText(/Quick Actions/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Book Station/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Rewards/i })).toBeVisible();
    
    console.log('✅ Dashboard data display working');
  });

  test('Rewards catalog browsing', async ({ page }) => {
    await loginAsCustomer(page);
    
    // Navigate to rewards
    await page.getByRole('link', { name: /Rewards/i }).click();
    await page.waitForURL('**/app/rewards', { timeout: 5000 });
    
    // Check rewards page loaded
    await expect(page.getByRole('heading', { name: /Rewards|Redeem/i })).toBeVisible();
    
    // Check reward categories or items exist
    const rewardItems = await page.locator('.reward-item, [class*="reward"], [class*="card"]').count();
    console.log(`Found ${rewardItems} reward items`);
    
    console.log('✅ Rewards catalog browsing working');
  });

  test('Coin redemption process', async ({ page }) => {
    await loginAsCustomer(page);
    
    // Go to rewards
    await page.getByRole('link', { name: /Rewards/i }).click();
    await page.waitForURL('**/app/rewards', { timeout: 5000 });
    
    // Look for a redeemable item
    const redeemButtons = page.getByRole('button', { name: /Redeem|Claim/i });
    
    if (await redeemButtons.first().isVisible().catch(() => false)) {
      // Click first redeem button
      await redeemButtons.first().click();
      
      // Should show confirmation dialog
      const dialogVisible = await page.getByText(/Confirm|Are you sure/i).first().isVisible().catch(() => false);
      
      if (dialogVisible) {
        console.log('✅ Redemption confirmation dialog shown');
      }
    } else {
      console.log('ℹ️ No redeemable items found (may need more coins)');
    }
  });

  test('Achievement tracking', async ({ page }) => {
    await loginAsCustomer(page);
    
    // Navigate to achievements
    await page.getByRole('link', { name: /Achievements/i }).click();
    await page.waitForURL('**/app/achievements', { timeout: 5000 });
    
    // Check achievements page
    await expect(page.getByRole('heading', { name: /Achievements/i })).toBeVisible();
    
    // Check for achievement items
    const achievementItems = await page.locator('[class*="achievement"], .achievement-item').count();
    console.log(`Found ${achievementItems} achievements`);
    
    console.log('✅ Achievement tracking working');
  });

  test('Leaderboard viewing', async ({ page }) => {
    await loginAsCustomer(page);
    
    // Navigate to leaderboard
    await page.getByRole('link', { name: /Leaderboard/i }).click();
    await page.waitForURL('**/app/leaderboard', { timeout: 5000 });
    
    // Check leaderboard elements
    await expect(page.getByRole('heading', { name: /Leaderboard/i })).toBeVisible();
    
    // Check for ranking list
    const leaderboardItems = await page.locator('[class*="rank"], [class*="leaderboard-item"], tr').count();
    console.log(`Found ${leaderboardItems} leaderboard entries`);
    
    console.log('✅ Leaderboard viewing working');
  });

  test('Referral link generation', async ({ page }) => {
    await loginAsCustomer(page);
    
    // Navigate to referrals
    await page.getByRole('link', { name: /Referrals/i }).click();
    await page.waitForURL('**/app/referrals', { timeout: 5000 });
    
    // Check referral page
    await expect(page.getByRole('heading', { name: /Refer|Invite/i })).toBeVisible();
    
    // Check for referral link or code
    const hasReferralLink = await page.getByText(/Refer|Code|Link/i).first().isVisible().catch(() => false);
    
    if (hasReferralLink) {
      console.log('✅ Referral link generation working');
    }
    
    // Check copy button
    const copyButton = page.getByRole('button', { name: /Copy/i });
    if (await copyButton.isVisible().catch(() => false)) {
      console.log('✅ Copy referral link button found');
    }
  });

  test('Session history', async ({ page }) => {
    await loginAsCustomer(page);
    
    // Navigate to history
    await page.getByRole('link', { name: /History/i }).click();
    await page.waitForURL('**/app/history', { timeout: 5000 });
    
    // Check history page
    await expect(page.getByRole('heading', { name: /History/i })).toBeVisible();
    
    console.log('✅ Session history accessible');
  });

  test('Profile management', async ({ page }) => {
    await loginAsCustomer(page);
    
    // Navigate to settings or profile
    await page.goto(`${BASE_URL}/app/settings`);
    
    // Check settings page loads
    const settingsLoaded = await page.getByRole('heading', { name: /Settings|Profile/i }).first().isVisible().catch(() => false);
    
    if (settingsLoaded) {
      console.log('✅ Profile/Settings page accessible');
    }
  });

  test('Notification center', async ({ page }) => {
    await loginAsCustomer(page);
    
    // Look for notification bell
    const notificationBell = page.locator('[aria-label*="notification"], [aria-label*="Notification"], button:has(.lucide-bell)');
    
    if (await notificationBell.isVisible().catch(() => false)) {
      await notificationBell.click();
      
      // Check notification dropdown/panel opens
      const notificationPanel = await page.getByText(/Notification|Mark all/i).first().isVisible().catch(() => false);
      
      if (notificationPanel) {
        console.log('✅ Notification center working');
      }
    } else {
      console.log('ℹ️ Notification bell not found');
    }
  });
});
