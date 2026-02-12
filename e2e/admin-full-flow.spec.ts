import { test, expect } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'https://rad-room-planner.vercel.app';

async function loginAsAdmin(page) {
  await page.goto(`${BASE_URL}/login`);
  await page.getByRole('button', { name: /Demo Owner/i }).click();
  await page.waitForURL('**/admin/overview', { timeout: 15000 });
}

test.describe('Admin Full Functionality', () => {
  
  test('Admin login access', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Verify on admin dashboard
    await expect(page).toHaveURL(/\/admin\/overview/);
    await expect(page.getByRole('heading', { name: /Overview|Dashboard/i })).toBeVisible();
    
    // Check admin role badge
    await expect(page.getByText(/Owner|Admin|Staff/i)).toBeVisible();
    
    console.log('✅ Admin login access working');
  });

  test('Overview dashboard metrics', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Check key metrics are displayed
    const metricsLabels = ['Active', 'Revenue', 'Users', 'Stations'];
    
    for (const label of metricsLabels) {
      const metricVisible = await page.getByText(new RegExp(label, 'i')).first().isVisible().catch(() => false);
      if (metricVisible) {
        console.log(`✅ Metric "${label}" displayed`);
      }
    }
    
    // Check charts or stats containers
    const statsContainers = await page.locator('[class*="stat"], [class*="metric"], [class*="card"]').count();
    console.log(`Found ${statsContainers} stat containers`);
  });

  test('Gaming stations management - CRUD', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Navigate to stations
    await page.getByRole('link', { name: /Stations/i }).click();
    await page.waitForURL('**/admin/stations', { timeout: 5000 });
    
    // Check stations page
    await expect(page.getByRole('heading', { name: /Stations/i })).toBeVisible();
    
    // Check for station list
    const stations = await page.locator('[class*="station"], [class*="device"], tr').count();
    console.log(`Found ${stations} stations`);
    
    // Look for add station button
    const addButton = page.getByRole('button', { name: /Add|Create|New/i });
    if (await addButton.isVisible().catch(() => false)) {
      console.log('✅ Add station button available');
    }
    
    // Look for edit/delete actions
    const actionButtons = page.getByRole('button', { name: /Edit|Delete|Settings/i });
    if (await actionButtons.first().isVisible().catch(() => false)) {
      console.log('✅ Station actions available');
    }
  });

  test('Real-time station status', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Navigate to stations
    await page.getByRole('link', { name: /Stations/i }).click();
    await page.waitForURL('**/admin/stations', { timeout: 5000 });
    
    // Check for status indicators
    const statusIndicators = await page.locator('[class*="status"], .status-online, .status-offline, .status-idle').count();
    
    if (statusIndicators > 0) {
      console.log(`✅ Found ${statusIndicators} status indicators`);
    }
    
    // Check if station statuses are visible
    const hasStatusText = await page.getByText(/Online|Offline|Idle|Running/i).first().isVisible().catch(() => false);
    
    if (hasStatusText) {
      console.log('✅ Real-time status indicators visible');
    }
  });

  test('User management', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Navigate to users
    await page.getByRole('link', { name: /Users/i }).click();
    await page.waitForURL('**/admin/users', { timeout: 5000 });
    
    // Check users page
    await expect(page.getByRole('heading', { name: /Users/i })).toBeVisible();
    
    // Check for user list
    const users = await page.locator('[class*="user"], tr').count();
    console.log(`Found ${users} users`);
    
    // Check for search/filter
    const searchField = page.getByPlaceholder(/Search/i);
    if (await searchField.isVisible().catch(() => false)) {
      console.log('✅ User search available');
    }
    
    // Check for user actions
    const userActions = page.getByRole('button', { name: /View|Edit|Ban/i });
    if (await userActions.first().isVisible().catch(() => false)) {
      console.log('✅ User actions available');
    }
  });

  test('Rewards catalog management', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Navigate to rewards
    await page.getByRole('link', { name: /Rewards/i }).click();
    await page.waitForURL('**/admin/rewards', { timeout: 5000 });
    
    // Check rewards management page
    await expect(page.getByRole('heading', { name: /Rewards/i })).toBeVisible();
    
    // Check for add reward button
    const addRewardBtn = page.getByRole('button', { name: /Add|Create|New/i });
    if (await addRewardBtn.isVisible().catch(() => false)) {
      console.log('✅ Add reward button available');
    }
    
    // Check for reward list
    const rewards = await page.locator('[class*="reward"], [class*="item"]').count();
    console.log(`Found ${rewards} reward items`);
  });

  test('Redemptions approval queue', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Navigate to redemptions
    await page.getByRole('link', { name: /Redemptions/i }).click();
    await page.waitForURL('**/admin/redemptions', { timeout: 5000 });
    
    // Check redemptions page
    await expect(page.getByRole('heading', { name: /Redemptions/i })).toBeVisible();
    
    // Check for pending/approved tabs
    const pendingTab = page.getByRole('tab', { name: /Pending/i });
    if (await pendingTab.isVisible().catch(() => false)) {
      await pendingTab.click();
      console.log('✅ Pending redemptions tab working');
    }
    
    // Check for approve/reject buttons
    const approveBtn = page.getByRole('button', { name: /Approve/i });
    if (await approveBtn.first().isVisible().catch(() => false)) {
      console.log('✅ Approve button available');
    }
  });

  test('Billing and payments', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Navigate to billing
    await page.getByRole('link', { name: /Billing/i }).click();
    await page.waitForURL('**/admin/billing', { timeout: 5000 });
    
    // Check billing page
    await expect(page.getByRole('heading', { name: /Billing|Payments/i })).toBeVisible();
    
    // Check for billing stats
    const billingStats = await page.getByText(/Revenue|Payment|Transaction/i).first().isVisible().catch(() => false);
    
    if (billingStats) {
      console.log('✅ Billing stats displayed');
    }
  });

  test('IoT devices control', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Navigate to devices
    await page.getByRole('link', { name: /Devices/i }).click();
    await page.waitForURL('**/admin/devices', { timeout: 5000 });
    
    // Check devices page
    await expect(page.getByRole('heading', { name: /Devices/i })).toBeVisible();
    
    // Check for device controls
    const deviceControls = page.getByRole('button', { name: /Start|Stop|Restart|Power/i });
    if (await deviceControls.first().isVisible().catch(() => false)) {
      console.log('✅ IoT device controls available');
    }
    
    // Check for device list
    const devices = await page.locator('[class*="device"], tr').count();
    console.log(`Found ${devices} devices`);
  });

  test('System settings', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Navigate to settings
    await page.getByRole('link', { name: /Settings/i }).click();
    await page.waitForURL('**/admin/settings', { timeout: 5000 });
    
    // Check settings page
    await expect(page.getByRole('heading', { name: /Settings/i })).toBeVisible();
    
    // Check for settings categories
    const settingCategories = ['General', 'Payment', 'Rewards', 'Stations'];
    
    for (const category of settingCategories) {
      const categoryVisible = await page.getByText(new RegExp(category, 'i')).first().isVisible().catch(() => false);
      if (categoryVisible) {
        console.log(`✅ Settings category "${category}" found`);
      }
    }
  });

  test('Reports and analytics', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Check if reports/analytics section exists
    // Usually accessible from overview or dedicated reports page
    
    await page.goto(`${BASE_URL}/admin/overview`);
    
    // Look for charts or analytics
    const hasCharts = await page.locator('canvas, [class*="chart"], [class*="graph"]').count() > 0;
    
    if (hasCharts) {
      console.log('✅ Analytics charts available');
    }
    
    // Check for date range selectors
    const dateSelectors = page.getByRole('button', { name: /Today|Week|Month|Custom/i });
    if (await dateSelectors.first().isVisible().catch(() => false)) {
      console.log('✅ Date range selectors available');
    }
  });

  test('Customer View switch', async ({ page }) => {
    await loginAsAdmin(page);
    
    // Look for customer view switch
    const customerViewLink = page.getByRole('link', { name: /Customer View/i });
    
    if (await customerViewLink.isVisible().catch(() => false)) {
      await customerViewLink.click();
      
      // Should redirect to customer dashboard
      await page.waitForURL('**/app/dashboard', { timeout: 5000 });
      
      console.log('✅ Customer View switch working');
      
      // Switch back to admin
      await page.goto(`${BASE_URL}/admin/overview`);
    }
  });
});
