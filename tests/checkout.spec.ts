import { test, expect } from '@playwright/test';

// Business rule under test: a coupon discounts the subtotal only. Shipping is never discounted.
test.describe('Checkout coupon (critical journey)', () => {
  test('SAVE10 takes 10% off the subtotal and leaves shipping alone', async ({ page }) => {
    await page.goto('/');
    await page.locator('#qty').fill('2');
    await page.locator('#qty').press('Tab');
    await page.locator('#coupon').fill('SAVE10');
    await page.getByRole('button', { name: 'Apply' }).click();

    await expect(page.getByRole('status')).toHaveText('Coupon applied');
    await expect(page.locator('#subtotal')).toHaveText('$48.00');
    await expect(page.locator('#shipping')).toHaveText('$5.00');
    // 10% of $48.00 is $4.80. Correct total: 48.00 + 5.00 - 4.80 = 48.20
    await expect(page.locator('#discount')).toHaveText('-$4.80');
    await expect(page.locator('#total')).toHaveText('$48.20');
  });

  test('no coupon: total is subtotal plus shipping', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#total')).toHaveText('$29.00');
  });

  test('invalid coupon gives no discount', async ({ page }) => {
    await page.goto('/');
    await page.locator('#coupon').fill('NOPE');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.locator('#discount')).toHaveText('-$0.00');
  });
});
