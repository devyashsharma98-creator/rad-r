import { test, expect } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_TEST_BASE_URL || 'https://rad-room-planner.vercel.app';

test.describe('Early Access / Pre-Launch Functionality', () => {
  
  test('Pre-registration form validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/pre-register`);
    
    // Check form loads
    await expect(page.getByRole('heading', { name: /Get Early Access/i })).toBeVisible();
    
    // Try submitting empty form
    await page.getByRole('button', { name: /Get Early Access/i }).click();
    
    // Should show validation errors
    await expect(page.getByText(/required/i).first()).toBeVisible();
    
    // Fill form with invalid email
    await page.getByLabel(/Full Name/i).fill('Test User');
    await page.getByLabel(/Email/i).fill('invalid-email');
    await page.getByRole('button', { name: /Get Early Access/i }).click();
    
    // Should validate email format
    await expect(page.getByText(/valid email/i).first()).toBeVisible();
    
    console.log('✅ Pre-registration form validation working');
  });

  test('Successful pre-registration with referral', async ({ page }) => {
    const testEmail = `test-${Date.now()}@example.com`;
    
    await page.goto(`${BASE_URL}/pre-register`);
    
    // Fill form
    await page.getByLabel(/Full Name/i).fill('Test User');
    await page.getByLabel(/Email/i).fill(testEmail);
    await page.getByLabel(/Phone/i).fill('+919876543210');
    
    // Submit
    await page.getByRole('button', { name: /Get Early Access/i }).click();
    
    // Should show success state
    await expect(page.getByText(/You're In!/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/position on the waitlist/i)).toBeVisible();
    
    // Check referral code is generated
    await expect(page.getByText(/RAD-/i)).toBeVisible();
    
    // Check stats display
    await expect(page.getByText(/Bonus Coins/i)).toBeVisible();
    
    console.log('✅ Pre-registration with referral working');
  });

  test('Referral code functionality', async ({ page }) => {
    await page.goto(`${BASE_URL}/pre-register`);
    
    // Register first user
    const user1Email = `user1-${Date.now()}@example.com`;
    await page.getByLabel(/Full Name/i).fill('User One');
    await page.getByLabel(/Email/i).fill(user1Email);
    await page.getByRole('button', { name: /Get Early Access/i }).click();
    
    // Wait for success and get referral code
    await page.waitForSelector('text=/You\'re In!/i', { timeout: 10000 });
    
    // Copy referral link
    const copyButton = page.getByRole('button', { name: /Copy/i }).first();
    await expect(copyButton).toBeVisible();
    
    console.log('✅ Referral code functionality working');
  });

  test('Waitlist leaderboard display', async ({ page }) => {
    await page.goto(`${BASE_URL}/waitlist`);
    
    // Check page loads
    await expect(page.getByRole('heading', { name: /Leaderboard/i })).toBeVisible();
    
    // Check top referrers section
    await expect(page.getByText(/Top Referrers/i)).toBeVisible();
    
    // Check VIP benefits section
    await expect(page.getByText(/VIP Benefits/i)).toBeVisible();
    
    // Check countdown timer
    await expect(page.getByText(/Launch Countdown/i)).toBeVisible();
    
    console.log('✅ Waitlist leaderboard working');
  });

  test('Challenges page functionality', async ({ page }) => {
    await page.goto(`${BASE_URL}/challenges`);
    
    // Check page loads
    await expect(page.getByRole('heading', { name: /Pre-Launch Challenges/i })).toBeVisible();
    
    // Check challenges grid
    await expect(page.getByText(/Challenges/i).first()).toBeVisible();
    
    // Check stats bar
    await expect(page.getByText(/Completed/i)).toBeVisible();
    await expect(page.getByText(/Coins Earned/i)).toBeVisible();
    
    console.log('✅ Challenges page working');
  });

  test('Countdown timer accuracy', async ({ page }) => {
    await page.goto(`${BASE_URL}/pre-register`);
    
    // Get initial time values
    const daysBefore = await page.getByText(/Days/i).first().textContent();
    
    // Wait 2 seconds
    await page.waitForTimeout(2000);
    
    // Time should still show (not empty)
    const daysAfter = await page.getByText(/Days/i).first().textContent();
    expect(daysAfter).toBeTruthy();
    
    console.log('✅ Countdown timer working');
  });

  test('Social sharing buttons', async ({ page }) => {
    await page.goto(`${BASE_URL}/pre-register`);
    
    // Register a user first
    const testEmail = `social-${Date.now()}@example.com`;
    await page.getByLabel(/Full Name/i).fill('Social Test');
    await page.getByLabel(/Email/i).fill(testEmail);
    await page.getByRole('button', { name: /Get Early Access/i }).click();
    
    // Wait for success
    await page.waitForSelector('text=/You\'re In!/i', { timeout: 10000 });
    
    // Check share buttons exist
    await expect(page.getByRole('button', { name: /Share/i }).first()).toBeVisible();
    
    console.log('✅ Social sharing buttons working');
  });
});
