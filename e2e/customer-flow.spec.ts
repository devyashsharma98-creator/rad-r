import { test, expect } from '@playwright/test';

/**
 * Customer Flow Tests
 * Verifies all customer-facing features work correctly
 */

test.describe('Customer Dashboard Flow', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login as customer before each test
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@customer.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/.*\/app\/dashboard/);
  });

  test('dashboard displays player HUD with profile info', async ({ page }) => {
    // Verify profile section exists
    await expect(page.getByText(/player hud|profile|welcome/i)).toBeVisible();
    
    // Verify coin balance is displayed
    await expect(page.getByText(/coins?/i)).toBeVisible();
    
    // Verify XP progress bar
    await expect(page.getByText(/xp|experience/i)).toBeVisible();
    
    // Verify tier indicator
    await expect(page.getByText(/bronze|silver|gold|diamond/i)).toBeVisible();
  });

  test('active session widget displays correctly', async ({ page }) => {
    // Check if active session widget exists
    const sessionWidget = page.locator('[data-testid="active-session"]').or(
      page.getByText(/active session|current session/i)
    );
    
    // Widget should be visible (either showing active session or "no active session" state)
    await expect(sessionWidget).toBeVisible();
  });

  test('daily missions are displayed', async ({ page }) => {
    await expect(page.getByText(/daily missions?|missions?|tasks?/i)).toBeVisible();
    
    // Should show mission items
    const missionItems = page.locator('[data-testid="mission-item"]').or(
      page.locator('text=/play|redeem|earn/i')
    );
    
    // At least one mission should be visible
    await expect(missionItems.first()).toBeVisible();
  });

  test('streak banner shows login streak info', async ({ page }) => {
    await expect(page.getByText(/streak|login streak/i)).toBeVisible();
    
    // Should show streak count or start streak message
    const streakInfo = page.getByText(/\d+ day|start streak/i);
    await expect(streakInfo).toBeVisible();
  });

  test('quick actions are accessible', async ({ page }) => {
    // Look for quick action buttons
    const quickActions = page.getByRole('button').filter({ hasText: /book|reward|leaderboard|refer/i });
    
    // Should have at least some quick actions
    const count = await quickActions.count();
    expect(count).toBeGreaterThan(0);
  });

  test('navigation menu works for all customer pages', async ({ page }) => {
    const pages = [
      { path: '/app/dashboard', name: 'dashboard' },
      { path: '/app/rewards', name: 'rewards' },
      { path: '/app/achievements', name: 'achievements' },
      { path: '/app/leaderboard', name: 'leaderboard' },
      { path: '/app/history', name: 'history' },
    ];

    for (const { path, name } of pages) {
      // Navigate via URL
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`.*${path}`));
      
      // Verify page content loaded
      await expect(page.getByText(new RegExp(name, 'i')).first()).toBeVisible();
    }
  });
});

test.describe('Customer Rewards Flow', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@customer.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await page.goto('/app/rewards');
  });

  test('rewards page displays catalog', async ({ page }) => {
    await expect(page.getByText(/rewards?|store|catalog/i)).toBeVisible();
    
    // Should show reward categories or items
    await expect(page.getByText(/drinks?|snacks?|playtime|merch/i).first()).toBeVisible();
  });

  test('rewards show coin costs', async ({ page }) => {
    // Look for coin values on rewards
    const coinElements = page.getByText(/\d+\s*coins?/i);
    const count = await coinElements.count();
    expect(count).toBeGreaterThan(0);
  });

  test('can view achievement page', async ({ page }) => {
    await page.goto('/app/achievements');
    
    await expect(page.getByText(/achievements?|badges?/i)).toBeVisible();
    
    // Should show achievement categories
    await expect(page.getByText(/easy|weekly|legendary/i).first()).toBeVisible();
  });

  test('can view leaderboard', async ({ page }) => {
    await page.goto('/app/leaderboard');
    
    await expect(page.getByText(/leaderboard|rankings?/i)).toBeVisible();
    
    // Should show weekly or all-time tabs
    await expect(page.getByText(/weekly|hall of fame/i).first()).toBeVisible();
  });

  test('can view history page', async ({ page }) => {
    await page.goto('/app/history');
    
    await expect(page.getByText(/history|sessions?/i)).toBeVisible();
    
    // Should show session or redemption history tabs
    await expect(page.getByRole('tab').first()).toBeVisible();
  });
});
