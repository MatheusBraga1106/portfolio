import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ler = (f) => readFileSync(f, 'utf8');

test('compose: serviço portfolio-web, sem ports, na rede do Dokploy', () => {
  const c = ler('docker-compose.yml');
  assert.match(c, /^\s{2}portfolio-web:\s*$/m);
  assert.match(c, /expose:\s*\n\s*-\s*"?80"?/);
  assert.doesNotMatch(c, /^\s*ports:/m);
  assert.match(c, /dokploy-network:\s*\n\s*external:\s*true/);
  for (const generico of ['web', 'api', 'app', 'site']) assert.doesNotMatch(c, new RegExp(`^\\s{2}${generico}:\\s*$`, 'm'));
});

test('.dockerignore deixa de fora o que não é site', () => {
  const d = ler('.dockerignore');
  for (const item of ['node_modules', 'tests', '.git', 'scripts', '.superpowers', 'docs']) assert.match(d, new RegExp(`^${item.replace('.', '\\.')}`, 'm'));
});

test('nginx: um site só, com as páginas internas, e o endereço ia. redirecionando', () => {
  // os cabeçalhos de segurança ficam em seguranca.conf, incluído em cada location
  const n = ler('nginx.conf');
  // sem conteúdo: /healthz, o redirecionamento sem barra e o 404 do resto
  assert.equal((n.match(/location /g) || []).length - 3, (n.match(/include \/etc\/nginx\/seguranca\.conf;/g) || []).length, 'toda location com conteúdo inclui os cabeçalhos');
  assert.doesNotMatch(n, /map \$host/);
  assert.match(n, /if \(\$host ~\* \^ia\\\.\) \{\s*return 301 https:\/\/matheusbragadev\.com\$request_uri;/);
  assert.match(n, /location = \/healthz/);
  assert.match(n, /location ~ \^\/\(projetos\|sobre\)\/\$/);
  assert.ok(n.indexOf('location = /healthz') < n.indexOf('if ($host'), 'healthz antes do redirecionamento');
});

test('CSP: scripts só do site e do Cloudflare Web Analytics, nunca inline', () => {
  const c = ler('seguranca.conf');
  assert.match(c, /Content-Security-Policy/);
  assert.match(c, /script-src 'self' https:\/\/static\.cloudflareinsights\.com;/);
  assert.match(c, /connect-src 'self' https:\/\/cloudflareinsights\.com;/);
  assert.doesNotMatch(c, /unsafe-inline'[^;]*script|script-src[^;]*unsafe-inline/);
});

test('Dockerfile leva as três páginas e nada da versão IA', () => {
  const f = ler('Dockerfile');
  assert.match(f, /COPY index\.html favicon\.svg robots\.txt sitemap\.xml/);
  assert.match(f, /COPY projetos\//);
  assert.match(f, /COPY sobre\//);
  assert.doesNotMatch(f, /\bia\/|clientes\/|-ia\./);
  const mapa = ler('sitemap.xml');
  for (const u of ['/', '/projetos/', '/sobre/']) assert.match(mapa, new RegExp(`<loc>https://matheusbragadev\\.com${u}</loc>`));
});

test('nenhum IP no repositório além de 127.0.0.1', () => {
  const fora = new Set(['node_modules', '.git', '.superpowers', 'test-results', 'playwright-report']);
  const achados = [];
  const andar = (dir) => {
    for (const nome of readdirSync(dir)) {
      if (fora.has(nome)) continue;
      const caminho = join(dir, nome);
      if (statSync(caminho).isDirectory()) { andar(caminho); continue; }
      if (!/\.(html|css|js|mjs|md|yml|yaml|conf|txt|xml|json|svg)$|Dockerfile/.test(nome)) continue;
      for (const ip of ler(caminho).match(/\b\d{1,3}(\.\d{1,3}){3}\b/g) || []) {
        if (ip !== '127.0.0.1' && !/^0\.\d+\.\d+\.\d+$/.test(ip)) achados.push(`${caminho}: ${ip}`);
      }
    }
  };
  andar('.');
  assert.deepEqual(achados, []);
});

test('healthcheck começa a valer logo (sem 30 s fora do ar a cada deploy)', () => {
  const f = ler('Dockerfile');
  assert.match(f, /--start-interval=1s/);
  assert.match(f, /--start-period=\d+s/);
});

test('CSS e JS do site sem cache longo (a Cloudflare também guarda)', () => {
  const n = ler('nginx.conf');
  assert.match(n, /location ~ \^\/assets\/\(css\|js\)\/[\s\S]*?no-cache/);
});
