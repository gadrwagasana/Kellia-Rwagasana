# Project Structure

Listing-related UI, hooks, types, and pages live under `src/features/listings/`. Auth, bookings, host, and admin flows each live in their own feature folder. Shared app wiring stays at the app root, reusable shared UI lives in `src/shared/components/`, global reducer state lives in `src/store/`, and server communication goes through `src/lib/api.ts`.
