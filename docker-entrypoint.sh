#!/bin/sh
set -e

echo "=========================================================="
echo "🚀 SMARTINDIA Enterprise CRM - Production Startup"
echo "=========================================================="

# 1. Use ONLY the locally pinned Prisma v6.19.3 binary - NEVER fall back to global npx
#    PATH is set in Dockerfile so /app/node_modules/.bin comes first.
#    Verify it resolves to the local binary:
PRISMA_VERSION=$(prisma --version 2>&1 | grep "prisma" | head -1 || echo "unknown")
echo "🔧 Prisma CLI resolved: $PRISMA_VERSION"

TSX_BIN="./node_modules/.bin/tsx"

# 2. Database Schema Synchronization & Auto-Migration
if [ -n "$DATABASE_URL" ]; then
  echo "📡 DATABASE_URL detected. Synchronizing PostgreSQL database schema..."

  # Retry loop: wait up to 40s (20 x 2s) for PostgreSQL to be ready
  MAX_RETRIES=20
  RETRY_COUNT=0
  DB_READY=0

  while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if prisma db push --skip-generate --accept-data-loss 2>&1; then
      DB_READY=1
      break
    fi
    RETRY_COUNT=$((RETRY_COUNT + 1))
    echo "⏳ Waiting for PostgreSQL database connection... (Attempt $RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
  done

  if [ $DB_READY -eq 1 ]; then
    echo "✅ Database schema synchronized successfully with PostgreSQL."
    echo "🌱 Running idempotent seed (skips if admin already exists)..."
    if [ -f "$TSX_BIN" ]; then
      $TSX_BIN prisma/seed.ts || echo "ℹ️ Seed step completed (may already be seeded)."
    else
      echo "⚠️ tsx binary not found at $TSX_BIN — skipping seed."
    fi
  else
    echo "⚠️ Database connection timed out after $MAX_RETRIES attempts. Starting server anyway..."
  fi
else
  echo "⚠️ DATABASE_URL is not set. Skipping database synchronization."
fi

echo "✨ Launching SMARTINDIA Enterprise CRM Standalone Server on port ${PORT:-3000}..."
exec "$@"
