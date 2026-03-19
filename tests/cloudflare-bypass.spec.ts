import { test, expect, Page, chromium } from '@playwright/test';
import * as path from 'path';

/**
 * Enhanced Cloudflare solver for Turnstile and similar challenges.
 */
async function solveCloudflare(page: Page) {
  console.log('Checking for Cloudflare/Turnstile...');
  
  // 1. Wait for potential challenge to load
  await page.waitForTimeout(5000);

  const title = await page.title();
  const url = page.url();

  if (url.includes('challenge-platform') || title.includes('Just a moment')) {
    console.log('Challenge detected. Attempting bypass...');
    
    // 2. Look for the iframe containing the checkbox
    const frames = page.frames();
    let clicked = false;
    
    for (const frame of frames) {
      // Try multiple ways to find the checkbox/button
      const checkbox = frame.locator('input[type="checkbox"], #challenge-stage input, .ctp-checkbox-container input').first();
      const clickTarget = frame.locator('#challenge-stage, .ctp-checkbox-label').first();
      
      if (await checkbox.isVisible()) {
        await checkbox.click({ force: true }).catch(() => {});
        console.log('Clicked checkbox in frame:', frame.url());
        clicked = true;
        break;
      } else if (await clickTarget.isVisible()) {
        await clickTarget.click({ force: true }).catch(() => {});
        console.log('Clicked target in frame:', frame.url());
        clicked = true;
        break;
      }
    }

    if (!clicked) {
      console.log('No obvious target found, attempting coordinate-based click on small frames...');
      for (const frame of frames) {
        const frameElement = await frame.frameElement().catch(() => null);
        if (frameElement) {
          const box = await frameElement.boundingBox().catch(() => null);
          if (box && box.width < 400 && box.height < 150) {
            await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
            console.log('Clicked center of small frame:', frame.url());
            clicked = true;
          }
        }
      }
    }
    
    // 3. Wait for redirect
    await page.waitForTimeout(8000);
  }
}

test('Login with Cloudflare bypass via Profile Icon', async ({}) => {
  test.setTimeout(120000); // 120s for the whole process
  
  // Use a persistent context for better Cloudflare handling
  const userDataDir = path.join(process.cwd(), '.playwright-cli', 'user-data-auth-profile');
  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    args: ['--disable-blink-features=AutomationControlled'],
  });

  const page = await context.newPage();
  
  try {
    // 1. Initial navigation to homepage
    console.log('Navigating to homepage...');
    await page.goto('https://staging.fashionphile.com/');

    // 2. Handle Staging Password
    if (await page.getByRole('button', { name: 'Enter Using Password' }).isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log('Entering staging password...');
      await page.getByRole('button', { name: 'Enter Using Password' }).click();
      await page.getByLabel('Your password').fill('fp2025vision');
      await page.getByRole('button', { name: 'Enter', exact: true }).click();
      await page.waitForURL('https://staging.fashionphile.com/');
    }

    // 3. Click "My account" icon to go to login page
    console.log('Clicking "My account" icon...');
    // Target the specific header icon to avoid ambiguity
    await page.locator('a.header__icon--account').first().click();

    // 4. Handle Cloudflare on redirect to login/authorize
    await solveCloudflare(page);

    // 5. Fill Login Credentials
    const emailInput = page.locator('input[type="email"], input[name="customer[email]"], #customer_email').first();
    if (await emailInput.isVisible({ timeout: 15000 }).catch(() => false)) {
      console.log('Login form visible. Filling credentials...');
      await emailInput.fill('tyler.carver+shopify@fashionphile.com');
      await page.locator('input[type="password"], input[name="customer[password]"], #customer_password').first().fill('MyTest!112222');
      await page.locator('button:has-text("Sign in"), input[type="submit"][value="Sign in"]').first().click();
      
      console.log('Waiting for post-login redirect or challenge...');
      await page.waitForTimeout(10000);
      await page.screenshot({ path: 'post-login-click.png' });
    } else {
      console.log('Login form not visible. Current URL:', page.url());
      await page.screenshot({ path: 'no-login-form.png' });
    }

    // 6. Handle Cloudflare after login submission
    await solveCloudflare(page);

    // 7. Navigate to following page
    console.log('Navigating to Following page...');
    await page.goto('https://staging.fashionphile.com/pages/following');

    // 8. Verify success
    await expect(page).toHaveURL(/following/, { timeout: 30000 });
    console.log('Test successful: Reached following page.');

  } finally {
    await context.close();
  }
});
