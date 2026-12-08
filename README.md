# Digi Carotene

Team + client portal for Digi Carotene, a digital marketing agency. React + Vite + TypeScript + Supabase.

```bash
cp scripts/php/config.example.php scripts/php/config.php   # fill in keys (needs the php CLI)
bun install
bun run dev            # http://localhost:5173
bun run lint
bunx tsc -p tsconfig.app.json --noEmit
bun test
bun run build          # → dist/
```

## Docs

Start at [docs/README.md](docs/README.md). Agent rules: [CLAUDE.md](CLAUDE.md).

## Database

```bash
bun run db:new <name>  # new migration in supabase/migrations/
bun run db:push        # apply to the linked Supabase project
```

One-time setup and details: [docs/engineering/database.md](docs/engineering/database.md).
