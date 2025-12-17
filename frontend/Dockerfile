FROM node:20-alpine AS deps
WORKDIR /app
# Use node-modules linker so dependencies are materialized on disk
ENV YARN_NODE_LINKER=node-modules

COPY package.json yarn.lock ./
COPY backend/package.json backend/tsconfig.json ./backend/
COPY frontend/package.json frontend/tsconfig.json frontend/tsconfig.app.json frontend/tsconfig.node.json ./frontend/

RUN corepack enable && yarn install --immutable

FROM node:20-alpine AS build
WORKDIR /app
ENV YARN_NODE_LINKER=node-modules
COPY --from=deps /app /app
COPY frontend ./frontend

RUN corepack enable && yarn workspace frontend build

FROM nginx:1.27-alpine AS runner
WORKDIR /usr/share/nginx/html

COPY --from=build /app/frontend/dist ./
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
