# Skill Map

Página única para acompanhar skills por **archetype** e **category**.

Stack: Next.js 15 (App Router) · Tailwind v4 · shadcn/ui · Recharts (radar).

```bash
npm install
npm run dev
```

## Estrutura

```
src/
  app/                      # rotas: / (Home), /skills-map, /t-shape
  components/
    ui/                     # componentes shadcn (gerados pelo CLI)
    layout/section-nav.tsx  # Skills / Domains / Language
    skill-map-page.tsx      # estado da página: seção, filtro, favoritos
  data/                     # dados estáticos — trocar por API depois
    archetypes.ts           # archetypes + skills de cada um, em ordem, com nível-alvo
    skills.ts               # catálogo: nível atual, categoria, favorito
    categories.ts, sections.ts
  features/
    skills/                 # radar, filtro em pills, lista por categoria, medidor
      lib/selectors.ts      # lógica pura: entries por archetype, agrupamento, média por archetype
    domains/, language/     # placeholders
  types/skill.ts            # modelo de dados
```

## Modelo

- `Skill.level` — nível atual (0–5), igual em todos os archetypes.
- `Archetype.requirements[]` — skills do archetype **na ordem de exibição**, cada uma com `target` (o anel no medidor).
- Radar = média do nível atual das skills de cada archetype (0–5).
- Em "All", a skill aparece uma vez (ordem de primeira aparição) com o maior target.
