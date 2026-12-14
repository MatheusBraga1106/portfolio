// Página enxuta: sem a vitrine, sem a caixa de ferramentas e com a viagem mais curta (12/2026).
import { test, expect } from '@playwright/test';
import { abrir } from './ajuda.mjs';

test('sem faixa rolante, sem "O que eu faço", sem dica na abertura e sem pílulas de agentes', async ({ page }) => {
  await abrir(page);
  for (const sel of ['.marq', 'section.svc', '#hero .hint', '.agent']) await expect(page.locator(sel), sel).toHaveCount(0);
});

test('página curta: até 11 telas no desktop (eram 15,3) e abertura presa por no máximo 1,6 tela', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await abrir(page);
  await page.waitForFunction(() => window.__site && window.__site.viagem);
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => ({
    telas: document.documentElement.scrollHeight / innerHeight,
    abertura: document.getElementById('viagem').getBoundingClientRect().top / innerHeight,
  }));
  expect(r.telas).toBeLessThanOrEqual(11);
  expect(r.abertura).toBeLessThanOrEqual(1.6);
});
