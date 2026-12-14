# Portfólio · Matheus Braga

Site pessoal em [matheusbragadev.com](https://matheusbragadev.com), para quem precisa de um sistema: o que eu faço
e como fica.

| Página | Arquivo | O que tem |
|---|---|---|
| `/` | `index.html` | abertura em 3D, viagem horizontal pelos quatro casos (Bot do Lab 3D, FindBus, Radar de Preços, Extrator de faturas), serviços, hospedagem e contato |
| `/projetos/` | `projetos/index.html` | outros projetos: Hub Sim Racing, Monitor do mercado, Central de celulares |
| `/sobre/` | `sobre/index.html` | quem sou, trajetória e como eu trabalho |

O contato principal é o WhatsApp (botão flutuante e um "Quero algo assim" em cada caso). A antiga versão IA
(`ia.matheusbragadev.com`) foi desativada em 12/2026 e redireciona para o site principal.

## Como é feito

- **HTML, CSS e JavaScript puros**, sem etapa de build. Cada seção tem o seu CSS e o seu módulo em `assets/`.
- **Bibliotecas e fontes dentro do repositório** (`assets/vendor/`, `assets/fonts/`), sem CDN. Licenças em `assets/vendor/LICENCAS.md`.
- **Movimento:** GSAP + ScrollTrigger, rolagem suave com Lenis, Three.js na abertura. No celular e com "reduzir movimento" a página fica completa sem eles.
- **Estado derivado da rolagem:** a viagem calcula tudo a partir da posição da rolagem, então voltar, pular e recarregar caem sempre no mesmo lugar.
- **No ar:** Cloudflare → VPS Linux → Dokploy → este container nginx.

## Rodar localmente

Requer Node 24 e o Microsoft Edge (os testes usam o Edge instalado, sem baixar navegador).

```bash
npm install
```

```bash
npm run servir
```

Abra http://127.0.0.1:5320.

## Testes

```bash
npm test
```

```bash
npx playwright test
```

`npm test` cobre as partes puras (estado da viagem, ilustrações, arquivos de deploy). O Playwright abre as
três páginas no Edge e confere navegação, celular, movimento reduzido, metadados e o contato.

## Mudar textos

Cada página é o seu `index.html`. O topo, o rodapé e o botão de WhatsApp se repetem nas três: ao mudar um,
mude nos três.

## Publicar

Passo a passo em [DEPLOY.md](DEPLOY.md).
