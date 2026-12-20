import { expect, test, type Page } from '@playwright/test';

const COOKIE = 'better-auth.session_token';
const signIn = async (page: Page, value: string) => page.context().addCookies([{ name: COOKIE, value, url: 'http://127.0.0.1:3100' }]);

test.describe('public pages', () => {
  test('home renders navbar, content and footer', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('site-navbar')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Fresh harvests');
    await expect(page.getByTestId('site-footer')).toContainText(`© ${new Date().getFullYear()} KrishiHaat`);
  });
  test('unknown route shows the custom 404 with Back to Home', async ({ page }) => {
    const res = await page.goto('/definitely-not-a-page');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'This field is empty' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to Home' }).click();
    await expect(page).toHaveURL(/\/$/);
  });
  test('logged-out visitor sees Login and Register', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('site-navbar').getByRole('link', { name: 'Login' })).toBeVisible();
  });
});

test.describe('private routes', () => {
  test('no session cookie: middleware redirects /dashboard/user to /login?next=', async ({ page }) => {
    await page.goto('/dashboard/user');
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard%2Fuser$/);
  });
  test('RELOAD on a private route with a valid session stays on the page (R-12)', async ({ page }) => {
    await signIn(page, 'user');
    await page.goto('/dashboard/user');
    await expect(page.getByTestId('dashboard-shell')).toBeVisible();
    await page.reload();
    await expect(page.getByTestId('dashboard-shell')).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard\/user$/);
  });
  test('stale cookie (server says no session) is redirected to login', async ({ page }) => {
    await signIn(page, 'expired');
    await page.goto('/dashboard/user');
    await expect(page).toHaveURL(/\/login\?next=/);
  });
  test('server failure shows an error with Retry and does NOT redirect', async ({ page }) => {
    await signIn(page, 'fail');
    await page.goto('/dashboard/user');
    await expect(page.getByRole('alert').filter({ hasText: 'could not check your session' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard\/user$/);
  });
  test('wrong role is sent to the user\'s own dashboard', async ({ page }) => {
    await signIn(page, 'operator');
    await page.goto('/dashboard/admin');
    await expect(page).toHaveURL(/\/dashboard\/operator$/);
  });
  test('/dashboard redirects each role to its dashboard and navbar shows the role badge', async ({ page }) => {
    await signIn(page, 'admin');
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/dashboard\/admin$/);
    await expect(page.getByTestId('dashboard-shell').getByText('Admin', { exact: true }).first()).toBeVisible();
  });
  test('logout from the navbar dropdown clears the session', async ({ page }) => {
    await signIn(page, 'user');
    await page.goto('/');
    await page.getByRole('button', { name: 'Account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await expect(page.getByTestId('site-navbar').getByRole('link', { name: 'Login' })).toBeVisible();
  });
});

for (const [name, width, height] of [['mobile', 375, 800], ['tablet', 768, 1024], ['desktop', 1280, 800]] as const) {
  test.describe(`responsive ${name} (${width}px)`, () => {
    test.use({ viewport: { width, height } });
    for (const path of ['/', '/styleguide', '/nonexistent']) {
      test(`${path} has no horizontal overflow`, async ({ page }, info) => {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        await page.screenshot({ path: `test-results/${name}${path === '/' ? '-home' : path.replace('/', '-')}.png`, fullPage: true });
        void info;
      });
    }
    test('navigation affordance matches the breakpoint', async ({ page }) => {
      await page.goto('/');
      const burger = page.getByRole('button', { name: 'Open menu' });
      if (width < 768) { await expect(burger).toBeVisible(); await burger.click(); await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible(); }
      else { await expect(burger).toBeHidden(); await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible(); }
    });
    test('dashboard shell adapts (sidebar vs drawer)', async ({ page }) => {
      await signIn(page, 'user');
      await page.goto('/dashboard/user');
      await expect(page.getByTestId('dashboard-shell')).toBeVisible();
      const sidebar = page.getByRole('complementary', { name: 'Dashboard sidebar' });
      if (width < 768) await expect(sidebar).toBeHidden(); else await expect(sidebar).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await page.screenshot({ path: `test-results/${name}-dashboard.png` });
    });
  });
}

test('styleguide is gated: 404 when disabled is covered by unit logic; enabled here renders the design system', async ({ page }) => {
  await page.goto('/styleguide');
  await expect(page.getByRole('heading', { name: 'KrishiHaat design system' })).toBeVisible();
  await page.getByRole('button', { name: 'Open confirm dialog' }).click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('alertdialog')).toBeHidden();
});
