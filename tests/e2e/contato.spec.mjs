// Contato pelo WhatsApp (12/2026): botão flutuante em todas as páginas, um "Quero algo assim" por caso
// e o botão grande no contato.
import { test, expect } from '@playwright/test';
import { abrir } from './ajuda.mjs';

const WA = /^https:\/\/wa\.me\/5562991843790\?text=/;

for (const caminho of ['/?teste', '/projetos/', '/sobre/']) {
  test(`botão flutuante de WhatsApp com mensagem pronta (${caminho})`, async ({ page }) => {
    await abrir(page, caminho);
    const zap = page.getByRole('link', { name: 'Conversar no WhatsApp' });
    await expect(zap).toBeVisible();
    await expect(zap).toHaveAttribute('href', WA);
    await expect(zap).toHaveAttribute('target', '_blank');
    const texto = decodeURIComponent(new URL(await zap.getAttribute('href')).searchParams.get('text'));
    expect(texto).toBe('Olá, Matheus! Vi o seu site e quero conversar sobre um sistema.');
  });
}

test('cada caso tem "Quero algo assim" com a mensagem daquele caso', async ({ page }) => {
  await abrir(page);
  const links = page.locator('.scene a.quero');
  await expect(links).toHaveCount(4);
  const textos = await links.evaluateAll((as) => as.map((a) => decodeURIComponent(new URL(a.href).searchParams.get('text'))));
  for (const [i, nome] of ['atendimento no WhatsApp', 'FindBus', 'Radar de Preços', 'Extrator de faturas'].entries()) expect(textos[i]).toContain(nome);
});

test('o botão flutuante some quando o contato está na tela e volta depois', async ({ page }) => {
  await abrir(page);
  await page.waitForFunction(() => window.__site && window.__site.irPara);
  const zap = page.locator('#zap');
  await page.evaluate(() => window.__site.irPara(document.documentElement.scrollHeight, true));
  await expect(zap).toHaveClass(/fora/);
  await expect.poll(() => zap.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
  await page.evaluate(() => window.__site.irPara(0, true));
  await expect(zap).not.toHaveClass(/fora/);
});

test('contato: botão grande de WhatsApp antes do e-mail', async ({ page }) => {
  await abrir(page);
  const ct = page.locator('#contato');
  await expect(ct.getByRole('link', { name: 'Chamar no WhatsApp' })).toHaveAttribute('href', WA);
  await expect(ct.getByRole('link', { name: /Escrever e-mail/ })).toHaveAttribute('href', 'mailto:contato@matheusbragadev.com');
});
