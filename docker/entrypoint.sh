#!/bin/sh
# Przy każdym starcie: migracje bazy + seed (idempotentny), potem aplikacja.
set -e
npx prisma migrate deploy
npx prisma db seed
exec "$@"
