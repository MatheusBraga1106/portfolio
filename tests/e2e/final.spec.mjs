import { test, expect } from '@playwright/test';
import { abrir } from './ajuda.mjs';

test('serviços: quatro itens, cada um com um projeto de exemplo', async ({ page }) => {
  await abrir(page);
  const s = page.locator('#servicos');
  await expect(s.locator('h2')).toHaveText('O que eu posso fazer por você');
  await expect(s.locator('li')).toHaveCount(4);
  await expect(s.locator('li a.ex')).toHaveCount(4);
  expect(await s.locator('li a.ex').evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual(['#p1', '#p2', '#p4', '/projetos/#sim-racing']);
});

test('exemplo do serviço leva ao caso na viagem', async ({ page }) => {
  await abrir(page);
  await page.waitForFunction(() => window.__site && window.__site.viagem);
  await page.locator('#servicos a.ex[href="#p4"]').click();
  await expect(page.locator('#onde')).toHaveText('04 / 04 · Extrator', { timeout: 4000 });
});

test('copiar e-mail: o endereço do domínio, montado pelo script', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:5320' });
  // o HTML que vem do servidor não tem o endereço escrito (robôs de spam leem o HTML)
  const html = await (await page.request.get('/')).text();
  expect(html).not.toContain('@matheusbragadev.com');
  expect(html).not.toContain('gmail');
  await abrir(page);
  await expect(page.locator('#mail')).toHaveText('contato@matheusbragadev.com');
  await page.locator('#mag').click();
  await expect(page.locator('#mag')).toContainText('copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('contato@matheusbragadev.com');
});

test('hospedagem lista o que está no ar, com links para o que é público', async ({ page }) => {
  await abrir(page);
  const live = page.locator('#infra .live');
  for (const t of ['este site', 'findbus.com.br', 'radar de preços', 'demonstração do radar', 'painéis internos']) await expect(live).toContainText(t);
  await expect(live.locator('a[href="https://findbus.com.br"]')).toHaveCount(1);
  await expect(live.locator('a[href="https://radar-demo.hubdev.app"]')).toHaveCount(1);
});
