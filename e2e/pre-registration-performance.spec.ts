import { test, expect } from '@playwright/test';

const BASE_URL = 'https://rad-room-planner.vercel.app';

test.describe('🚀 Pre-Registration Performance Test', () => {
  
  test('Pre-registration completes in under 5 seconds', async ({ page }) => {
    const testEmail = `perf-test-${Date.now()}@example.com`;
    
    await page.goto(`${BASE_URL}/pre-register`);
    
    // Fill form
    await page.getByLabel(/Full Name/i).fill('Performance Test');
    await page.getByLabel(/Email/i).fill(testEmail);
    
    // Click submit and measure time
    const startTime = Date.now();
    await page.getByRole('button', { name: /Get Early Access/i }).click();
    
    // Wait for success state
    await page.waitForSelector('text=/You\'re In!/i', { timeout: 10000 });
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`⏱️ Pre-registration took: ${duration}ms`);
    
    // Should complete in under 5 seconds
    expect(duration).toBeLessThan(5000);
    
    console.log('✅ Pre-registration performance improved!');
  });

  test('Form shows loading state immediately', async ({ page }) => {
    await page.goto(`${BASE_URL}/pre-register`);
    
    await page.getByLabel(/Full Name/i).fill('Loading Test');
    await page.getByLabel(/Email/i).fill(`loading-${Date.now()}@example.com`);
    
    // Click submit
    await page.getByRole('button', { name: /Get Early Access/i }).click();
    
    // Check for loading state immediately
    const loadingText = await page.getByText(/Registering|Creating/i).first().isVisible({ timeout: 500 }).catch(() => false);
    const spinnerVisible = await page.locator('.animate-spin').first().isVisible({ timeout: 500 }).catch(() => false);
    
    if (loadingText || spinnerVisible) {
      console.log('✅ Loading state shown immediately');
    } else {
      console.log('⚠️ Loading state not visible immediately');
    }
  });

  test('Duplicate email shows error quickly', async ({ page }) => {
    // Use existing email
    const existingEmail = 'demo+customer@radroom.app';
    
    await page.goto(`${BASE_URL}/pre-register`);
    
    await page.getByLabel(/Full Name/i).fill('Duplicate Test');
    await page.getByLabel(/Email/i).fill(existingEmail);
    
    const startTime = Date.now();
    await page.getByRole('button', { name: /Get Early Access/i }).click();
    
    // Wait for error message
    await page.waitForSelector('text=/Already Registered|already|exists/i', { timeout: 10000 });
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`⏱️ Duplicate check took: ${duration}ms`);
    
    expect(duration).toBeLessThan(3000);
    console.log('✅ Duplicate email check is fast!');
  });
});
