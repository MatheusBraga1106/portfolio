# Como colocar o portfólio no ar

Um container só serve o site em `matheusbragadev.com` (com `www.`): a página principal, `/projetos/` e `/sobre/`.
`ia.matheusbragadev.com` (a antiga versão IA, desativada em 12/2026) redireciona para o site principal.
Nenhuma variável de ambiente é necessária.

## 1. Comprar o domínio

1. No painel da Cloudflare, abra **Domain Registration → Register Domains**.
2. Procure `matheusbragadev.com` e compre (cerca de US$ 10 por ano). Já comprado em 17/11/2026.

O domínio já fica com o DNS na Cloudflare.

## 2. DNS na Cloudflare

Em **matheusbragadev.com → DNS → Records**, crie três registros do tipo **A**, todos apontando para o IP da sua VPS
e **com a nuvem laranja ligada (Proxied)**, para o IP não aparecer:

| Tipo | Nome | Conteúdo | Proxy |
|---|---|---|---|
| A | `@` | IP da VPS | Proxied |
| A | `www` | IP da VPS | Proxied |
| A | `ia` | IP da VPS | Proxied (só para o redirecionamento) |

Em **SSL/TLS → Overview**, deixe o modo em **Full (strict)**, como nos outros domínios.

## 3. Projeto no Dokploy

1. Crie um projeto novo (por exemplo, **Portfolio**).
2. Adicione um serviço do tipo **Compose**:
   - **Provider:** GitHub, repositório `MatheusBraga1106/portfolio`, branch `main`;
   - **Compose path:** `docker-compose.yml`;
   - **Autodeploy:** ligado.
3. A aba **Environment** pode ficar vazia.
4. Clique em **Deploy** e espere terminar.

## 4. Domínios no Dokploy

Na aba **Domains** do serviço, adicione os três endereços. Todos vão para o mesmo serviço:

| Host | Service | Port | HTTPS | Certificate |
|---|---|---|---|---|
| `matheusbragadev.com` | `portfolio-web` | 80 | ligado | Let's Encrypt |
| `www.matheusbragadev.com` | `portfolio-web` | 80 | ligado | Let's Encrypt |
| `ia.matheusbragadev.com` | `portfolio-web` | 80 | ligado | Let's Encrypt (só redireciona) |

**Depois de cadastrar os domínios, clique em Deploy de novo.** Domínio novo só passa a valer no deploy
seguinte. Sem isso, a Cloudflare mostra o erro 526 (aconteceu com a demonstração do Radar).

## 5. E-mail de contato e estatísticas

O site mostra `contato@matheusbragadev.com`. Para esse endereço receber mensagens:

1. Na Cloudflare, abra **matheusbragadev.com → Email → Email Routing** e clique em **Enable** (a Cloudflare cria os
   registros MX e TXT sozinha).
2. Em **Destination addresses**, adicione o seu Gmail e confirme pelo e-mail que chegar.
3. Em **Routing rules**, crie `contato@matheusbragadev.com` → seu Gmail.
4. Mande um e-mail de teste para `contato@matheusbragadev.com` e confira se chegou.

Estatísticas de visitas: **Analytics & Logs → Web Analytics**. O script da Cloudflare já é permitido pela política de
segurança do site (`seguranca.conf`).

## 6. Conferir

- `https://matheusbragadev.com` abre a página principal ("Do problema ao sistema funcionando.").
- `https://www.matheusbragadev.com` abre a mesma página.
- `https://matheusbragadev.com/projetos/` e `https://matheusbragadev.com/sobre/` abrem as páginas internas.
- `https://ia.matheusbragadev.com` redireciona para `https://matheusbragadev.com/`.
- No navegador, F12 → Console na página principal: sem erro de "Content Security Policy".

Se aparecer o erro 526, confira se os três domínios estão com **Let's Encrypt** e faça outro Deploy.

## Atualizar depois

Com o autodeploy ligado, cada push na `main` publica sozinho. Rode os testes (`npm test` e `npx playwright test`)
antes do push.
