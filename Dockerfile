FROM node:22-bookworm AS base
WORKDIR /app
COPY package.json package-lock.json ./
COPY src/frontend/package.json src/frontend/package.json
COPY src/backend/package.json src/backend/package.json
RUN npm ci
COPY . .

# Desenvolvimento: sem build do frontend; `npm run dev` (Vite + backend com proxy na 8080).
FROM base AS dev
RUN cp .env.example .env
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh
EXPOSE 8080
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npm", "run", "dev"]

# Produção / verificação de build: bundle Vite + `tsc` do backend.
FROM base AS prod
# Vite + SuperDoc segura ~2 GB vivos; o teto padrão do Node (~2 GB) estoura no render do bundle.
RUN NODE_OPTIONS=--max-old-space-size=3072 npm run build
EXPOSE 8080
CMD ["npm", "start"]