import { test, expect } from '@playwright/test';

/**
 * Authentication Flow Tests
 * Verifies login/signup works for both customer and admin roles
 */

test.describe('Authentication Flows', () => {
  
  test('customer can login with demo account', async ({ page }) => {
    await page.goto('/login');
    
    // Wait for login form
    await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();
    
    // Use demo customer credentials
    await page.getByLabel(/email/i).fill('demo@customer.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Should redirect to dashboard
    await expect(page).toHaveURL(/.*\/app\/dashboard/);
    
    // Verify customer layout elements
    await expect(page.getByText(/rad room/i)).toBeVisible();
    await expect(page.getByText(/dashboard/i)).toBeVisible();
  });

  test('admin can login with demo account', async ({ page }) => {
    await page.goto('/login');
    
    // Use demo owner credentials
    await page.getByLabel(/email/i).fill('demo@owner.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Should redirect to admin overview
    await expect(page).toHaveURL(/.*\/admin\/overview/);
    
    // Verify admin layout elements
    await expect(page.getByText(/control room/i)).toBeVisible();
    await expect(page.getByText(/stations/i)).toBeVisible();
  });

  test('protected routes redirect to login when not authenticated', async ({ page }) => {
    // Try accessing customer dashboard without login
    await page.goto('/app/dashboard');
    
    // Should redirect to login
    await expect(page).toHaveURL(/.*\/login/);
    
    // Try accessing admin page without login
    await page.goto('/admin/overview');
    
    // Should redirect to login
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('customer cannot access admin routes', async ({ page }) => {
    // Login as customer
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@customer.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    
    await expect(page).toHaveURL(/.*\/app\/dashboard/);
    
    // Try to access admin route
    await page.goto('/admin/overview');
    
    // Should be redirected (likely to customer dashboard or show access denied)
    const currentUrl = page.url();
    expect(currentUrl).not.toContain('/admin/overview');
  });

  test('logout redirects to login page', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('demo@customer.arcade');
    await page.getByLabel(/password/i).fill('demo123');
    await page.getByRole('button', { name: /sign in/i }).click();
    
    await expect(page).toHaveURL(/.*\/app\/dashboard/);
    
    // Click logout (usually in user menu)
    await page.getByRole('button', { name: /user menu|account/i }).click();
    await page.getByRole('menuitem', { name: /logout|sign out/i }).click();
    
    // Should redirect to login
    await expect(page).toHaveURL(/.*\/login/);
  });
});
