import { test, expect, Page } from '@playwright/test';

const HOME_URL = 'https://www.fashionphile.com/';
const CART_URL = 'https://www.fashionphile.com/cart';

async function dismissCommonModals(page: Page): Promise<void> {
  const dismissors: Array<() => Promise<void>> = [
    async () => {
      await page.getByRole('button', { name: /accept|allow all|got it|agree/i }).first().click({ timeout: 5000 });
    },
    async () => {
      await page.getByRole('button', { name: /close|no thanks|not now/i }).first().click({ timeout: 5000 });
    },
    async () => {
      await page.locator('[aria-label*="close" i], [data-testid*="close" i]').first().click({ timeout: 5000 });
    },
  ];

  for (const dismiss of dismissors) {
    await dismiss().catch(() => {});
  }
}

test('add-to-cart-gemini: load page, find first product, add to cart and verify', async ({ page }) => {
  test.slow();
  // 1. Load the page
  await page.goto(HOME_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await dismissCommonModals(page);

  // 2. Find the first product link
  // We look for links containing /products/ in the main content area
  const productLink = page.locator('main a[href*="/products/"]').first();
  await expect(productLink).toBeVisible({ timeout: 15000 });
  
  const productUrl = await productLink.getAttribute('href');
  expect(productUrl).not.toBeNull();
  
  // 3. Browse to that product's page
  await productLink.click();
  await page.waitForURL(/\/products\//);
  await dismissCommonModals(page);

  // 4. Add it to cart
  const addToBagButton = page.getByRole('button', { name: /add to (bag|cart)/i }).first();
  await expect(addToBagButton).toBeVisible();
  await addToBagButton.click();

  // 5. Go to the cart page
  // Sometimes a side-cart opens, or we can just navigate to /cart
  await page.goto(CART_URL, { waitUntil: 'domcontentloaded' });
  await dismissCommonModals(page);

  // 6. Verify it is in the cart
  // Check for the presence of a cart item that links back to the product or contains common cart item selectors
  const cartItem = page.locator('table row, [class*="cart-item"], [data-testid*="cart-item"]').first();
  await expect(cartItem).toBeVisible({ timeout: 15000 });
});
