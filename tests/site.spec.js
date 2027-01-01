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

test('abrir o app não chama outros sites, e a fonte vem do próprio', async ({ page }) => {
  const outside = [];
  page.on('request', (request) => {
    const { protocol, origin } = new URL(request.url());
    if (protocol.startsWith('http') && origin !== APP) outside.push(origin);
  });
  for (const path of ['/', '/alongamento/corrida', '/sobre']) await openWith(page, {}, path);
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(({ status }) => status === 'loaded').map(({ family }) => family.replaceAll('"', ''));
  });

  expect(outside).toEqual([]);
  expect(fonts).toContain('Inter');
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

  test('com os cabeçalhos de segurança, o app funciona sem nada bloqueado', async ({ page }) => {
    const blocked = [];
    page.on('console', (message) => /Content Security Policy/i.test(message.text()) && blocked.push(message.text()));
    await openWith(page, {}, '/alongamento/pescoco');
    const response = await page.reload();
    expect(response.headers()['content-security-policy']).toContain("default-src 'self'");

    await page.click('button:has-text("Usar esta sugestão")');
    const download = page.waitForEvent('download');
    await page.getByTitle('Exportar Sequência').click();
    expect((await download).suggestedFilename()).toBe('Pescoço.json');
    await page.click('button:has-text("Iniciar Sequência")');
    await expect(page.locator('text=Sessão Iniciando')).toBeVisible();
    await openWith(page, { crontask_sequences: [{ id: 's', name: 'Treino A', steps: STEPS }] });
    await expect(page.getByRole('heading', { name: 'Treino A' })).toBeVisible();
    expect(blocked).toEqual([]);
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

for (const viewport of [{ width: 390, height: 664 }, { width: 320, height: 568 }]) {
  test(`juntar sugestões cabe em ${viewport.width} px, com as escolhidas à vista`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openWith(page, { crontask_sequences: [{ id: 's', name: 'Treino A', steps: STEPS }] }, '/alongamento');
    await page.getByRole('button', { name: 'Escolher Corrida' }).click();
    await page.getByRole('button', { name: 'Escolher Musculação' }).click();
    await expect(page.getByText('2 escolhidas, 8 min 55 s')).toBeInViewport({ ratio: 1 });
    await page.getByRole('button', { name: 'Juntar' }).click();

    await expect(page.getByRole('region', { name: 'Juntar sugestões' }).getByText('Corrida, Musculação')).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'Criar uma nova' })).toBeInViewport({ ratio: 1 });
    await expect(page.getByText('Entram 9 alongamentos. 2 repetidos ficam de fora.')).toBeInViewport({ ratio: 1 });
    const widths = await page.evaluate(() => [...document.querySelectorAll('section *, a')].map((item) => item.getBoundingClientRect().right));
    expect(Math.max(...widths)).toBeLessThanOrEqual(viewport.width);

    await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
    await expect(page.getByLabel('Nome da sequência')).toHaveValue('Treino A');
  });
}

for (const viewport of [{ width: 390, height: 664 }, { width: 320, height: 568 }]) {
  test(`compartilhar cabe em ${viewport.width} px, na conclusão e na página Sobre`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const openSharing = async () => {
      await page.getByRole('button', { name: 'Mais formas de compartilhar' }).click();
      const qr = page.getByRole('img', { name: 'QR code que abre o CronTask' });
      await qr.scrollIntoViewIfNeeded();
      await expect(qr).toBeInViewport({ ratio: 1 });
      expect(await qr.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
      const rights = await page.getByRole('region', { name: 'Mais formas de compartilhar' }).locator('*').evaluateAll(
        (items) => items.map((item) => item.getBoundingClientRect().right)
      );
      expect(Math.max(...rights)).toBeLessThanOrEqual(viewport.width);
    };

    await openWith(page, {}, '/sobre');
    await openSharing();

    await openWith(page, { crontask_sequences: [{ id: 's', name: 'Treino A', steps: STEPS }] });
    await page.click('[aria-label="Iniciar Treino A"]');
    for (let skipped = 0; skipped <= STEPS.length; skipped += 1) await page.click('[aria-label="Pular etapa"]');
    await expect(page.getByRole('heading', { name: 'Sequência concluída!' })).toBeInViewport({ ratio: 1 });
    await openSharing();
    await page.getByRole('link', { name: 'Baixar imagem' }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('link', { name: 'Baixar imagem' })).toBeInViewport({ ratio: 1 });
  });
}
