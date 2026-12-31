FROM node:24-alpine AS base
WORKDIR /app
COPY package*.json ./

FROM base AS dev
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm install
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

FROM base AS prod
ENV NODE_ENV=production
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm install --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "src/index.js"]
