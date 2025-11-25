import { test, expect } from '@playwright/test';

const uniqueSuffix = () => Date.now().toString();

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
});

const bootstrapSpa = async (page) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('header h1', { state: 'visible' });
};

const navigateToRegister = async (page) => {
  await bootstrapSpa(page);
  await page.getByRole('button', { name: 'Регистрация' }).click();
  await page.waitForSelector('form', { state: 'visible' });
};

const registerUser = async (page, { username, email, password }) => {
  await navigateToRegister(page);
  await page.getByLabel('Потребителско име').fill(username);
  await page.getByLabel('Имейл').fill(email);
  await page.getByLabel('Парола', { exact: true }).fill(password);
  await page.getByLabel('Потвърди парола').fill(password);
  await page.getByRole('button', { name: 'Регистрирай ме' }).click();
  await expect(page).toHaveURL(/#\/$/);
};

test('home view filters by name and type', async ({ page }) => {
  await bootstrapSpa(page);
  await expect(page.getByRole('heading', { name: 'PokéDex' })).toBeVisible();

  await page.waitForSelector('.grid .card', { state: 'visible' });
  const firstCardTitle = await page.locator('.card h3').first().innerText();
  const initialCount = await page.locator('.grid .card').count();

  await page.getByPlaceholder('bulbasaur...').fill(firstCardTitle);
  await expect(page.locator('.card h3')).toContainText(firstCardTitle);
  const filteredCount = await page.locator('.grid .card').count();
  expect(filteredCount).toBeLessThanOrEqual(initialCount);

  await page.getByPlaceholder('bulbasaur...').fill('');
  await page.getByLabel('Филтър по тип').selectOption('electric');
  const electricCount = await page.locator('.grid .card').count();
  expect(electricCount).toBeGreaterThan(0);
  await expect(page.locator('.grid .card .pill').first()).toContainText(/electric|custom/i);
});

test('registration shows greeting badge', async ({ page }) => {
  const suffix = uniqueSuffix();
  const username = `Trainer ${suffix}`;
  const email = `trainer${suffix}@test.local`;

  await registerUser(page, { username, email, password: 'secret123' });
  await expect(page.locator('.auth-badge')).toContainText(username);
});

test('logged-in user can create custom pokémon', async ({ page }) => {
  const suffix = uniqueSuffix();
  const email = `ash${suffix}@kanto.test`;
  const pokemonName = `Testchu-${suffix}`;

  await registerUser(page, { username: `Ash ${suffix}`, email, password: 'supersecret' });
  await page.getByRole('button', { name: 'Добави покемон' }).click();
  await expect(page).toHaveURL(/#\/create$/);

  await page.getByLabel('Име*').fill(pokemonName);
  await page.getByLabel('Тип*').fill('electric');
  await page.getByRole('button', { name: 'Създай покемон' }).click();
  await expect(page.getByRole('heading', { name: pokemonName })).toBeVisible();
  await expect(page.locator('.pill', { hasText: 'custom' })).toBeVisible();
});

test('owner can delete custom pokémon from details view', async ({ page }) => {
  const suffix = uniqueSuffix();
  const email = `misty${suffix}@kanto.test`;
  const pokemonName = `Mist-${suffix}`;

  await registerUser(page, { username: `Misty ${suffix}`, email, password: 'watersecret' });
  await page.getByRole('button', { name: 'Добави покемон' }).click();
  await page.getByLabel('Име*').fill(pokemonName);
  await page.getByLabel('Тип*').fill('water');
  await page.getByRole('button', { name: 'Създай покемон' }).click();

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Изтрий' }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.locator('.empty-state', { hasText: 'Няма custom покемони' })).toBeVisible();
});

