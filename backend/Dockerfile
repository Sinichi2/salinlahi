FROM oven/bun:1.2.5

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY tsconfig.json index.ts ./
COPY src ./src
COPY data ./data

ENV NODE_ENV=production

# Cloud Run sets PORT (default 8080)
CMD ["bun", "run", "index.ts"]
