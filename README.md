# RATZ Shooting Center

Self-hosted PWA do śledzenia postępów w strzelectwie taktycznym (zamknięta grupa).

Stack: Next.js 16 (App Router) · TypeScript · Tailwind 4 · Prisma 7 + SQLite · Auth.js v5 · Recharts · Lucide.

## Uruchomienie

```bash
cp .env.example .env   # uzupełnij AUTH_SECRET i ADMIN_EMAIL
docker compose up -d --build
```

Aplikacja: http://localhost:8001. Baza SQLite leży w wolumenie `ratz-shooting-center_ratz-data` (`/data/ratz.db`).
Przy każdym starcie kontener wykonuje `prisma migrate deploy` i seed drilli (seed nie nadpisuje istniejących).

## Praca deweloperska

Na hoście nie ma Node — narzędzia uruchamiamy w obrazie `ratz-tools` (`docker build --target base -t ratz-tools .`).
Testy i migracje deweloperskie zawsze na osobnym pliku bazy, nigdy na wolumenie produkcyjnym.
