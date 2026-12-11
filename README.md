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

## Konta i uprawnienia

- Rejestracja: `/rejestracja`. Nowe konto czeka na akceptację admina (`/oczekuje`).
- Konto z e-mailem z `ADMIN_EMAIL` jest automatycznie adminem (również jeśli `ADMIN_EMAIL` ustawiono później — przy następnym logowaniu).
- Panel admina `/admin`: akceptacja / usuwanie / blokada kont, nadawanie i odbieranie roli ADMIN,
  reset hasła (hasło tymczasowe pokazane raz; użytkownik musi je zmienić), edycja drilli (`/admin/drille`).
- Rola i akceptacja są sprawdzane w bazie przy każdym żądaniu; reset hasła i blokada wylogowują wszystkie urządzenia.
- 5 nieudanych logowań na dany e-mail blokuje go na 15 minut (licznik w pamięci, zeruje się przy restarcie).

## Dane demo

`docker compose exec app npx tsx prisma/seed-demo.ts` dodaje 4 strzelców demo (`@demo.local`, hasło `demo12345`) z losowymi wynikami;
z `--usun` na końcu usuwa ich razem z wynikami. Twoje konto i drille zostają nietknięte.

## Praca deweloperska

Na hoście nie ma Node — narzędzia uruchamiamy w obrazie `ratz-tools` (`docker build --target base -t ratz-tools .`).
Testy i migracje deweloperskie zawsze na osobnym pliku bazy, nigdy na wolumenie produkcyjnym.
