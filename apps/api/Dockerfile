# Cloud Run image for apps/api. Build from the repo root:
#   docker build -f apps/api/Dockerfile -t concourse-api .
FROM node:22-slim AS build
WORKDIR /repo
RUN corepack enable
COPY . .
RUN pnpm install --frozen-lockfile --filter @concourse/api... && pnpm --filter @concourse/api build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /repo/apps/api/dist ./dist
USER node
CMD ["node", "dist/server.mjs"]
