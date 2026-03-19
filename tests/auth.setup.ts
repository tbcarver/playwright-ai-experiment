import { test as setup, expect, Page } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

async function solveCloudflare(page: Page) {
  if (page.url().includes('challenge-platform') || (await page.title()).includes('Just a moment')) {
    await page.waitForTimeout(5000);
    const frames = page.frames();
    for (const frame of frames) {
      const checkbox = frame.locator('input[type="checkbox"], #challenge-stage input').first();
      if (await checkbox.isVisible()) {
        await checkbox.click().catch(() => {});
      }
    }
    await page.waitForTimeout(5000);
  }
}

setup('authenticate', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });

  await page.goto('https://staging.fashionphile.com/');
  
  // Staging Password
  if (await page.getByRole('button', { name: 'Enter Using Password' }).isVisible()) {
    await page.getByRole('button', { name: 'Enter Using Password' }).click();
    await page.getByLabel('Your password').fill('fp2025vision');
    await page.getByRole('button', { name: 'Enter', exact: true }).click();
  }

  await page.waitForURL('https://staging.fashionphile.com/');

  // Login
  await page.goto('https://staging.fashionphile.com/customer_authentication/login?locale=en&region_country=US&signinaction=1&return_to=%2F');
  
  await solveCloudflare(page);

  const emailInput = page.locator('input[type="email"], input[name="customer[email]"], #customer_email').first();
  if (await emailInput.isVisible({ timeout: 15000 }).catch(() => false)) {
    await emailInput.fill('tyler.carver+shopify@fashionphile.com');
    await page.locator('input[type="password"], input[name="customer[password]"], #customer_password').first().fill('MyTest!112222');
    await page.locator('button:has-text("Sign in"), input[type="submit"][value="Sign in"]').first().click();
  }

  await solveCloudflare(page);

  // Wait for login to complete
  await page.waitForURL('https://staging.fashionphile.com/', { timeout: 30000 });
  
  await page.context().storageState({ path: authFile });
});
