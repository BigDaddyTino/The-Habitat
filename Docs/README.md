# Docs — where everything lives

Organized cleanly by subject. Historical migration rehearsals, one-off art prompts, and acceptance screenshots are archived outside the repository (`O:\Backups\Habitat-Recovery\repo-archive-20261218\`).

## The folders

| Folder | What's in it | Start with |
| --- | --- | --- |
| **`platform/`** | The Habitat operations, architecture, deployment (web/worker/agent/game services), auth, security, observability, game-server investigations, and build status | `platform/ARCHITECTURE.md` · `platform/OPERATIONS.md` · `platform/WEB_DEPLOYMENT.md` |
| **`codex/`** | The Story Codex's manuals: writers' room workflow, sync, import, schemas, character bible, and rulings | `codex/STORY_CODEX.md` · `codex/CODEX_SYNC.md` |
| **`art/`** | Active Codex art drop runbook, style law, and the five permanent SHA-256 art ledgers verified by unit tests | `art/CODEX_ART_DROP_RUNBOOK.md` · `art/CODEX_ART_STYLE.md` |
| **`atlas/`** | Atlas V2 contracts, architecture plans, and cutover inventory | `atlas/ATLAS_2_CONTRACT.md` |
| **`bloomfall-routes/`** | Active `bloomfall-route-status-manifest.json` verified by Codex integration tests | `bloomfall-routes/bloomfall-route-status-manifest.json` |

## Fastest answers

- **"How do I deploy the web app?"** → `platform/WEB_DEPLOYMENT.md` (and `apps/web/scripts/deploy-web.ps1`)
- **"How do I deploy the worker or agent?"** → `platform/WORKER_DEPLOYMENT.md` · `platform/AGENT_DEPLOYMENT.md`
- **"How do managed game services and backups work?"** → `platform/GAME_SERVICE_DEPLOYMENT.md` · `platform/OPERATIONS.md`
- **"How do game adapters and history ingestion work?"** → `platform/GAME_ADAPTERS.md`
- **"How do I place new Codex art?"** → `art/CODEX_ART_DROP_RUNBOOK.md`
- **"How does Story Codex export/sync work?"** → `codex/STORY_CODEX.md` · `codex/CODEX_SYNC.md`
