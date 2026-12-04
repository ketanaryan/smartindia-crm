# ==========================================
# SMARTINDIA CRM - Production Multi-Stage Dockerfile
# Optimized for Coolify, Docker Swarm & Kubernetes
# node_modules/.bin/prisma (v6.19.3 pinned) used everywhere - never global npx
# ==========================================

# Stage 1: Dependencies
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY package.json package-lock.json ./
COPY prisma ./prisma/

# Install ALL deps including pinned prisma@6.19.3 CLI
RUN npm ci

# Stage 2: Builder
FROM node:20-alpine AS builder
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# IMPORTANT: use local binary directly to bypass any global npx cache
RUN ./node_modules/.bin/prisma generate
RUN npm run build

# Stage 3: Runner
FROM node:20-alpine AS runner
RUN apk add --no-cache libc6-compat openssl bash tzdata
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# Attendance and due dates are Indian local dates
ENV TZ=Asia/Kolkata
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
# Put local node_modules/.bin first on PATH so `prisma` resolves to v6.19.3 always
ENV PATH="/app/node_modules/.bin:$PATH"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy runtime assets and standalone build
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json

# Copy complete node_modules from deps stage - this contains pinned prisma@6.19.3
# node_modules/.bin/prisma will now be found before any global npx download
COPY --from=deps --chown=nextjs:nodejs /app/node_modules ./node_modules

# Copy container startup entrypoint script
COPY --chown=nextjs:nodejs docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh

# Chat attachments are stored here unless S3 is configured. Mount a persistent volume on this path.
RUN mkdir -p /app/uploads && chown nextjs:nodejs /app/uploads

USER nextjs

EXPOSE 3000

ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node", "server.js"]
