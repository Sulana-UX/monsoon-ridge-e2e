# Monsoon Ridge · E2E tests

[![E2E tests](https://github.com/Sulana-UX/monsoon-ridge-e2e/actions/workflows/e2e.yml/badge.svg)](https://github.com/Sulana-UX/monsoon-ridge-e2e/actions/workflows/e2e.yml)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Firebase emulators](https://img.shields.io/badge/Firebase-emulators-FFCA28?logo=firebase&logoColor=black)

End-to-end and API tests for **[Monsoon Ridge](https://github.com/Sulana-UX/monsoon-ridge)**, a hotel booking
website with a staff dashboard (React, Express, Firebase). The tests drive a real browser through what
guests and staff do every day, and they found **2 bugs** along the way.

<p align="center">
  <img src="docs/images/home.png" alt="Monsoon Ridge home page" width="49%">
  <img src="docs/images/dashboard.png" alt="Monsoon Ridge staff dashboard, bookings list" width="49%">
</p>
<p align="center"><sub>The app under test: the guest website (left) and the staff dashboard (right)</sub></p>

## Results

| | |
|---|---|
| Tests | 18 (14 UI, 2 API, 2 known-bug checks) |
| Run time | about 1.5 minutes, one worker |
| Bugs found | [BUG-001](docs/bugs/BUG-001.md) (medium), [BUG-002](docs/bugs/BUG-002.md) (low) |
| Flaky tests | none: repeated full runs, same result |

![Playwright HTML report, every test passing](docs/images/report.png)

## What is covered

| Area | File | Checks |
|---|---|---|
| Public pages | [`smoke.spec.ts`](tests/smoke.spec.ts) | home, room list, room price, unknown page |
| Sign-in | [`auth.spec.ts`](tests/auth.spec.ts) | wrong password, sign-in redirect, guests blocked from the dashboard, staff land on the dashboard |
| Booking | [`guest-booking.spec.ts`](tests/guest-booking.spec.ts) | full booking → My Bookings → cancel; the price matches the API quote; form validation; promo codes |
| Changing a booking | [`change-booking.spec.ts`](tests/change-booking.spec.ts) | new price shown before saving, then saved; "Keep as it is" changes nothing |
| Front desk | [`staff.spec.ts`](tests/staff.spec.ts) | search by guest name, empty search, check a guest in |
| API | [`api/rate-limit.spec.ts`](tests/api/rate-limit.spec.ts) | request limit, same JSON error shape everywhere |

## Bugs found

| ID | Summary | Severity |
|---|---|---|
| [BUG-001](docs/bugs/BUG-001.md) | After 60 requests a minute from one IP, the site only says "Something went wrong", and everyone on the same Wi-Fi shares that limit | Medium |
| [BUG-002](docs/bugs/BUG-002.md) | A wrong password can show "Something went wrong" instead of "Email or password is incorrect" | Low |

Each bug has a test marked `test.fail(...)`. It passes while the bug is there; once the bug is fixed,
Playwright flags the test so the marker can be removed and it becomes a normal regression test.

<p align="center">
  <img src="docs/bugs/check-in-error.png" alt="BUG-001: the booking page shows only 'Something went wrong'" width="70%">
</p>
<p align="center"><sub>BUG-001 on the booking page</sub></p>

## How it works

```mermaid
flowchart LR
  PW[Playwright] -->|starts| EM[Firebase emulators<br>Auth + Firestore]
  PW -->|starts| API[Express API]
  PW -->|starts| WEB[Vite website]
  SETUP[global.setup.ts] -->|wipe + load demo data| EM
  WEB --> API --> EM
  WEB --> EM
  PW -->|drives Chromium| WEB
```

- **The real app, on this computer.** Playwright starts the Firebase emulators, the API and the website
  itself. Nothing touches the live site or sends real emails (the email key is left empty).
- **Same data every run.** A setup step wipes the emulators and loads the app's own demo data
  (6 rooms, 18 bookings, a guest and a manager account).
- **Page Object Model.** Each page's selectors live in one class in [`pages/`](pages), so a UI change means
  one fix, not twenty.
- **Selectors users can see.** Labels, roles and button text (`getByLabel`, `getByRole`) rather than
  CSS classes where possible.
- **One visitor per test.** The API limits requests per IP (see BUG-001), so each test gets its own
  visitor address and tests can't slow each other down.
- **Evidence on failure.** Screenshot, video and a full trace for every failed test.
- **CI.** GitHub Actions runs everything on every push and pull request, and every Monday morning to catch
  changes in the app repo. The HTML report is kept as a build artifact for 14 days.

```
pages/           Page Objects: LoginPage, RoomPage, BookingPage, MyBookingsPage, AdminPage
support/         test data (demo accounts, dates) and fixtures (sign-in, page objects)
tests/           the tests; global.setup.ts resets the data
tests/api/       API tests without a browser
docs/bugs/       bug reports
.github/         the CI workflow
```

## Run it yourself

You need **Node.js 22**, **Java** (for the Firestore emulator) and `npm install -g firebase-tools`.

```bash
# the app, next to this folder
git clone https://github.com/Sulana-UX/monsoon-ridge.git
npm --prefix monsoon-ridge/frontend install
npm --prefix monsoon-ridge/backend/server install

# the tests
git clone https://github.com/Sulana-UX/monsoon-ridge-e2e.git
cd monsoon-ridge-e2e
npm install
npx playwright install chromium

npm test              # run everything
npm run test:ui       # watch the tests step by step
npm run test:headed   # run with the browser visible
npm run report        # open the last HTML report
```

If the app is somewhere else, set `APP_DIR` to its folder. Ports 5180, 8790, 8080 and 9099 need to be free.
