import { test, expect, Page } from '@playwright/test';

// spec: specs/RUN-1429_test_plan.md

const STAGING_URL = 'https://staging.fashionphile.com/pages/following';

async function solveCloudflare(page: Page) {
  if (page.url().includes('challenge-platform') || (await page.title()).includes('Just a moment')) {
    console.log('Cloudflare/Turnstile detected. Attempting bypass...');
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

test.describe('Saved Search Loading Logo Overlap Fix', () => {
  // Use the saved authentication state
  test.use({ storageState: 'playwright/.auth/user.json' });

  test.beforeEach(async ({ page }) => {
    // Realistic user agent
    await page.context().setExtraHTTPHeaders({
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    });
    
    await page.goto(STAGING_URL);
    await solveCloudflare(page);
  });

  test('Verify Saved Searches Pop-up on Following Page (Happy Path)', async ({ page }) => {
    // 1. Observe the loading state (FP logo) and the appearance of the pink 'Saved Searches' pop-up.
    const loadingLogo = page.locator('.loading-logo, [data-testid="loading-spinner"], #loading-spinner, .fp-loader').first();
    const savedSearchesPopup = page.locator('text=Saved Searches, .saved-searches-popover, [data-testid="saved-searches-popup"]').first();

    // Verification of visibility (at least one should be visible)
    await expect(loadingLogo.or(savedSearchesPopup)).toBeVisible({ timeout: 15000 });

    // Expected Outcome: No overlap
    if (await loadingLogo.isVisible() && await savedSearchesPopup.isVisible()) {
      const logoBox = await loadingLogo.boundingBox();
      const popupBox = await savedSearchesPopup.boundingBox();

      if (logoBox && popupBox) {
        const isOverlapping = !(
          logoBox.x + logoBox.width < popupBox.x ||
          popupBox.x + popupBox.width < logoBox.x ||
          logoBox.y + logoBox.height < popupBox.y ||
          popupBox.y + popupBox.height < logoBox.y
        );
        expect(isOverlapping, 'Loading logo and Saved Searches pop-up should not overlap').toBe(false);
      }
    }
  });

  test('Verify Mobile View (Edge Case)', async ({ page }) => {
    // 1. Set viewport to mobile.
    await page.setViewportSize({ width: 375, height: 667 });

    // 2. Navigate and handle verification
    await page.goto(STAGING_URL);
    await solveCloudflare(page);

    const loadingLogo = page.locator('.loading-logo, [data-testid="loading-spinner"], #loading-spinner, .fp-loader').first();
    const savedSearchesPopup = page.locator('text=Saved Searches, .saved-searches-popover, [data-testid="saved-searches-popup"]').first();

    await expect(loadingLogo.or(savedSearchesPopup)).toBeVisible({ timeout: 15000 });

    // Verify no overlap on mobile
    if (await loadingLogo.isVisible() && await savedSearchesPopup.isVisible()) {
      const logoBox = await loadingLogo.boundingBox();
      const popupBox = await savedSearchesPopup.boundingBox();

      if (logoBox && popupBox) {
        const isOverlapping = !(
          logoBox.x + logoBox.width < popupBox.x ||
          popupBox.x + popupBox.width < logoBox.x ||
          logoBox.y + logoBox.height < popupBox.y ||
          popupBox.y + popupBox.height < logoBox.y
        );
        expect(isOverlapping, 'Loading logo and Saved Searches pop-up should not overlap on mobile').toBe(false);
      }
    }
  });

  test('Verify Rapid Page Reload (Edge Case)', async ({ page }) => {
    await page.goto(STAGING_URL);
    await solveCloudflare(page);

    for (let i = 0; i < 3; i++) {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await solveCloudflare(page);

      const loadingLogo = page.locator('.loading-logo, [data-testid="loading-spinner"], #loading-spinner, .fp-loader').first();
      const savedSearchesPopup = page.locator('text=Saved Searches, .saved-searches-popover, [data-testid="saved-searches-popup"]').first();

      await expect(loadingLogo.or(savedSearchesPopup)).toBeVisible({ timeout: 15000 });

      if (await loadingLogo.isVisible() && await savedSearchesPopup.isVisible()) {
        const logoBox = await loadingLogo.boundingBox();
        const popupBox = await savedSearchesPopup.boundingBox();

        if (logoBox && popupBox) {
          const isOverlapping = !(
            logoBox.x + logoBox.width < popupBox.x ||
            popupBox.x + popupBox.width < logoBox.x ||
            logoBox.y + logoBox.height < popupBox.y ||
            popupBox.y + popupBox.height < logoBox.y
          );
          expect(isOverlapping, `Overlap detected on reload #${i + 1}`).toBe(false);
        }
      }
    }
  });
});
