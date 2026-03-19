import { test, expect, Page, Locator } from '@playwright/test';

const HOME_URL = 'https://www.fashionphile.com/';
const CART_URL = 'https://www.fashionphile.com/cart';

async function dismissCommonModals(page: Page): Promise<void> {
  const dismissors: Array<() => Promise<void>> = [
    async () => {
      await page.getByRole('button', { name: /accept|allow all|got it|agree/i }).first().click({ timeout: 3000 });
    },
    async () => {
      await page.getByRole('button', { name: /close|no thanks|not now/i }).first().click({ timeout: 3000 });
    },
    async () => {
      await page.locator('[aria-label*="close" i], [data-testid*="close" i]').first().click({ timeout: 3000 });
    },
  ];

  for (const dismiss of dismissors) {
    await dismiss().catch(() => {});
  }
}

function productCandidates(page: Page): Locator {
  return page.locator('main a[href*="/products/"]');
}

async function collectProductUrls(page: Page, limit = 20): Promise<string[]> {
  const urls = await productCandidates(page).evaluateAll((links) => {
    const seen = new Set<string>();
    const values: string[] = [];
    for (const link of links) {
      const href = link.getAttribute('href');
      if (!href || seen.has(href)) continue;
      seen.add(href);
      values.push(href);
    }
    return values;
  });
  return urls.slice(0, limit);
}

test('add first product to cart from homepage and verify cart has an item', async ({ page }) => {
  test.slow();

  await page.goto(HOME_URL, { waitUntil: 'domcontentloaded' });
  await dismissCommonModals(page);

  let urls = await collectProductUrls(page);
  if (urls.length === 0) {
    await page.goto(`${HOME_URL}collections/new-arrivals`, { waitUntil: 'domcontentloaded' });
    await dismissCommonModals(page);
    urls = await collectProductUrls(page);
  }
  expect(urls.length).toBeGreaterThan(0);

  let selectedProductUrl = '';
  let productTitle = '';

  for (const maybeRelativeUrl of urls) {
    const absoluteUrl = new URL(maybeRelativeUrl, HOME_URL).toString();
    await page.goto(absoluteUrl, { waitUntil: 'domcontentloaded' });
    await dismissCommonModals(page);

    const addToCartButton = page.getByRole('button', { name: /add to cart/i }).first();
    const isVisible = await addToCartButton.isVisible().catch(() => false);
    const isEnabled = isVisible ? await addToCartButton.isEnabled().catch(() => false) : false;

    if (!isVisible || !isEnabled) {
      continue;
    }

    selectedProductUrl = page.url();
    productTitle = ((await page.locator('h1').first().textContent().catch(() => '')) || selectedProductUrl)
      .trim()
      .replace(/\s+/g, ' ');

    await addToCartButton.click();
    break;
  }

  expect(selectedProductUrl).not.toBe('');

  const viewCartButton = page.getByRole('link', { name: /view cart|cart/i }).first();
  if (await viewCartButton.isVisible().catch(() => false)) {
    await viewCartButton.click();
  } else {
    await page.goto(CART_URL, { waitUntil: 'domcontentloaded' });
  }

  await expect(page).toHaveURL(/cart/i);

  const cartItemCandidates = page.locator(
    [
      '[data-testid*="cart-item" i]',
      '[class*="cart-item" i]',
      'a[href*="/products/"]',
      'a[href*="/product/"]',
      '[class*="line-item" i]',
    ].join(', ')
  );
  await expect(cartItemCandidates.first()).toBeVisible({ timeout: 30000 });

  if (productTitle && !productTitle.includes('fashionphile.com')) {
    const titleToken = productTitle.split(' ').slice(0, 4).join(' ');
    await expect(page.getByText(titleToken, { exact: false }).first()).toBeVisible({ timeout: 30000 });
  }

  if (selectedProductUrl) {
    await expect(page.locator(`a[href="${selectedProductUrl}"]`).first()).toBeVisible({ timeout: 10000 }).catch(() => {});
  }
});
