# Portfólio: arquivos estáticos servidos pelo nginx. Só o site entra na imagem (nada de testes ou scripts).
# 1.30 = série stable; a 1.30.7 (18/11/2026) corrige as CVEs de HTTP/2 e outras 8. A tag pega os próximos patches.
FROM nginx:1.30-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY seguranca.conf /etc/nginx/seguranca.conf

COPY index.html favicon.svg robots.txt sitemap.xml /usr/share/nginx/html/
COPY projetos/ /usr/share/nginx/html/projetos/
COPY sobre/ /usr/share/nginx/html/sobre/
COPY assets/ /usr/share/nginx/html/assets/

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --start-interval=1s CMD wget -qO- http://127.0.0.1/healthz || exit 1
