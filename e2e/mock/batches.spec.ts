/**
 * MOCK-API tests (e2e/mock-api.mjs). They prove client UI states (loading/empty/error/sold-out/responsive) that are awkward to force on a real server.
 * They are NOT evidence of real server integration: see e2e/real/integration.spec.ts for that.
 */
import { expect, test } from '@playwright/test';

test.describe('home page content (mock API)', () => {
  test('hero CTAs, 6 latest in-stock cards, 4-step How it Works, category section', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Browse Harvests' })).toHaveAttribute('href', '/batches');
    await expect(page.getByRole('link', { name: 'Sell Your Harvest' })).toHaveAttribute('href', '/register');
    await expect(page.getByTestId('batch-card')).toHaveCount(6);
    const steps = page.getByRole('region', { name: 'How it works' }).getByRole('listitem');
    await expect(steps).toHaveCount(4);
    for (const t of ['Choose a Harvest', 'Pre-order in kg', 'Pay Securely', 'Get It Delivered After Harvest']) await expect(page.getByRole('heading', { name: new RegExp(t) })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Shop by category' })).toBeVisible();
  });
  test('home excludes sold-out batches (inStock=true)', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('batch-card')).toHaveCount(6);
    await expect(page.getByText('Sold Out')).toHaveCount(0);
  });
});

test.describe('batch UI states on a mock API', () => {
  test('listing renders 9 cards, a Sold Out badge, equal card heights per row and a broken image falls back', async ({ page }) => {
    await page.goto('/batches?sort=price-asc'); // the sold-out mock batch (b04) is within the 9 cheapest
    const cards = page.getByTestId('batch-card');
    await expect(cards).toHaveCount(9);
    await expect(page.getByText('Sold Out').first()).toBeVisible();
    // Row 1 cards must have identical heights (equal-height grid).
    const heights = await cards.evaluateAll((els) => els.slice(0, 3).map((e) => Math.round(e.getBoundingClientRect().height)));
    expect(new Set(heights).size).toBe(1);
    // image host is unreachable in the mock: the illustration fallback must appear instead of a broken <img>
    await expect(cards.first().locator('svg[role="img"]')).toBeVisible();
  });
  test('server error shows an error state with Retry (search=__fail)', async ({ page }) => {
    await page.goto('/batches?search=__fail');
    await expect(page.getByRole('alert').filter({ hasText: 'could not load harvest batches' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  });
  test('server down (request aborted) shows a network error, not a blank page', async ({ page }) => {
    await page.route('**/api/batches*', (r) => r.abort());
    await page.goto('/batches');
    await expect(page.getByText(/could not reach the server/i)).toBeVisible();
  });
  test('slow response shows skeletons first', async ({ page }) => {
    await page.route('**/api/batches*', async (r) => { await new Promise((x) => setTimeout(x, 800)); await r.continue(); });
    await page.goto('/batches');
    await expect(page.getByTestId('batch-skeletons')).toBeVisible();
    await expect(page.getByTestId('batch-card').first()).toBeVisible();
  });
  test('details: sold-out batch shows the reason and no quantity form', async ({ page }) => {
    await page.goto('/batches/b04');
    await expect(page.getByText('This batch is sold out.')).toBeVisible();
    await expect(page.getByLabel('Quantity (kg)')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Sold Out' })).toBeDisabled();
  });
  test('details: 500 shows an error state; unknown id shows Batch not found', async ({ page }) => {
    await page.goto('/batches/broken');
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
    await page.goto('/batches/nope');
    await expect(page.getByText('Batch not found')).toBeVisible();
  });
  test('registration form validates on the client before any request', async ({ page }) => {
    let signUpCalls = 0;
    await page.route('**/api/auth/sign-up/email', (r) => { signUpCalls++; void r.abort(); });
    await page.goto('/register');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Select your district' })).toBeVisible();
    expect(signUpCalls).toBe(0);
  });
  test('login/register links preserve next', async ({ page }) => {
    await page.goto('/login?next=%2Fbatches%2Fb01');
    await expect(page.getByRole('link', { name: 'Create an account' })).toHaveAttribute('href', '/register?next=%2Fbatches%2Fb01');
  });
});

for (const [name, width] of [['mobile', 375], ['tablet', 768], ['desktop', 1280]] as const) {
  test.describe(`responsive ${name} (${width}px) - public pages on mock API`, () => {
    test.use({ viewport: { width, height: 900 } });
    for (const path of ['/', '/batches', '/batches/b01', '/login', '/register', '/about']) {
      test(`${path}: no horizontal overflow`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        await page.screenshot({ path: `test-results/p5-${name}${path === '/' ? '-home' : path.replace(/\//g, '-')}.png`, fullPage: true });
      });
    }
    test('batch grid column count follows the breakpoint', async ({ page }) => {
      await page.goto('/batches');
      const cards = page.getByTestId('batch-card');
      await expect(cards).toHaveCount(9);
      const tops = await cards.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
      const perRow = tops.filter((t) => t === tops[0]).length;
      expect(perRow).toBe(width >= 1024 ? 3 : width >= 640 ? 2 : 1);
    });
  });
}
