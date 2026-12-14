// Páginas internas (12/2026): Outros projetos (o que era o catálogo da vitrine) e Quem sou.
import { test, expect } from '@playwright/test';
import { abrir } from './ajuda.mjs';

const PAGINAS = [
  { caminho: '/projetos/', titulo: 'Outros projetos · Matheus Braga', h1: 'Além dos quatro casos' },
  { caminho: '/sobre/', titulo: 'Quem sou · Matheus Braga', h1: 'Matheus Braga' },
];

for (const p of PAGINAS) {
  test(`${p.caminho}: carrega sem erros, sem nada de fora, com título e metadados`, async ({ page }) => {
    const fora = [];
    page.on('request', (r) => { if (new URL(r.url()).hostname !== '127.0.0.1') fora.push(r.url()); });
    const erros = await abrir(page, p.caminho);
    await page.waitForLoadState('networkidle');
    expect(erros).toEqual([]);
    expect(fora).toEqual([]);
    await expect(page).toHaveTitle(p.titulo);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.h1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://matheusbragadev.com' + p.caminho);
    await expect(page.locator(`header.top a[href="${p.caminho}"]`)).toHaveAttribute('aria-current', 'page');
    // o topo volta para a página principal
    await expect(page.locator('header.top a.marca')).toHaveAttribute('href', '/');
    await expect(page.locator('header.top a', { hasText: 'Casos' })).toHaveAttribute('href', '/#viagem');
  });

  test(`${p.caminho}: e-mail montado pelo script`, async ({ page }) => {
    await abrir(page, p.caminho);
    await expect(page.locator('#mail')).toHaveText('contato@matheusbragadev.com');
    await expect(page.locator('#mailLink')).toHaveAttribute('href', 'mailto:contato@matheusbragadev.com');
  });
}

test('outros projetos: Hub Sim Racing, Monitor e Central, sem Comanda nem Robô', async ({ page }) => {
  await abrir(page, '/projetos/');
  await expect(page.locator('article.proj h2')).toHaveText(['Hub Sim Racing', 'Monitor do mercado de confiança', 'Central de celulares']);
  for (const nome of ['Comanda', 'Robô']) expect(await page.content()).not.toContain(nome);
  const sr = page.locator('#sim-racing');
  await expect(sr.locator('a[href="https://matheusbraga1106.github.io/hub-sim-racing/"]')).toHaveCount(1);
  await expect(sr.locator('a[href="https://github.com/MatheusBraga1106/hub-sim-racing"]')).toHaveCount(1);
  await expect(page.locator('[data-desenho] svg')).toHaveCount(2);
});

test('o link "Exemplo: Hub Sim Racing" da página principal chega ao projeto', async ({ page }) => {
  await abrir(page);
  await page.locator('#servicos a.ex[href="/projetos/#sim-racing"]').click();
  await expect(page).toHaveURL(/\/projetos\/#sim-racing$/);
  await expect(page.locator('#sim-racing h2')).toBeInViewport();
});

test('quem sou: números, trajetória e como eu trabalho', async ({ page }) => {
  await abrir(page, '/sobre/');
  await expect(page.locator('.numeros div')).toHaveCount(3);
  await expect(page.locator('.linha-tempo li')).toHaveCount(4);
  await expect(page.locator('.passos li')).toHaveCount(4);
  for (const t of ['FindBus', 'Pesquisa na UFG', 'Grupo Odilon Santos', 'Engenharia de Computação']) await expect(page.locator('.linha-tempo')).toContainText(t);
});

for (const p of PAGINAS) {
  for (const largura of [375, 320]) {
    test(`${p.caminho}: nada passa da tela em ${largura}px`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 740 });
      await abrir(page, p.caminho);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
}
