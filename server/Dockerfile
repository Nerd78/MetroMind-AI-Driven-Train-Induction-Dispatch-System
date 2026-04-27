FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production && cp -r node_modules /tmp/node_modules

FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
COPY src ./src
RUN npm ci && npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /tmp/node_modules ./node_modules
COPY package.json .
COPY dist ./dist
EXPOSE 4000
CMD ["node", "dist/index.js"]


