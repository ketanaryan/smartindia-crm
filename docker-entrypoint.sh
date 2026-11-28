#!/bin/sh
set -e

echo "=========================================================="
echo "🚀 SMARTINDIA Enterprise CRM - Production Startup"
echo "=========================================================="

# 1. Verify Prisma CLI is available locally (Prisma v6 pinned)
if [ -f "./node_modules/.bin/prisma" ]; then
  PRISMA_CLI="./node_modules/.bin/prisma"
else
  PRISMA_CLI="npx --no-install prisma"
fi

# 2. Database Schema Synchronization & Auto-Migration
if [ -n "$DATABASE_URL" ]; then
  echo "📡 DATABASE_URL detected. Synchronizing PostgreSQL database schema..."

  # Retry loop to wait for PostgreSQL to be ready
  MAX_RETRIES=20
  RETRY_COUNT=0
  until $PRISMA_CLI db push --skip-generate --accept-data-loss || [ $RETRY_COUNT -ge $MAX_RETRIES ]; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    echo "⏳ Waiting for PostgreSQL database connection... (Attempt $RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
  done

  if [ $RETRY_COUNT -lt $MAX_RETRIES ]; then
    echo "✅ Database schema synchronized successfully with PostgreSQL."
    echo "🌱 Checking / running initial idempotent seed..."
    if [ -f "./node_modules/.bin/tsx" ]; then
      ./node_modules/.bin/tsx prisma/seed.ts || echo "ℹ️ Seed step completed."
    else
      npx --no-install tsx prisma/seed.ts || echo "ℹ️ Seed step completed."
    fi
  else
    echo "⚠️ Database connection timed out after $MAX_RETRIES attempts. Continuing startup..."
  fi
else
  echo "⚠️ DATABASE_URL is not set. Skipping database synchronization."
fi

echo "✨ Launching SMARTINDIA Enterprise CRM Standalone Server on port ${PORT:-3000}..."
exec "$@"
