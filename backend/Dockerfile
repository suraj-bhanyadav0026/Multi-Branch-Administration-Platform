# ============================================================
# GogaTrack Backend Dockerfile
# ============================================================
FROM node:20-bookworm-slim AS base
WORKDIR /app

# Install build tools for better-sqlite3 (required for arm64 linux)
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

# Install dependencies
COPY package*.json ./
RUN npm ci --omit=dev

# Copy Prisma schema and generate client
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npx prisma generate

# Copy source
COPY . .

# Build TypeScript
RUN npm run build

# Production stage
FROM node:20-bookworm-slim AS production
WORKDIR /app
ENV NODE_ENV=production

COPY --from=base /app/dist ./dist
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/package.json ./
COPY --from=base /app/prisma ./prisma
COPY --from=base /app/prisma.config.ts ./

# Create data directory for SQLite
RUN mkdir -p /app/data

EXPOSE 5001
CMD ["node", "dist/index.js"]
