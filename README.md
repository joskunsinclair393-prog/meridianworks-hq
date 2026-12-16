# Meridian (working title)

An AI employee that runs the business side (front desk, admin, marketing) of a private clinic. It never gives medical advice.

## v0.1
One demo page. Type e.g. "I run a 2-chair dental clinic in Austin" and get a mock clinic profile plus what the AI employee will handle. No auth, database, or phone system yet.

## Run it
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Where things are
- `app/page.tsx` the demo page
- `lib/generateClinic.ts` the mock generator (swap for a real AI call later)
- `components/` the result cards

## Next steps
1. Replace the mock generator with a Claude API call
2. Add a database and clinic accounts
3. Connect real phone/SMS booking

## Meridian OS prototype (`/os`)
An interactive, fully mocked "AI company operating system" dashboard: Command Center with approval queue, Inbox AI, Bookings & concierge, Video Studio, and Integrations.
- Route: http://localhost:3000/os
- Everything lives in `components/MeridianOS.tsx`
- Mock data is in the `MOCK_*` constants at the top. Simulated side effects are in `meridianApi`. Replace each function body with a real `fetch()` to wire up the backend.
