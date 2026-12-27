# Toko Angka Kecil — architecture rules

- The app is the Expo app in `expo/`; routes stay in `expo/app/` (not `src/app`). Why: the platform's Quick view, Tailwind paths and folder guides key off the scaffold layout.
- `expo/domain/` is pure TypeScript (no React Native, Expo or Zod imports) and holds all game rules. Why: rules must be unit-testable with `bun test` and reusable across level types.
- Content (items, areas, levels) lives in JSON under `expo/data/`, validated with Zod in `data/skema.ts` and read only through `data/repositori.ts`. Why: bad content fails at load and in tests, not mid-game.
- Device capabilities (storage, haptics, audio, later purchases) go behind an interface in `expo/services/`. Why: they must be mockable and swappable (e.g. AsyncStorage now, expo-sqlite later).
- Feature state and screens go in `expo/features/<feature>/`; shared visual parts in `expo/components/ui/`. App state uses Zustand.
- Tests are `*.test.ts` run with `bun test` from `expo/` (not Jest). Why: the platform's supported runner; the type check excludes these files.
- Request generators are deterministic: every level carries a `benih` (seed) for the PRNG in `domain/prng.ts`.
- Every generated or third-party asset is recorded in `expo/ASET.md` with its source and licence.
- Code identifiers and UI copy are in Bahasa Indonesia.
