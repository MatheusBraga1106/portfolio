// Testes que reproduzem os achados da revisão final (cada um falhava antes da correção).
import { test, expect } from '@playwright/test';
import { abrir } from './ajuda.mjs';

const so = (info, ...nomes) => test.skip(!nomes.includes(info.project.name), 'só em ' + nomes.join('/'));

test('visita nova na mesma aba começa do topo', async ({ page }, info) => {
  so(info, 'desktop');
  await abrir(page); await page.waitForFunction(() => window.__site && window.__site.irPara);
  await page.evaluate(() => window.__site.irPara(9000, true));
  await page.goto('about:blank');
  await page.goto('/?teste');
  await page.waitForFunction(() => window.__site && window.__site.irPara);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

for (const [w, h] of [[390, 664], [360, 640]]) {
  test(`celular ${w}×${h}: título e painel de cada caso aparecem inteiros`, async ({ page }, info) => {
    so(info, 'celular');
    await page.setViewportSize({ width: w, height: h });
    await abrir(page); await page.waitForFunction(() => window.__site && window.__site.viagem);
    for (let k = 0; k < 4; k++) {
      await page.evaluate((k) => { window.__site.viagem.rolarPara(k, true); dispatchEvent(new Event('scroll')); }, k);
      await page.waitForTimeout(120);
      const m = await page.evaluate((k) => {
        const cena = document.querySelectorAll('.scene')[k];
        const linha = document.querySelector('.line .in').getBoundingClientRect();
        const titulo = cena.querySelector('h2').getBoundingClientRect();
        const rotulo = cena.querySelector('.copy2 .lbl').getBoundingClientRect();
        const vis = cena.querySelector('.vis').getBoundingClientRect();
        return { linha: linha.bottom, titulo: titulo.top, rotulo: rotulo.top, visFim: vis.bottom, altura: innerHeight };
      }, k);
      expect(m.rotulo, `caso ${k + 1}: rótulo sob a linha do tempo`).toBeGreaterThanOrEqual(m.linha);
      expect(m.visFim, `caso ${k + 1}: interação cortada embaixo`).toBeLessThanOrEqual(m.altura);
    }
    await page.evaluate(() => { window.__site.viagem.rolarPara(1, true); dispatchEvent(new Event('scroll')); });
    await expect(page.locator('.fb-note')).toBeInViewport();
  });
}

