// Ajustes depois do site no ar (revisão visual de 17/11/2026), no desktop.
import { test, expect } from '@playwright/test';
import { abrir } from './ajuda.mjs';

const pronto = (page) => page.waitForFunction(() => window.__site && window.__site.irPara && window.__site.viagem);
const dentro = (a, b, folga = 0) => a.left >= b.left - folga && a.right <= b.right + folga && a.top >= b.top - folga && a.bottom <= b.bottom + folga;

test('nomes das paradas ficam dentro da barra escura em todas as paradas', async ({ page }) => {
  await abrir(page);
  await pronto(page);
  for (let k = 0; k < 4; k++) {
    await page.evaluate((k) => window.__site.viagem.rolarPara(k, true), k);
    await page.waitForTimeout(150);
    const r = await page.evaluate(() => {
      const caixa = document.querySelector('.line .in').getBoundingClientRect();
      return { caixa: caixa.toJSON(), selo: document.getElementById('onde').getBoundingClientRect().toJSON(), nomes: [...document.querySelectorAll('.stops a span')].map((s) => s.getBoundingClientRect().toJSON()) };
    });
    for (const n of r.nomes) {
      expect(dentro(n, r.caixa), `parada ${k}: ${JSON.stringify(n)} fora de ${JSON.stringify(r.caixa)}`).toBe(true);
      expect(n.right, `parada ${k}: nome por baixo do selo "${k + 1} / 04"`).toBeLessThanOrEqual(r.selo.left - 6);
    }
  }
});

test('botão de copiar mostra as duas palavras juntas, no centro', async ({ page }) => {
  await abrir(page);
  const r = await page.evaluate(() => {
    const [a, b] = [...document.querySelectorAll('#mag span')].map((s) => s.getBoundingClientRect());
    const bt = document.getElementById('mag').getBoundingClientRect();
    return { vao: b.top - a.bottom, meio: (a.top + b.bottom) / 2 - (bt.top + bt.height / 2) };
  });
  expect(r.vao).toBeLessThanOrEqual(6);
  expect(Math.abs(r.meio)).toBeLessThanOrEqual(4);
});

test('leitor de tela lê "Vamos conversar?" e "Copiar e-mail" com espaço', async ({ page }) => {
  await abrir(page);
  // o nome que o próprio navegador calcula (a árvore de acessibilidade do Chromium), não o do Playwright
  const cdp = await page.context().newCDPSession(page);
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const nomes = nodes.filter((n) => ['heading', 'button'].includes(n.role?.value)).map((n) => n.name?.value);
  expect(nomes).toContain('Vamos conversar?');
  expect(nomes).toContain('Copiar e-mail');
});

test('contato tem link para escrever o e-mail', async ({ page }) => {
  await abrir(page);
  const link = page.getByRole('link', { name: /Escrever e-mail/ });
  await expect(link).toHaveAttribute('href', 'mailto:contato@matheusbragadev.com');
});

test('topo some ao rolar para baixo e volta ao rolar para cima ou ao focar', async ({ page }) => {
  await abrir(page);
  await pronto(page);
  const visivel = () => page.evaluate(() => document.querySelector('header.top').getBoundingClientRect().bottom > 10);
  await page.evaluate(() => window.__site.irPara(1500, true));
  await page.evaluate(() => window.__site.irPara(3000, true));
  await expect.poll(visivel).toBe(false);
  await page.evaluate(() => window.__site.irPara(2700, true));
  await expect.poll(visivel).toBe(true);
  await page.evaluate(() => window.__site.irPara(4500, true));
  await expect.poll(visivel).toBe(false);
  await page.locator('header.top a').first().focus();
  await expect.poll(visivel).toBe(true);
  await page.evaluate(() => window.__site.irPara(0, true));
  await expect.poll(visivel).toBe(true);
});

for (const caminho of ['/?teste']) {
  for (const [w, h] of [[1440, 900], [1100, 800], [900, 760]]) {
    test(`título da abertura não encosta no texto ao lado (${caminho} ${w}px)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await abrir(page, caminho);
      await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(() => {
        const rg = document.createRange();
        rg.selectNodeContents(document.querySelector('.hero h1 .split'));
        return { linhas: [...rg.getClientRects()].map((q) => q.toJSON()), lado: document.querySelector('.hero .side').getBoundingClientRect().toJSON() };
      });
      const fim = Math.max(...r.linhas.map((q) => q.right));
      expect(fim, `título termina em ${fim}, texto ao lado começa em ${r.lado.left}`).toBeLessThanOrEqual(r.lado.left - 12);
    });
  }
}

test('FindBus mostra o uso diário fixo em 900+, sem contagem animada', async ({ page }) => {
  await abrir(page);
  expect(await page.content()).not.toContain('12,6');
  const stat = page.locator('#p2 .stat');
  await expect(stat).toHaveAttribute('aria-label', 'Mais de 900 usuários por dia útil');
  await expect(stat).toContainText('usuários por dia útil');
  await page.waitForFunction(() => window.__site && window.__site.viagem);
  // em qualquer ponto da viagem o número já é o final
  for (const f of [0, 0.3, 1]) {
    await page.evaluate((f) => { const r = document.getElementById('viagem'); window.__site.irPara(r.getBoundingClientRect().top + scrollY + (r.offsetHeight - innerHeight) * (0.25 + 0.12 * f), true); }, f);
    await page.waitForTimeout(200);
    await expect(page.locator('#cnt')).toHaveText('900');
  }
});
