## Rules

- Utilisation stricte de Gitflow et conventional commits. 
- Utilisation des milestones et labels. 
- Le code doit respecter les validations de .github/workflows. 
- Utilisation des principes de design SOLID. 
- Utilisation de shadcn pour le design de la v0. 
- Stack : Nuxt3, vue3 script setup, TypeScript strict, Pinia, Vitest. 
- Dépot Github : https://github.com/Ugravis/wr505d-catalogue. 
- Ne t'occupe pas des PR, c'est mon rôle. 
- Site référencable. 
- Aucun any (règle ESLint @typescript-eslint/no-explicit-any en error). Si un type est vraiment inconnu, utiliser unknown puis un narrowing. 
- Tenir à jour types/dummyjson. 
- Tiens à jour docs/ai-usage. Chaque prompt doit y figurer, avec : prompt, horodatage, outil (ex Claude), réponse aux éventuelles questions de l'agent. 

## Interaction & Git

- Language: French for discussion, English for code/docs/commits.
- Git: Gitflow, Conventional Commits (no AI/Claude mentions). User validates PRs.
- PRs are merged with merge commits (no squash): keep each branch commit meaningful.

## File Inspection & Token Guardrails

- Source code: Max 150 lines per read. If > 150 lines, locate targets via `grep -n` and inspect using `offset`/`limit`.
- Configs/Locks/Data: NEVER read full lockfiles, logs, GeoJSON, GPX, or Docker files. Use `jq`, `yq`, `grep`, `head`, `tail`.
- Tests: Run targeted files only (never full suite). Silence linters (`--quiet`).

## Output Rules

- Output changed lines only (minimal diff style).
- No unrequested architectural overhauls or passive code echoes.

## Task Delegation

Spawn subagents to isolate context, parallelize independent work, or offload bulk mechanical tasks. Don't spawn when the parent needs the reasoning, when synthesis requires holding things together, or when spawn overhead dominates.

Pick the cheapest model that can do the subtask well:

- Haiku: bulk mechanical work, no judgment
- Sonnet: scoped research, code exploration, in-scope synthesis
- Opus: subtasks needing real planning or tradeoffs

If a subagent realizes it needs a higher tier than itself, return to the parent.

Parent owns final output and cross-spawn synthesis. User instructions override.