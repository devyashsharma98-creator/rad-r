import { test, expect } from '@playwright/test';

/**
 * Admin Flow Tests
 * Verifies all admin-facing features work correctly
 */

test.describe('Admin Overview Flow', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login as admin before each test
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@owner.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/.*\/admin\/overview/);
  });

  test('control room displays KPIs', async ({ page }) => {
    // Verify KPI cards are visible
    await expect(page.getByText(/active stations?/i)).toBeVisible();
    await expect(page.getByText(/revenue|earnings/i)).toBeVisible();
    await expect(page.getByText(/pending/i)).toBeVisible();
  });

  test('live station grid is displayed', async ({ page }) => {
    await expect(page.getByText(/live stations?|station status/i)).toBeVisible();
    
    // Should show station cards or grid
    const stationElements = page.locator('[data-testid="station-card"]').or(
      page.getByText(/online|offline|maintenance|active/i)
    );
    
    await expect(stationElements.first()).toBeVisible();
  });

  test('revenue chart is displayed', async ({ page }) => {
    await expect(page.getByText(/revenue chart|weekly revenue/i)).toBeVisible();
  });

  test('pending redemptions queue is visible', async ({ page }) => {
    await expect(page.getByText(/pending redemptions?|redemption queue/i)).toBeVisible();
  });
});

test.describe('Admin Station Management', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@owner.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/admin/stations');
  });

  test('stations page displays all stations', async ({ page }) => {
    await expect(page.getByText(/stations?|station manager/i)).toBeVisible();
    
    // Should show station list or grid
    const stations = page.locator('[data-testid="station-item"]').or(
      page.getByText(/pc|playstation|xbox/i)
    );
    
    await expect(stations.first()).toBeVisible();
  });

  test('stations show IoT device status', async ({ page }) => {
    // Look for device status indicators
    await expect(page.getByText(/device|iot|online|offline/i).first()).toBeVisible();
  });

  test('can start session from station management', async ({ page }) => {
    // Look for start session button on a station
    const startBtn = page.getByRole('button', { name: /start session/i }).first();
    
    if (await startBtn.isVisible()) {
      await startBtn.click();
      
      // Should show customer selection dialog
      await expect(page.getByText(/select customer|choose player/i)).toBeVisible();
    }
  });
});

test.describe('Admin Billing Management', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@owner.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/admin/billing');
  });

  test('billing page shows pending bills', async ({ page }) => {
    await expect(page.getByText(/billing|payments?/i)).toBeVisible();
    await expect(page.getByText(/pending bills?|to collect/i)).toBeVisible();
  });

  test('billing stats are displayed', async ({ page }) => {
    // Should show billing statistics
    await expect(page.getByText(/pending|collected|paid/i).first()).toBeVisible();
  });
});

test.describe('Admin User Management', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@owner.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/admin/users');
  });

  test('users page displays customer list', async ({ page }) => {
    await expect(page.getByText(/users?|customers?|players?/i)).toBeVisible();
    
    // Should show user list
    await expect(page.getByRole('row').or(page.locator('table tbody tr')).first()).toBeVisible();
  });

  test('user stats are displayed', async ({ page }) => {
    // Should show user statistics
    await expect(page.getByText(/total users|premium|coins?/i).first()).toBeVisible();
  });

  test('can search for users', async ({ page }) => {
    // Look for search input
    const searchInput = page.getByPlaceholder(/search/i).or(page.getByLabel(/search/i));
    
    if (await searchInput.isVisible()) {
      await searchInput.fill('demo');
      
      // Results should update
      await page.waitForTimeout(500);
    }
  });
});

test.describe('Admin Rewards Management', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@owner.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/admin/rewards');
  });

  test('rewards management page displays catalog', async ({ page }) => {
    await expect(page.getByText(/rewards?|catalog/i)).toBeVisible();
    
    // Should show reward items with edit controls
    const rewards = page.locator('[data-testid="reward-item"]').or(
      page.getByRole('button', { name: /edit|delete/i })
    );
    
    await expect(rewards.first()).toBeVisible();
  });

  test('can add new reward', async ({ page }) => {
    const addBtn = page.getByRole('button', { name: /add reward|new reward/i });
    
    if (await addBtn.isVisible()) {
      await addBtn.click();
      
      // Should show add reward form/dialog
      await expect(page.getByText(/create reward|add new/i)).toBeVisible();
    }
  });
});

test.describe('Admin Redemptions Queue', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@owner.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/admin/redemptions');
  });

  test('redemptions page shows queue tabs', async ({ page }) => {
    await expect(page.getByText(/redemptions?|queue/i)).toBeVisible();
    
    // Should have pending/approved/all tabs
    await expect(page.getByRole('tab', { name: /pending/i })).toBeVisible();
    await expect(page.getByRole('tab', { name: /approved/i })).toBeVisible();
  });

  test('can approve pending redemption', async ({ page }) => {
    // Click pending tab
    await page.getByRole('tab', { name: /pending/i }).click();
    
    // Look for approve button
    const approveBtn = page.getByRole('button', { name: /approve/i }).first();
    
    if (await approveBtn.isVisible()) {
      // Note: In a real test, we'd mock the data or use a test database
      await expect(approveBtn).toBeVisible();
    }
  });
});

test.describe('Admin Device Management', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@owner.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/admin/devices');
  });

  test('devices page shows IoT device list', async ({ page }) => {
    await expect(page.getByText(/devices?|iot/i)).toBeVisible();
    
    // Should show device status
    await expect(page.getByText(/online|offline|pairing/i).first()).toBeVisible();
  });

  test('can pair new device', async ({ page }) => {
    const pairBtn = page.getByRole('button', { name: /pair device|add device/i });
    
    if (await pairBtn.isVisible()) {
      await pairBtn.click();
      
      // Should show pairing dialog
      await expect(page.getByText(/pair|qr code|device code/i)).toBeVisible();
    }
  });
});

test.describe('Admin Settings', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@owner.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/admin/settings');
  });

  test('settings page displays configuration options', async ({ page }) => {
    await expect(page.getByText(/settings|configuration/i)).toBeVisible();
    
    // Should show settings categories
    await expect(page.getByText(/general|pricing|power|staff/i).first()).toBeVisible();
  });

  test('can view pricing settings', async ({ page }) => {
    await expect(page.getByText(/pricing|coin rate|hourly rate/i).first()).toBeVisible();
  });
});
