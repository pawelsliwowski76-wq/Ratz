# RATZ Shooting Center

Self-hosted PWA do śledzenia postępów w strzelectwie taktycznym (zamknięta grupa).

## Technologie

**Frontend i framework**
- Next.js 16 (App Router, server components, server actions)
- React 19
- TypeScript 5
- Tailwind CSS 4
- Recharts 3 — wykresy postępów (średnia krocząca, celność tygodniowa)
- lucide-react — ikony
- Font Cinzel (motto na stronie głównej)

**Backend i dane**
- Prisma 7 (ORM) z adapterem better-sqlite3
- SQLite — baza w jednym pliku, w wolumenie Dockera
- Zod 4 — walidacja formularzy (np. czas „2,45” i „2.45”)
- tsx — uruchamianie skryptów seed (drille, dane demo)

**Autoryzacja i bezpieczeństwo**
- Auth.js v5 (next-auth) — logowanie e-mail + hasło (credentials)
- bcryptjs — hashowanie haseł
- Rola i akceptacja konta sprawdzane w bazie przy każdym żądaniu (nie z JWT)

**PWA**
- Web App Manifest + ikony
- Własny service worker (`public/sw.js`) — cache tylko plików statycznych, HTML nigdy; `offline.html` przy braku sieci

**Infrastruktura**
- Docker (obraz `node:22-bookworm-slim`) + Docker Compose
- Cloudflare Tunnel (`cloudflared`, profil `tunnel`) — HTTPS pod https://ratz.com.pl, DNS w Cloudflare
- Port 8001 wystawiony tylko na 127.0.0.1
- Git + GitHub (prywatne repo)

**Narzędzia deweloperskie**
- ESLint 10 + eslint-config-next
- Playwright (Python, w Dockerze) — testy E2E na tymczasowym kontenerze (port 8002, baza w tmpfs)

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
