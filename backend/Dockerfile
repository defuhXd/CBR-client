FROM node:20-alpine AS deps
WORKDIR /app
# Use node-modules linker so dependencies are materialized on disk
ENV YARN_NODE_LINKER=node-modules

# Workspace manifests (needed for Yarn install)
COPY package.json yarn.lock ./
COPY backend/package.json backend/tsconfig.json ./backend/
COPY frontend/package.json ./frontend/package.json

RUN corepack enable && yarn install --immutable

FROM node:20-alpine AS build
WORKDIR /app
ENV YARN_NODE_LINKER=node-modules
COPY --from=deps /app /app
COPY backend ./backend
COPY frontend ./frontend

RUN corepack enable && yarn workspace backend build

FROM node:20-alpine AS runner
WORKDIR /app/backend
ENV NODE_ENV=production

COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/backend/dist ./dist
COPY backend/package.json ./package.json

EXPOSE 3000
CMD ["node", "dist/index.js"]
