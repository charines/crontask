/* global process */
import { test, expect } from '@playwright/test';

const APP = 'http://localhost:5173';
const STEPS = [
  { id: 'a', name: 'Prancha', durationSeconds: 30 },
  { id: 'b', name: 'Agachamento', durationSeconds: 20 },
];

async function openWith(page, saved, path = '/') {
  await page.goto(`${APP}/sobre`);
  await page.evaluate((entries) => {
    localStorage.clear();
    Object.entries(entries).forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value)));
  }, saved);
  await page.goto(`${APP}${path}`);
}

test('quem já usava o app encontra as sequências, no formato atual e no antigo', async ({ page }) => {
  await openWith(page, { crontask_sequences: [{ id: 's', name: 'Treino A', steps: STEPS }] });
  await expect(page.getByRole('heading', { name: 'Treino A' })).toBeVisible();

  await openWith(page, { crontask_activities: STEPS });
  await expect(page.getByRole('heading', { name: 'Minha sequência' })).toBeVisible();
  await page.click('[aria-label="Iniciar Minha sequência"]');
  await expect(page.locator('text=Sessão Iniciando')).toBeVisible();
});

test('abrir uma sugestão pelo endereço, usar e iniciar', async ({ page }) => {
  await openWith(page, {}, '/alongamento/corrida');
  await expect(page).toHaveTitle('Alongamento depois da corrida: 5 posições com timer');
  await page.click('button:has-text("Usar esta sugestão")');
  await page.click('button:has-text("Iniciar Sequência")');
  await page.click('[aria-label="Pular etapa"]');
  await page.waitForTimeout(2500);
  await expect(page.locator('text=1 de 19')).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText(/^2[5-8]$/);
});

test('o voltar do navegador percorre as telas de sugestões', async ({ page }) => {
  await openWith(page, {});
  await page.click('a:has-text("Sugestões")');
  await page.click('a:has-text("Tronco")');
  await expect(page.getByRole('heading', { name: 'Alongamento de tronco' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Alongamentos prontos', level: 1 })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'CronTask timer de alongamento e treino', level: 1 })).toBeVisible();
});

test('endereço desconhecido mostra a página de erro', async ({ page }) => {
  await page.goto(`${APP}/alongamento/xadrez`);
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
});

test.describe('site gerado', () => {
  test.skip(!process.env.BUILT_SITE, 'só vale para o resultado do build');

  test('sem JavaScript, a página da sugestão já mostra o conteúdo', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${APP}/alongamento/corrida`);
    await expect(page.getByRole('heading', { name: 'Alongamento para corrida' })).toBeVisible();
    await expect(page.getByRole('img', { name: 'Desenho: Panturrilha na parede' })).toBeVisible();
    await context.close();
  });

  test('quem tem sequências não vê as boas-vindas antes de o app abrir', async ({ page }) => {
    await openWith(page, { crontask_sequences: [{ id: 's', name: 'Treino A', steps: STEPS }] });
    await page.route('**/assets/*.js', (route) => route.abort());
    await page.reload();
    await expect(page.locator('[data-prerendered]')).toHaveCount(1);
    await expect(page.getByText('Um cronômetro que conduz seu treino etapa por etapa.')).toBeHidden();
  });
});

test('com o zoom liberado, tocar em um campo ou botão não amplia a tela sozinho', async ({ page }) => {
  await openWith(page, {});
  await page.click('button:has-text("Criar a minha")');
  await expect(page.getByPlaceholder('5', { exact: true })).toBeVisible();
  // Abaixo de 16 px, o iPhone amplia a tela ao focar o campo.
  const sizes = await page.locator('input:not([type=file]):not([type=range]):not([type=checkbox])').evaluateAll(
    (inputs) => inputs.map((input) => parseFloat(getComputedStyle(input).fontSize))
  );
  expect(sizes.length).toBeGreaterThan(3);
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(16);
  const back = page.getByRole('button', { name: 'Voltar para a lista' });
  expect(await back.evaluate((button) => getComputedStyle(button).touchAction)).toBe('manipulation');
});

test('no celular estreito, nada da sugestão passa da borda', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const path of ['/alongamento/corrida', '/alongamento/ombros-costas-e-bracos']) {
    await openWith(page, {}, path);
    const outside = page.locator('ol li *').evaluateAll(
      (items) => items.filter((item) => item.getBoundingClientRect().right > window.innerWidth).map((item) => item.textContent)
    );
    expect(await outside, path).toEqual([]);
  }
});
