# One image: the built app and its API in a single program. The family trees and
# pictures are never in it. They live in /data, which the host keeps between versions.
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3001 \
    TREEMAPPER_SITE_DIR=/app/dist \
    TREEMAPPER_TREES_DIR=/data/trees \
    TREEMAPPER_DB=/data/trees/wedin.db \
    TREEMAPPER_MEDIA_DIR=/data/media
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY tsconfig.json ./
COPY api ./api
COPY lib ./lib
COPY scripts ./scripts
COPY db ./db
COPY src/lib ./src/lib
COPY --from=build /app/dist ./dist
RUN mkdir -p /data/trees /data/media && chown -R node:node /data
USER node
EXPOSE 3001
CMD ["node", "--import", "tsx", "api/server.ts"]
