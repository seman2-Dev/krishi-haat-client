/**
 * REAL-SERVER-CODE integration (stand-in storage). Every test here talks to krishihaat-server's actual routes through the client.
 * Labels: LOCAL-RUNTIME (stand-in). Not MongoDB / Atlas / Google / SSLCommerz / deployment.
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const seed = () => JSON.parse(readFileSync('test-results/real-seed.json', 'utf8')) as { openIds: string[]; dispatchedId: string };
let n = 0;
const uniq = (p: string) => `${p}${Date.now().toString(36)}${n++}@example.com`;

async function register(page: Page, o: { email: string; role?: 'operator'; farm?: string; password?: string }) {
  await page.goto('/register');
  if (o.role) await page.getByLabel('I am a farmer').check({ force: true });
  await page.getByLabel('Full name').fill('Test Person');
  await page.getByLabel('Email').fill(o.email);
  await page.getByLabel('Mobile number').fill('01712345678');
  await page.getByLabel('District').selectOption('Dhaka');
  if (o.role) await page.getByLabel('Farm name').fill(o.farm ?? 'Test Farm');
  await page.getByLabel('Password', { exact: true }).fill(o.password ?? 'Passw0rd');
  await page.getByLabel('Confirm password').fill(o.password ?? 'Passw0rd');
  await page.getByRole('button', { name: 'Create account' }).click();
}

test.describe('authentication against the real server code', () => {
  test('buyer registers, is signed in, survives reload, then logs out', async ({ page }) => {
    await register(page, { email: uniq('buyer') });
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await expect(page.getByTestId('dashboard-shell')).toBeVisible();
    await page.reload();                                   // R-12 against the real session cookie + JWT flow
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await expect(page.getByTestId('dashboard-shell')).toBeVisible();
    await page.goto('/');
    await page.getByRole('button', { name: 'Account menu' }).click();
    await expect(page.getByRole('menuitem', { name: /dashboard/i })).toHaveAttribute('href', '/dashboard/user');
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await expect(page.getByTestId('site-navbar').getByRole('link', { name: 'Login' })).toBeVisible();
    await page.goto('/dashboard/user');
    await expect(page).toHaveURL(/\/login\?next=/);
  });

  test('farmer registers with farm name and lands on the operator dashboard', async ({ page }) => {
    await register(page, { email: uniq('farmer'), role: 'operator', farm: 'Sunrise Farm' });
    await expect(page).toHaveURL(/\/dashboard\/operator$/);
    await page.goto('/dashboard/user');                    // wrong role -> own dashboard
    await expect(page).toHaveURL(/\/dashboard\/operator$/);
  });

  test('duplicate email is rejected with a friendly message', async ({ page, context }) => {
    const email = uniq('dup');
    await register(page, { email });
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await context.clearCookies();
    await register(page, { email });
    await expect(page.getByText(/already exists/i).first()).toBeVisible();
    await expect(page).toHaveURL(/\/register$/);
  });

  test('login: wrong password shows an error; right password honours a safe next', async ({ page, context }) => {
    const email = uniq('login');
    await register(page, { email });
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await context.clearCookies();
    await page.goto('/dashboard/user');
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard%2Fuser$/);
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('WrongPass1');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByText('Incorrect email or password.').first()).toBeVisible();
    await page.getByLabel('Password').fill('Passw0rd');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/\/dashboard\/user$/);
  });

  test('an unsafe next parameter is ignored after login', async ({ page, context }) => {
    const email = uniq('evil');
    await register(page, { email });
    await context.clearCookies();
    await page.goto('/login?next=https%3A%2F%2Fevil.example%2F');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('Passw0rd');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(/localhost:3101\/dashboard\/user$/);
  });
});

test.describe('public batch browsing against the real server code', () => {
  test('home shows the latest in-stock batches', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('batch-card')).toHaveCount(6);
  });

  test('listing: 9 per page, page 2 has the rest, URL is reload-safe', async ({ page }) => {
    await page.goto('/batches');
    await expect(page.getByTestId('batch-card')).toHaveCount(9);
    await expect(page.getByText('Showing 9 of 12 batches')).toBeVisible();
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByTestId('batch-card')).toHaveCount(3);
    await page.reload();
    await expect(page.getByTestId('batch-card')).toHaveCount(3);
  });

  test('search + category + district + sort combine and match the server', async ({ page }) => {
    await page.goto('/batches');
    await page.getByLabel('Category').selectOption('Fruit');
    await expect(page).toHaveURL(/category=Fruit/);
    const fruit = page.getByTestId('batch-card');
    await expect(fruit.first()).toBeVisible();
    for (const t of await fruit.allTextContents()) expect(t).toMatch(/Fruit/);
    await page.getByLabel('Sort by').selectOption('price-desc');
    await expect(page).toHaveURL(/sort=price-desc/);
    await expect(page.getByTestId('batch-card').nth(1)).toBeVisible(); // wait for the re-fetch to finish
    const prices = (await page.getByTestId('batch-card').allTextContents()).map((t) => Number(/৳([\d,]+(?:\.\d+)?)\s*\/kg/.exec(t)?.[1]?.replace(/,/g, '')));
    expect(prices.length).toBeGreaterThan(1);
    expect(prices.every(Number.isFinite)).toBe(true);
    expect([...prices].sort((a, b) => b - a)).toEqual(prices);
    await page.getByLabel('Search').fill('mango');
    await expect(page).toHaveURL(/search=mango/);
    for (const t of await page.getByTestId('batch-card').allTextContents()) expect(t.toLowerCase()).toContain('mango');
  });

  test('no match -> empty state; junk URL parameters do not break the page', async ({ page }) => {
    await page.goto('/batches?search=zzzznothingzzzz');
    await expect(page.getByText('No harvest batches found')).toBeVisible();
    await page.goto('/batches?category=Weapons&district=Atlantis&sort=oops&page=-5');
    await expect(page.getByTestId('batch-card')).toHaveCount(9);
  });

  test('a stale out-of-range page jumps to the last page', async ({ page }) => {
    await page.goto('/batches?page=99');
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByTestId('batch-card')).toHaveCount(3);
  });

  test('details: all fields, Dhaka harvest date, estimate, anonymous login prompt', async ({ page }) => {
    await page.goto('/batches');
    await expect(page.getByTestId('batch-card')).toHaveCount(9);
    // A click that lands before hydration can be dropped; retry until navigation happens (observed once as a flake).
    await expect(async () => {
      await page.getByTestId('batch-card').first().getByRole('link', { name: /view details/i }).click({ timeout: 2000 });
      await expect(page).toHaveURL(/\/batches\/[0-9a-f]{24}$/, { timeout: 3000 });
    }).toPass({ timeout: 15000 });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Karim Farmer')).toBeVisible();
    await expect(page.getByText('Green Farm').first()).toBeVisible();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    await expect(page.getByRole('link', { name: 'Pre-order Now' })).toBeVisible();
    await page.reload();                                   // direct navigation/reload on a public dynamic route
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('buyer: order form validates quantity against the real batch limits (display only, nothing submitted)', async ({ page }) => {
    await register(page, { email: uniq('qtybuyer') });
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await page.goto(`/batches/${seed().openIds[0]}`);
    await page.getByLabel('Quantity (kg)').fill('1');
    await expect(page.getByRole('alert').filter({ hasText: 'minimum order is 5 kg' })).toBeVisible();
    await page.getByLabel('Quantity (kg)').fill('101');
    await expect(page.getByRole('alert').filter({ hasText: 'Only 100 kg is available' })).toBeVisible();
    await page.getByLabel('Quantity (kg)').fill('10');
    await expect(page.getByTestId('estimate')).toContainText('Estimated total');
    await expect(page.getByRole('button', { name: 'Pre-order Now' })).toBeDisabled();
  });

  test('logged-out Pre-order Now -> login -> back on the same batch (B-06)', async ({ page, context }) => {
    const email = uniq('backto');
    await register(page, { email });
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await context.clearCookies();
    const id = seed().openIds[2];
    await page.goto(`/batches/${id}`);
    await page.getByRole('link', { name: 'Pre-order Now' }).click();
    await expect(page).toHaveURL(new RegExp(`/login\\?next=%2Fbatches%2F${id}$`));
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('Passw0rd');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page).toHaveURL(new RegExp(`/batches/${id}$`));
    await expect(page.getByLabel('Quantity (kg)')).toBeVisible();
  });

  test('logged-in users opening /login or /register are sent to their dashboard (L-16)', async ({ page }) => {
    await register(page, { email: uniq('l16') });
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await page.goto('/login');
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await page.goto('/register');
    await expect(page).toHaveURL(/\/dashboard\/user$/);
  });

  test('details: a dispatched batch resolves with a clear "no longer open" state', async ({ page }) => {
    await page.goto(`/batches/${seed().dispatchedId}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Dispatched hilsa batch' })).toBeVisible();
    await expect(page.getByText(/no longer open for pre-orders/i)).toBeVisible();
    await expect(page.getByLabel('Quantity (kg)')).toHaveCount(0);
  });

  test('details: unknown and malformed ids show Batch not found', async ({ page }) => {
    for (const id of ['000000000000000000000000', 'not-an-id']) {
      await page.goto(`/batches/${id}`);
      await expect(page.getByText('Batch not found')).toBeVisible();
    }
  });

  test('role-aware panel: buyer sees a disabled pre-order, farmer sees a notice', async ({ page, context }) => {
    const id = seed().openIds[1];
    await register(page, { email: uniq('panelbuyer') });
    await expect(page).toHaveURL(/\/dashboard\/user$/);
    await page.goto(`/batches/${id}`);
    await expect(page.getByRole('button', { name: 'Pre-order Now' })).toBeDisabled();
    await context.clearCookies();
    await register(page, { email: uniq('panelfarmer'), role: 'operator' });
    await expect(page).toHaveURL(/\/dashboard\/operator$/);
    await page.goto(`/batches/${id}`);
    await expect(page.getByText(/Only buyers can place orders/)).toBeVisible();
  });
});
