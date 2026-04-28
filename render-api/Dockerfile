FROM mcr.microsoft.com/playwright:v1.59.1-noble

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY render-api/package.json ./render-api/package.json

RUN npm install --workspace render-api --include-workspace-root

COPY render-api ./render-api

RUN npm run build --workspace render-api

ENV NODE_ENV=production
ENV PORT=4000

EXPOSE 4000

CMD ["npm", "run", "start:all", "--workspace", "render-api"]
