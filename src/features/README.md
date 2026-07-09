# Feature Modules

Each feature is a **self-contained vertical slice**. No cross-feature internal imports.

## Structure

```
features/<feature-name>/
├── actions/        # Server actions scoped to this feature
├── api/            # Feature-specific API calls (uses @/api client)
├── components/     # UI components private to this feature
├── hooks/          # Feature-specific React hooks
├── services/       # Data access & business logic
├── types/          # Feature-specific TypeScript types
├── utils/          # Feature-specific pure helpers
└── index.ts        # Public API — only export what other layers may consume
```

## Rules

1. **Import from the barrel** — `@/features/auth`, never `@/features/auth/services/foo`
2. **Routes stay thin** — `app/` pages compose feature exports, no business logic
3. **Shared code goes up** — if two features need it, move to `components/`, `hooks/`, `lib/`, or `services/`
4. **Services own data** — components never call Supabase/OpenAI directly
5. **Actions orchestrate** — server actions call services, return `ActionResult<T>`

## Scaffold a new feature

Copy `features/_template/` and rename:

```bash
cp -r src/features/_template src/features/billing
```

Then update `index.ts` and implement each layer.
