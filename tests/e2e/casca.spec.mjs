import { test, expect } from '@playwright/test';
import { abrir } from './ajuda.mjs';

test('carrega sem erros', async ({ page }) => {
  const erros = await abrir(page);
  await page.waitForLoadState('networkidle');
  await expect(page).toHaveTitle('Matheus Braga · Sistemas sob medida');
  expect(erros).toEqual([]);
});

test('sem dependência externa', async ({ page }) => {
  const fora = [];
  page.on('request', (r) => { const u = new URL(r.url()); if (u.hostname !== '127.0.0.1') fora.push(r.url()); });
  await abrir(page);
  await page.waitForLoadState('networkidle');
  expect(fora).toEqual([]);
});

test('topo leva aos casos, às páginas internas e ao contato', async ({ page }) => {
  await abrir(page);
  const topo = page.locator('header.top');
  await expect(topo.getByRole('link', { name: 'Casos' })).toHaveAttribute('href', '#viagem');
  await expect(topo.getByRole('link', { name: 'Outros projetos' })).toHaveAttribute('href', '/projetos/');
  await expect(topo.getByRole('link', { name: 'Quem sou' })).toHaveAttribute('href', '/sobre/');
  await expect(topo.getByRole('link', { name: 'Contato' })).toHaveAttribute('href', '#contato');
  for (const id of ['hero', 'viagem', 'servicos', 'infra', 'contato']) await expect(page.locator('#' + id)).toHaveCount(1);
  // saíram da página principal (12/2026): a vitrine virou /projetos/ e a caixa de ferramentas saiu
  for (const sel of ['#vitrine', '#caixa', '.win', 'dialog']) await expect(page.locator(sel), sel).toHaveCount(0);
});

test('irPara chega ao ponto pedido', async ({ page }) => {
  await abrir(page);
  await page.waitForFunction(() => window.__site && window.__site.irPara);
  const y = await page.evaluate(() => { window.__site.irPara(600, true); return scrollY; });
  expect(y).toBe(600);
});
